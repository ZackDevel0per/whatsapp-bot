import { Router, type IRouter, type Request, type Response } from "express";
import { procesarPago, getBotEstado, solicitarCodigoPareo, setRegistroActivo } from "../bot/whatsapp.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTH_FOLDER = path.join(__dirname, "../../auth_info_baileys");

const router: IRouter = Router();

const TOKEN_SECRETO = process.env.TASKER_TOKEN || "token_secreto_bot";

function verificarToken(req: Request, res: Response): boolean {
  const token = req.body?.token || req.query?.token || req.headers["x-bot-token"];
  if (token !== TOKEN_SECRETO) {
    res.status(401).json({ ok: false, mensaje: "Token de autenticación inválido" });
    return false;
  }
  return true;
}

router.get("/bot/estado", (_req, res) => {
  const estado = getBotEstado();
  res.json({
    ok: true,
    ...estado,
    timestamp: new Date().toISOString(),
  });
});

router.post("/bot/registro", (req, res) => {
  const { activo } = req.body;
  if (typeof activo !== "boolean") {
    res.status(400).json({ ok: false, mensaje: "Se requiere: { activo: true } o { activo: false }" });
    return;
  }
  setRegistroActivo(activo);
  res.json({
    ok: true,
    mensaje: activo
      ? "✅ Registro de clientes ACTIVADO. El bot ya responde mensajes."
      : "⏸️ Registro de clientes DESACTIVADO. El bot no responde mensajes.",
    registroActivo: activo,
  });
});

router.post("/bot/codigo-pareo", async (req, res) => {
  const { telefono } = req.body;

  if (!telefono) {
    res.status(400).json({
      ok: false,
      mensaje: "Se requiere el campo 'telefono'. Ejemplo: 5215512345678",
    });
    return;
  }

  try {
    const codigo = await solicitarCodigoPareo(telefono);
    res.json({
      ok: true,
      codigo,
      instrucciones:
        `En tu WhatsApp ve a: Dispositivos vinculados → Vincular con número de teléfono → ingresa: ${codigo}`,
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      mensaje: err instanceof Error ? err.message : "Error al solicitar código",
    });
  }
});

router.delete("/bot/sesion", (_req, res) => {
  try {
    if (fs.existsSync(AUTH_FOLDER)) {
      fs.rmSync(AUTH_FOLDER, { recursive: true, force: true });
      fs.mkdirSync(AUTH_FOLDER, { recursive: true });
    }
    res.json({
      ok: true,
      mensaje: "Sesión eliminada. Reinicia el servidor para generar nuevo QR o código.",
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      mensaje: err instanceof Error ? err.message : "Error al eliminar sesión",
    });
  }
});

router.post("/bot/pago", async (req, res) => {
  if (!verificarToken(req, res)) return;

  const { nombreRecibo, monto, fecha, usuario, contrasena, mensajePersonalizado } = req.body;

  if (!nombreRecibo || !usuario || !contrasena) {
    res.status(400).json({
      ok: false,
      mensaje: "Faltan campos requeridos: nombreRecibo, usuario, contrasena",
    });
    return;
  }

  try {
    const resultado = await procesarPago({
      nombreRecibo,
      monto,
      fecha,
      usuario,
      contrasena,
      mensajePersonalizado,
    });
    res.json(resultado);
  } catch (error) {
    console.error("Error procesando pago:", error);
    res.status(500).json({
      ok: false,
      mensaje: error instanceof Error ? error.message : "Error interno del servidor",
    });
  }
});

router.get("/ping", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

export default router;
