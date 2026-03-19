import { Router, type IRouter, type Request, type Response } from "express";
import { procesarPago, getBotEstado } from "../bot/whatsapp.js";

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
