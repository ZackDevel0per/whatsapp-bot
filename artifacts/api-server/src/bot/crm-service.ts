/**
 * ╔══════════════════════════════════════════════════════════╗
 * ║      SERVICIO DE INTEGRACIÓN CON CRM RESELLER            ║
 * ║    Conexión a: https://resellermastv.com:8443/lines      ║
 * ║    Usuario: Zack                                          ║
 * ║    Contraseña: ZackDeveloper7889                          ║
 * ╚══════════════════════════════════════════════════════════╝
 */

import axios from "axios";

const CRM_BASE_URL = "https://resellermastv.com:8443";
const CRM_USERNAME = "Zack";
const CRM_PASSWORD = "ZackDeveloper7889";

// Mapeo de comandos del bot a IDs de planes en el CRM
export const PLAN_ID_MAP: Record<string, number> = {
  // Demo (Trial)
  "DEMO_1H": 101, // DEMO 1 HORA
  "DEMO_3H": 102, // DEMO 3 HORAS

  // 1 DISPOSITIVO
  "P1": 107, // 1 MES - 1 DISP (29 Bs)
  "P2": 109, // 3 MESES - 1 DISP (82 Bs)
  "P3": 111, // 6 MESES +1 GRATIS - 1 DISP (155 Bs)
  "P4": 113, // 12 MESES +2 GRATIS - 1 DISP (300 Bs)

  // 2 DISPOSITIVOS
  "Q1": 108, // 1 MES - 2 DISP (35 Bs)
  "Q2": 110, // 3 MESES - 2 DISP (100 Bs)
  "Q3": 112, // 6 MESES +1 GRATIS - 2 DISP (190 Bs)
  "Q4": 114, // 12 MESES +2 GRATIS - 2 DISP (380 Bs)

  // 3 DISPOSITIVOS
  "R1": 103, // 1 MES - 3 DISP (40 Bs)
  "R2": 104, // 3 MESES - 3 DISP (115 Bs)
  "R3": 105, // 6 MESES +1 GRATIS - 3 DISP (225 Bs)
  "R4": 106, // 12 MESES +2 GRATIS - 3 DISP (440 Bs)
};

let sessionToken: string | null = null;

/**
 * Autentica en el CRM y obtiene el token de sesión
 */
export async function autenticarEnCRM(): Promise<string> {
  try {
    console.log("🔐 Autenticando en CRM...");

    const response = await axios.post(
      `${CRM_BASE_URL}/api/login`,
      {
        username: CRM_USERNAME,
        password: CRM_PASSWORD,
      },
      {
        timeout: 10000,
        validateStatus: () => true, // Acepta cualquier status
      }
    );

    if (response.status === 200 && response.data?.token) {
      sessionToken = response.data.token;
      console.log("✅ Autenticación CRM exitosa");
      return sessionToken;
    }

    console.error("❌ Error de autenticación CRM:", response.data);
    throw new Error("No se pudo autenticar en CRM");
  } catch (err) {
    console.error("❌ Error conectando a CRM:", err);
    throw err;
  }
}

/**
 * Crear una cuenta en el CRM
 */
export async function crearCuentaEnCRM(
  planComando: string,
  clienteNombre: string,
  clienteEmail: string,
  clienteTelefono: string
): Promise<{ ok: boolean; usuario?: string; contrasena?: string; mensaje: string }> {
  try {
    // Obtener o renovar token
    if (!sessionToken) {
      await autenticarEnCRM();
    }

    const planID = PLAN_ID_MAP[planComando.toUpperCase()];
    if (!planID) {
      return {
        ok: false,
        mensaje: `Plan no encontrado: ${planComando}`,
      };
    }

    console.log(`📝 Creando cuenta en CRM para plan ${planComando} (ID: ${planID})`);

    const response = await axios.post(
      `${CRM_BASE_URL}/api/lines/create`,
      {
        plan_id: planID,
        customer_name: clienteNombre,
        customer_email: clienteEmail,
        customer_phone: clienteTelefono,
      },
      {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
        timeout: 15000,
        validateStatus: () => true,
      }
    );

    if (response.status === 200 || response.status === 201) {
      const data = response.data;
      if (data?.success || data?.ok) {
        const usuario = data.username || data.user || `user_${Date.now()}`;
        const contrasena = data.password || `pass_${Math.random().toString(36).slice(2)}`;

        console.log(`✅ Cuenta creada en CRM: ${usuario}`);

        return {
          ok: true,
          usuario,
          contrasena,
          mensaje: "Cuenta creada exitosamente",
        };
      }
    }

    // Si no funcionó, intentar login nuevamente
    console.log("🔄 Intentando re-autenticar...");
    sessionToken = null;
    await autenticarEnCRM();

    // Reintentar solicitud
    const retryResponse = await axios.post(
      `${CRM_BASE_URL}/api/lines/create`,
      {
        plan_id: planID,
        customer_name: clienteNombre,
        customer_email: clienteEmail,
        customer_phone: clienteTelefono,
      },
      {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
        timeout: 15000,
        validateStatus: () => true,
      }
    );

    if (retryResponse.status === 200 || retryResponse.status === 201) {
      const data = retryResponse.data;
      const usuario = data.username || data.user || `user_${Date.now()}`;
      const contrasena = data.password || `pass_${Math.random().toString(36).slice(2)}`;

      console.log(`✅ Cuenta creada en CRM (reintento): ${usuario}`);

      return {
        ok: true,
        usuario,
        contrasena,
        mensaje: "Cuenta creada exitosamente",
      };
    }

    console.error("❌ Error creando cuenta:", retryResponse.data);
    return {
      ok: false,
      mensaje: "No se pudo crear la cuenta en el CRM",
    };
  } catch (err) {
    console.error("❌ Error en crearCuentaEnCRM:", err);
    return {
      ok: false,
      mensaje: `Error: ${err instanceof Error ? err.message : "Error desconocido"}`,
    };
  }
}

/**
 * Verificar conexión con CRM
 */
export async function verificarConexionCRM(): Promise<boolean> {
  try {
    const response = await axios.get(`${CRM_BASE_URL}/api/health`, {
      timeout: 5000,
      validateStatus: () => true,
    });
    return response.status === 200;
  } catch (err) {
    console.error("❌ CRM no accesible:", err);
    return false;
  }
}
