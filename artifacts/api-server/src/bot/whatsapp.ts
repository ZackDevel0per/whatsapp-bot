import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} from "@whiskeysockets/baileys";
// @ts-ignore
import qrcode from "qrcode-terminal";
import pino from "pino";
import path from "path";
import { fileURLToPath } from "url";
import {
  SALUDO_INICIAL,
  RESPUESTAS_NUMEROS,
  RESPUESTA_DESCONOCIDA,
  COMANDOS_ESPECIALES,
  ACTIVACION_EXITOSA,
  PALABRAS_SALUDO,
} from "./responses.js";
import { enviarImagen, enviarVideo } from "./media-handler.js";
import { crearCuentaEnCRM, PLAN_ID_MAP } from "./crm-service.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTH_FOLDER = path.join(__dirname, "../../auth_info_baileys");
const logger = pino({ level: "silent" });

let sock: ReturnType<typeof makeWASocket> | null = null;
let estadoConexion:
  | "desconectado"
  | "esperando_qr"
  | "esperando_codigo"
  | "conectado" = "desconectado";
let botActivo = true; // Bot siempre responde (sin toggle de registro)
let ultimoQR: string | null = null;
let codigoPareoPendiente: string | null = null;

interface EstadoConversacion {
  ultimoComando: string;
  hora: number;
}

const conversaciones: Record<string, EstadoConversacion> = {};

export function getSock() {
  return sock;
}

export function getBotEstado() {
  return {
    conectado: estadoConexion === "conectado",
    estado: estadoConexion,
    botActivo,
    conversacionesActivas: Object.keys(conversaciones).length,
    tieneQR: ultimoQR !== null,
    codigoPareoPendiente,
  };
}

export function setBotActivo(valor: boolean) {
  botActivo = valor;
  console.log(`🤖 Bot: ${valor ? "ACTIVADO ✅" : "DESACTIVADO ⏸️"}`);
}

export async function enviarMensaje(telefono: string, mensaje: string) {
  if (!sock) throw new Error("Bot no conectado");
  const jid = telefono.includes("@s.whatsapp.net")
    ? telefono
    : `${telefono}@s.whatsapp.net`;
  await sock.sendMessage(jid, { text: mensaje });
}

export async function solicitarCodigoPareo(telefono: string): Promise<string> {
  if (!sock) throw new Error("El socket no está inicializado. Espera a que el bot arranque.");
  if (estadoConexion === "conectado") throw new Error("El bot ya está conectado.");

  const numeroLimpio = telefono.replace(/\D/g, "");
  if (!numeroLimpio || numeroLimpio.length < 10) {
    throw new Error("Número de teléfono inválido. Usa formato: 521XXXXXXXXXX");
  }

  const codigo = await sock.requestPairingCode(numeroLimpio);
  codigoPareoPendiente = codigo;
  estadoConexion = "esperando_codigo";

  console.log(`\n📱 CÓDIGO DE VINCULACIÓN: ${codigo}`);
  console.log(
    "Ingresa este código en WhatsApp > Dispositivos vinculados > Vincular con número\n"
  );

  return codigo;
}

