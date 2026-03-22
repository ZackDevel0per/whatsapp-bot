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
} from "./responses.js";
import { enviarImagen, enviarVideo } from "./media-handler.js";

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
    syncFullHistory: false,
    shouldIgnoreJid: (jid) =>
      jid.endsWith("@g.us") || jid.endsWith("@broadcast"),
  });

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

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
      console.log("Conexión cerrada. Razón:", razon);
      if (debeReconectar) {
        console.log("Reconectando en 5 segundos...");
        setTimeout(conectarBot, 5000);
      } else {
        sock = null;
        console.log("Sesión cerrada. Llama a DELETE /api/bot/sesion y reinicia.");
      }
    }

    if (connection === "open") {
      estadoConexion = "conectado";
      ultimoQR = null;
      codigoPareoPendiente = null;
      console.log("✅ Bot de WhatsApp conectado correctamente!");
    }
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const msg of messages) {
      if (msg.key.fromMe) continue;
      if (!msg.message) continue;

      const remitente = msg.key.remoteJid;
      if (!remitente || remitente.endsWith("@g.us") || remitente.endsWith("@broadcast"))
        continue;

      const texto =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        "";

      if (!texto) continue;

      if (!botActivo) continue;

      await manejarMensaje(remitente, texto.trim()).catch((err) => {
        console.error("Error manejando mensaje de", remitente, ":", err);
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

  console.log(`📨 ${jid}: "${texto}"`);

  try {
    // Buscar en comandos especiales (HOLA, AYUDA, ESTADO, etc.)
    if (COMANDOS_ESPECIALES[textoUpper]) {
      const respuestas = COMANDOS_ESPECIALES[textoUpper];
      for (const resp of respuestas) {
        if (resp.tipo === "text") {
          await sock!.sendMessage(jid, { text: resp.contenido });
        }
      }
      return;
    }

    // Buscar en respuestas por número (1, 2, 3, 4, A, B, C, D, E, F)
    if (RESPUESTAS_NUMEROS[textoUpper]) {
      const respuestas = RESPUESTAS_NUMEROS[textoUpper];
      for (const resp of respuestas) {
        if (resp.tipo === "text") {
          await sock!.sendMessage(jid, { text: resp.contenido });
        }
      }
      return;
    }

    // Saludo inicial (HOLA, HI, START, etc.)
    if (
      ["HOLA", "HI", "INICIO", "START", "HELP", "🤖"].includes(textoUpper)
    ) {
      await sock!.sendMessage(jid, { text: SALUDO_INICIAL });
      return;
    }

    // Si no reconoce el comando
    await sock!.sendMessage(jid, { text: RESPUESTA_DESCONOCIDA });
  } catch (err) {
    console.error("Error en manejarMensaje:", err);
    await sock!
      .sendMessage(jid, {
        text: "❌ Hubo un error. Por favor intenta de nuevo.",
      })
      .catch(() => {});
  }
}

/**
 * Procesar pago y activar cuenta
 * Se llama desde POST /api/bot/pago (Tasker)
 */
export interface ProcesarPagoInput {
  nombreCliente: string; // Identificador del cliente
  telefono?: string; // Número del cliente
  usuario: string; // Usuario de acceso
  contrasena: string; // Contraseña de acceso
  plan?: string; // Nombre del plan (ej: "Plan Básico")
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
    // Enviar mensaje de activación
    const mensajeActivacion = ACTIVACION_EXITOSA({
      usuario,
      contrasena,
      plan: plan || "Plan Activo",
    });

    await enviarMensaje(telefono, mensajeActivacion);

    // Registrar en conversaciones como activo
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
