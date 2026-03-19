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
  registrarCliente,
  buscarClientePorRecibo,
  actualizarEstadoCliente,
  registrarPago,
} from "./sheets.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTH_FOLDER = path.join(__dirname, "../../auth_info_baileys");
const logger = pino({ level: "silent" });

let sock: ReturnType<typeof makeWASocket> | null = null;
let estadoConexion: "desconectado" | "esperando_qr" | "esperando_codigo" | "conectado" = "desconectado";
let registroActivo = false;
let ultimoQR: string | null = null;
let codigoPareoPendiente: string | null = null;

interface EstadoConversacion {
  paso: string;
  titular?: string;
  nombreRecibo?: string;
}

const conversaciones: Record<string, EstadoConversacion> = {};

export function getSock() {
  return sock;
}

export function getBotEstado() {
  return {
    conectado: estadoConexion === "conectado",
    estado: estadoConexion,
    registroActivo,
    conversacionesActivas: Object.keys(conversaciones).length,
    tieneQR: ultimoQR !== null,
    codigoPareoPendiente,
  };
}

export function setRegistroActivo(valor: boolean) {
  registroActivo = valor;
  console.log(`📋 Registro automático de clientes: ${valor ? "ACTIVADO" : "DESACTIVADO"}`);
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
  console.log("Ingresa este código en WhatsApp > Dispositivos vinculados > Vincular con número\n");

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
    shouldIgnoreJid: (jid) => jid.endsWith("@g.us") || jid.endsWith("@broadcast"),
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
      const err = lastDisconnect?.error as { output?: { statusCode?: number } } | undefined;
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
      if (!remitente || remitente.endsWith("@g.us") || remitente.endsWith("@broadcast")) continue;

      const texto =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        "";

      if (!texto) continue;

      if (!registroActivo) continue;

      await manejarMensaje(remitente, texto.trim()).catch((err) => {
        console.error("Error manejando mensaje de", remitente, ":", err);
      });
    }
  });
}

async function manejarMensaje(jid: string, texto: string) {
  const textoUpper = texto.toUpperCase();

  if (textoUpper === "REINICIAR" || textoUpper === "INICIO" || textoUpper === "HOLA") {
    delete conversaciones[jid];
  }

  const estado = conversaciones[jid] || { paso: "inicio" };

  if (estado.paso === "inicio") {
    await sock!.sendMessage(jid, {
      text:
        "👋 *¡Bienvenido al sistema de registro!*\n\n" +
        "Voy a registrar tu información para activar tu servicio.\n\n" +
        "Por favor, dime el *nombre completo del titular del servicio*:",
    });
    conversaciones[jid] = { paso: "esperando_titular" };
    return;
  }

  if (estado.paso === "esperando_titular") {
    conversaciones[jid] = { paso: "esperando_recibo", titular: texto };
    await sock!.sendMessage(jid, {
      text:
        `✅ Titular registrado: *${texto}*\n\n` +
        `Ahora dime el *nombre del recibo* tal como aparece en tu comprobante de pago:`,
    });
    return;
  }

  if (estado.paso === "esperando_recibo") {
    const telefono = jid.replace("@s.whatsapp.net", "");
    const { titular = "" } = estado;
    const nombreRecibo = texto;

    try {
      await registrarCliente({ telefono, titular, nombreRecibo });
      conversaciones[jid] = { paso: "registrado", titular, nombreRecibo };

      await sock!.sendMessage(jid, {
        text:
          `✅ *¡Registro completado con éxito!*\n\n` +
          `📱 Teléfono: ${telefono}\n` +
          `👤 Titular: ${titular}\n` +
          `🧾 Nombre de recibo: *${nombreRecibo}*\n\n` +
          `Cuando realices tu pago, lo validaremos automáticamente y recibirás tus credenciales de acceso por este medio. 🔐\n\n` +
          `_Si necesitas modificar tus datos, escribe *REINICIAR*._`,
      });
    } catch (err) {
      console.error("Error registrando cliente:", err);
      await sock!.sendMessage(jid, {
        text: "❌ Hubo un error al registrar tus datos. Por favor intenta de nuevo.",
      });
    }
    return;
  }

  if (estado.paso === "registrado" || estado.paso === "activo") {
    await sock!.sendMessage(jid, {
      text:
        `ℹ️ Ya tienes un registro activo con el nombre de recibo: *${estado.nombreRecibo || ""}*\n\n` +
        (estado.paso === "activo"
          ? "Tu cuenta ya fue activada. ¡Disfruta el servicio! 🎉"
          : "Cuando realices tu pago, lo procesaremos automáticamente y recibirás tus credenciales.") +
        "\n\n_Para registrar un nuevo dato, escribe *REINICIAR*._",
    });
    return;
  }
}

export interface ProcesarPagoInput {
  nombreRecibo: string;
  monto?: string;
  fecha?: string;
  usuario: string;
  contrasena: string;
  mensajePersonalizado?: string;
}

export async function procesarPago(input: ProcesarPagoInput) {
  const { nombreRecibo, monto, fecha, usuario, contrasena, mensajePersonalizado } = input;

  const cliente = await buscarClientePorRecibo(nombreRecibo);

  if (!cliente) {
    return {
      ok: false,
      mensaje: `No se encontró ningún cliente con el recibo: "${nombreRecibo}"`,
    };
  }

  if (cliente.estado === "ACTIVO") {
    return {
      ok: false,
      mensaje: `Cliente con recibo "${nombreRecibo}" ya está activo.`,
    };
  }

  await actualizarEstadoCliente(cliente.rowIndex, "ACTIVO");
  await registrarPago({ telefono: cliente.telefono, nombreRecibo, monto, fecha });

  const msg =
    `🎉 *¡Pago verificado y cuenta activada!*\n\n` +
    `👤 Titular: ${cliente.titular}\n\n` +
    `🔐 *Tus credenciales de acceso:*\n` +
    `Usuario: \`${usuario}\`\n` +
    `Contraseña: \`${contrasena}\`\n\n` +
    (mensajePersonalizado ? `${mensajePersonalizado}\n\n` : "") +
    `Si tienes alguna duda, no dudes en escribirnos. ✅`;

  await enviarMensaje(cliente.telefono, msg);

  conversaciones[`${cliente.telefono}@s.whatsapp.net`] = {
    paso: "activo",
    titular: cliente.titular,
    nombreRecibo,
  };

  return {
    ok: true,
    mensaje: `Cuenta activada y credenciales enviadas a ${cliente.telefono}`,
    cliente: {
      telefono: cliente.telefono,
      titular: cliente.titular,
      nombreRecibo,
    },
  };
}