export async function conectarBot() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_FOLDER);
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    logger,
    printQRInTerminal: false,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    generateHighQualityLinkPreview: false,
    syncFullHistory: true, // CAMBIO: Sincronizar historial completo
    markOnlineOnConnect: true, // Marcar como en línea al conectar
    downloadHistory: false,
    shouldIgnoreJid: (jid) =>
      jid.endsWith("@g.us") || jid.endsWith("@broadcast"),
  });

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;
    console.log(`🔔 connection.update:`, { connection, hasQR: !!qr, hasError: !!lastDisconnect?.error });

    if (qr) {
      ultimoQR = qr;
      estadoConexion = "esperando_qr";
      console.log("\n========================================");
      console.log("ESCANEA ESTE CÓDIGO QR CON WHATSAPP:");
      console.log("(o usa POST /api/bot/codigo-pareo con tu número)");
      console.log("========================================\n");
      qrcode.generate(qr, { small: true });
    }

    if (connection === "close") {
      const err = lastDisconnect?.error as {
        output?: { statusCode?: number };
      } | undefined;
      const razon = err?.output?.statusCode;
      const debeReconectar = razon !== DisconnectReason.loggedOut;
      estadoConexion = "desconectado";
      ultimoQR = null;
      codigoPareoPendiente = null;
      console.log("🔴 Conexión cerrada. Razón:", razon);
      if (debeReconectar) {
        console.log("⏳ Reconectando en 5 segundos...");
        setTimeout(conectarBot, 5000);
      } else {
        sock = null;
        console.log("❌ Sesión cerrada. Llama a DELETE /api/bot/sesion y reinicia.");
      }
    }

    if (connection === "open") {
      estadoConexion = "conectado";
      ultimoQR = null;
      codigoPareoPendiente = null;
      console.log("✅ Bot de WhatsApp conectado correctamente!");
    }
  });

  // Agregar evento para todas las actualizaciones
  sock.ev.on("connection.status", (update) => {
    console.log(`🔌 connection.status:`, update);
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    console.log(`📩 Evento messages.upsert: type=${type}, cantidad=${messages.length}`);
    
    if (type !== "notify") {
      console.log(`   → Ignorando (type !== notify)`);
      return;
    }

    for (const msg of messages) {
      console.log(`   → Procesando mensaje:`, {
        fromMe: msg.key.fromMe,
        remoteJid: msg.key.remoteJid,
        hasMessage: !!msg.message,
        messageKeys: msg.message ? Object.keys(msg.message) : [],
      });

      if (msg.key.fromMe) {
        console.log(`   → Ignorando: Es de nosotros (fromMe=true)`);
        continue;
      }
      if (!msg.message) {
        console.log(`   → Ignorando: Sin contenido`);
        continue;
      }

      const remitente = msg.key.remoteJid;
      if (!remitente || remitente.endsWith("@g.us") || remitente.endsWith("@broadcast")) {
        console.log(`   → Ignorando: Grupo o broadcast`);
        continue;
      }

      const texto =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        msg.message.imageMessage?.caption ||
        msg.message.videoMessage?.caption ||
        "";

      if (!texto) {
        console.log(`   → Ignorando: Sin texto`);
        continue;
      }

      if (!botActivo) {
        console.log(`   → Ignorando: Bot desactivado`);
        continue;
      }

      console.log(`✅ Procesando mensaje de ${remitente}: "${texto}"`);
      await manejarMensaje(remitente, texto.trim()).catch((err) => {
        console.error("❌ Error manejando mensaje de", remitente, ":", err);
      });
    }
  });
}

async function manejarMensaje(jid: string, texto: string) {
  const textoUpper = texto.toUpperCase().trim();

  // Actualizar estado de conversación
  conversaciones[jid] = {
    ultimoComando: textoUpper,
    hora: Date.now(),
  };

  console.log(`📨 ${jid}: "${texto}" (upper: "${textoUpper}")`);

  try {
    // Buscar en comandos especiales (HOLA, AYUDA, ESTADO, etc.)
    if (COMANDOS_ESPECIALES[textoUpper]) {
      console.log(`   ✅ Encontrado en COMANDOS_ESPECIALES`);
      const respuestas = COMANDOS_ESPECIALES[textoUpper];
      for (const resp of respuestas) {
        if (resp.tipo === "text") {
          console.log(`   → Enviando respuesta...`);
          await sock!.sendMessage(jid, { text: resp.contenido });
          console.log(`   ✅ Enviado`);
        }
      }
      return;
    }

    // Buscar en respuestas por número (1, 2, 3, 4, 1.1, 1.2, 1.3, A, B, C, D, E, F, etc.)
    if (RESPUESTAS_NUMEROS[textoUpper]) {
      console.log(`   ✅ Encontrado en RESPUESTAS_NUMEROS`);
      const respuestas = RESPUESTAS_NUMEROS[textoUpper];
      for (const resp of respuestas) {
        if (resp.tipo === "text") {
          console.log(`   → Enviando respuesta...`);
          await sock!.sendMessage(jid, { text: resp.contenido });
          console.log(`   ✅ Enviado`);
        }
      }
      return;
    }

    // Detectar saludos (palabras clave de saludo)
    const esUnSaludo = PALABRAS_SALUDO.some((palabra) => textoUpper.includes(palabra));
    if (esUnSaludo) {
      console.log(`   ✅ Detectado como saludo`);
      console.log(`   → Enviando saludo...`);
      await sock!.sendMessage(jid, { text: SALUDO_INICIAL });
      console.log(`   ✅ Saludo enviado`);
      return;
    }

    // Si no reconoce el comando
    console.log(`   ⚠️ Comando no reconocido. Enviando respuesta por defecto.`);
    await sock!.sendMessage(jid, { text: RESPUESTA_DESCONOCIDA });
    console.log(`   ✅ Respuesta por defecto enviada`);
  } catch (err) {
    console.error("❌ Error en manejarMensaje:", err);
    await sock!
      .sendMessage(jid, {
        text: "❌ Hubo un error. Por favor intenta de nuevo.",
      })
      .catch((e) => console.error("Error enviando mensaje de error:", e));
  }
}

/**
 * Procesar pago y activar cuenta (VERSIÓN TASKER - Sin CRM)
 * Se llama desde POST /api/bot/pago (Tasker)
 */
export interface ProcesarPagoInput {
  nombreCliente: string;
  telefono?: string;
  usuario: string;
  contrasena: string;
  plan?: string;
  monto?: string;
  fecha?: string;
}

export async function procesarPago(input: ProcesarPagoInput) {
  const { nombreCliente, telefono, usuario, contrasena, plan } = input;

  if (!telefono) {
    return {
      ok: false,
      mensaje: "Se requiere el número de teléfono del cliente",
    };
  }

  try {
    const mensajeActivacion = ACTIVACION_EXITOSA({
      usuario,
      contrasena,
      plan: plan || "Plan Activo",
    });

    await enviarMensaje(telefono, mensajeActivacion);

    conversaciones[`${telefono}@s.whatsapp.net`] = {
      ultimoComando: "PAGADO",
      hora: Date.now(),
    };

    console.log(
      `✅ Pago procesado para ${nombreCliente} (${telefono}). Credenciales enviadas.`
    );

    return {
      ok: true,
      mensaje: `Cuenta activada y credenciales enviadas a ${telefono}`,
      telefono,
      usuario,
    };
  } catch (err) {
    console.error("Error procesando pago:", err);
    return {
      ok: false,
      mensaje: err instanceof Error ? err.message : "Error al procesar pago",
    };
  }
}

/**
 * Crear cuenta desde CRM automáticamente
 * Se llama cuando el usuario selecciona un plan (P1, P2, Q1, etc.)
 */
export async function crearCuentaAutomaticamente(
  planComando: string,
  telefono: string,
  nombreCliente?: string
) {
  try {
    console.log(`🔄 Creando cuenta CRM para plan ${planComando}...`);

    const resultado = await crearCuentaEnCRM(
      planComando,
      nombreCliente || `Cliente_${telefono}`,
      `${telefono}@tvinternet.local`,
      telefono
    );

    if (resultado.ok && resultado.usuario && resultado.contrasena) {
      // Enviar credenciales al cliente
      const mensajeActivacion = ACTIVACION_EXITOSA({
        usuario: resultado.usuario,
        contrasena: resultado.contrasena,
        plan: planComando,
      });

      await enviarMensaje(telefono, mensajeActivacion);

      conversaciones[`${telefono}@s.whatsapp.net`] = {
        ultimoComando: "CUENTA_CREADA",
        hora: Date.now(),
      };

      console.log(`✅ Cuenta creada y credenciales enviadas a ${telefono}`);

      return {
        ok: true,
        usuario: resultado.usuario,
        contrasena: resultado.contrasena,
      };
    } else {
      // Si falla el CRM, enviar mensaje de error
      await enviarMensaje(
        telefono,
        `⚠️ Hubo un problema al crear tu cuenta: ${resultado.mensaje}\n\nPor favor contáctanos.`
      );

      return {
        ok: false,
        mensaje: resultado.mensaje,
      };
    }
  } catch (err) {
    console.error("Error creando cuenta automáticamente:", err);
    await enviarMensaje(
      telefono,
      `❌ Error al procesar tu solicitud. Por favor intenta de nuevo.`
    ).catch(() => {});

    return {
      ok: false,
      mensaje: err instanceof Error ? err.message : "Error desconocido",
    };
  }
}

/**
 * Enviar imagen personalizada a un cliente
 * Útil para promociones, capturas de pantalla, etc.
 */
export async function enviarImagenPersonalizada(
  telefono: string,
  urlImagen: string,
  pie?: string
) {
  try {
    await enviarImagen(telefono, urlImagen, pie);
    console.log(`📸 Imagen enviada a ${telefono}`);
    return { ok: true, mensaje: "Imagen enviada correctamente" };
  } catch (err) {
    console.error("Error enviando imagen:", err);
    return {
      ok: false,
      mensaje: err instanceof Error ? err.message : "Error al enviar imagen",
    };
  }
}

/**
 * Enviar video personalizado a un cliente
 */
export async function enviarVideoPersonalizado(
  telefono: string,
  urlVideo: string,
  pie?: string
) {
  try {
    await enviarVideo(telefono, urlVideo, pie);
    console.log(`🎥 Video enviado a ${telefono}`);
    return { ok: true, mensaje: "Video enviado correctamente" };
  } catch (err) {
    console.error("Error enviando video:", err);
    return {
      ok: false,
      mensaje: err instanceof Error ? err.message : "Error al enviar video",
    };
  }
}
