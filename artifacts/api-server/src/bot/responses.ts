/**
 * ╔══════════════════════════════════════════════════════════╗
 * ║      RESPUESTAS PERSONALIZADAS DEL BOT - EDITABLE        ║
 * ║    Modifica aquí todos los mensajes del bot sin           ║
 * ║    tocar la lógica. Puedes agregar fotos, videos, etc.    ║
 * ╚══════════════════════════════════════════════════════════╝
 */

/**
 * Tipos de respuesta:
 * - text: Mensaje de texto simple
 * - image: Foto/imagen
 * - video: Video
 * - document: Archivo
 */

export interface RespuestaMedia {
  tipo: "text" | "image" | "video" | "document";
  contenido: string; // Texto o URL (https://)
  caption?: string; // Pie de foto/video (opcional)
}

export interface RespuestaBot {
  tipo: RespuestaMedia["tipo"][];
  contenido: (RespuestaMedia | string)[];
}

// ═══════════════════════════════════════════════════════════
// SALUDO INICIAL - Lo que ve cuando escribe primero
// ═══════════════════════════════════════════════════════════
export const SALUDO_INICIAL = `👋 *¡Hola! Bienvenido a TV Internet*

Somos tu mejor opción en entretenimiento en línea.

📺 *¿Qué quieres hacer?*

*1️⃣* → Ver planes disponibles
*2️⃣* → Conocer nuestras características
*3️⃣* → Soporte técnico
*4️⃣* → Activar mi servicio

_Escribe el número que prefieres_ ⬇️`;

// ═══════════════════════════════════════════════════════════
// RESPUESTAS POR NÚMERO (1, 2, 3, 4, etc.)
// ═══════════════════════════════════════════════════════════

export const RESPUESTAS_NUMEROS: Record<string, RespuestaMedia[]> = {
  "1": [
    {
      tipo: "text",
      contenido: `📱 *¿Para cuántos dispositivos requiere el servicio?*

*1️⃣* → 1 dispositivo
*2️⃣* → 2 dispositivos
*3️⃣* → 3 dispositivos

_Selecciona la opción que necesitas_`,
    },
  ],

  "1.1": [
    {
      tipo: "text",
      contenido: `📺 *Planes - 1 Dispositivo*

💰 *1 MES* → Bs 29
💰 *3 MESES* → Bs 82
💰 *6 MESES* → Bs 155 (+1 mes gratis = 7 meses)
💰 *12 MESES* → Bs 300 (+2 meses gratis = 14 meses)

*A* → Contratar 1 mes
*B* → Contratar 3 meses
*C* → Contratar 6 meses
*D* → Contratar 12 meses`,
    },
  ],

  "1.2": [
    {
      tipo: "text",
      contenido: `📺 *Planes - 2 Dispositivos*

💰 *1 MES* → Bs 35
💰 *3 MESES* → Bs 100
💰 *6 MESES* → Bs 190 (+1 mes gratis = 7 meses)
💰 *12 MESES* → Bs 380 (+2 meses gratis = 14 meses)

*E* → Contratar 1 mes
*F* → Contratar 3 meses
*G* → Contratar 6 meses
*H* → Contratar 12 meses`,
    },
  ],

  "1.3": [
    {
      tipo: "text",
      contenido: `📺 *Planes - 3 Dispositivos*

💰 *1 MES* → Bs 40
💰 *3 MESES* → Bs 115
💰 *6 MESES* → Bs 225 (+1 mes gratis = 7 meses)
💰 *12 MESES* → Bs 440 (+2 meses gratis = 14 meses)

*I* → Contratar 1 mes
*J* → Contratar 3 meses
*K* → Contratar 6 meses
*L* → Contratar 12 meses`,
    },
  ],

  "2": [
    {
      tipo: "text",
      contenido: `✨ *¿Por qué elegirnos?*

✅ Streaming sin interrupciones
✅ Señal HD y 4K disponible
✅ Miles de películas y series
✅ Acceso desde cualquier dispositivo
✅ Múltiples dispositivos simultáneamente
✅ Cancelación sin penalización
✅ Pago seguro y rápido
✅ Atención al cliente 24/7

_Contrata ahora y obtén 7 días gratis_ 🎁

*1* → Volver al menú`,
    },
  ],

  "3": [
    {
      tipo: "text",
      contenido: `🆘 *Centro de Soporte*

📞 Teléfono: +591 XXXX-XXXX
💬 WhatsApp: +591 XXXX-XXXX
📧 Email: soporte@tvinternet.bo
🕐 Atención: 24/7

_Problemas comunes:_
*D* → No puedo conectarme
*E* → El video se corta
*F* → Problema de login

*1* → Volver al menú`,
    },
  ],

  "4": [
    {
      tipo: "text",
      contenido: `🔐 *Activar tu Servicio*

Ya tienes una cuenta registrada. 

💰 Para activarla necesitas realizar un pago.

_¿Ya realizaste tu pago?_

Si es así, escribe *CONFIRMAR* para validar.

*1* → Volver al menú`,
    },
  ],

  // Planes por letra (1 dispositivo)
  "A": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 1 Dispositivo - 1 Mes*
💰 Bs 29

Para completar tu activación:
1. Realiza un pago de *Bs 29*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  "B": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 1 Dispositivo - 3 Meses*
💰 Bs 82

Para completar tu activación:
1. Realiza un pago de *Bs 82*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  "C": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 1 Dispositivo - 6 Meses*
💰 Bs 155 🎁 +1 mes gratis (Total: 7 meses)

Para completar tu activación:
1. Realiza un pago de *Bs 155*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  "D": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 1 Dispositivo - 12 Meses*
💰 Bs 300 🎁 +2 meses gratis (Total: 14 meses)

Para completar tu activación:
1. Realiza un pago de *Bs 300*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  // Planes por letra (2 dispositivos)
  "E": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 2 Dispositivos - 1 Mes*
💰 Bs 35

Para completar tu activación:
1. Realiza un pago de *Bs 35*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  "F": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 2 Dispositivos - 3 Meses*
💰 Bs 100

Para completar tu activación:
1. Realiza un pago de *Bs 100*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  "G": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 2 Dispositivos - 6 Meses*
💰 Bs 190 🎁 +1 mes gratis (Total: 7 meses)

Para completar tu activación:
1. Realiza un pago de *Bs 190*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  "H": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 2 Dispositivos - 12 Meses*
💰 Bs 380 🎁 +2 meses gratis (Total: 14 meses)

Para completar tu activación:
1. Realiza un pago de *Bs 380*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  // Planes por letra (3 dispositivos)
  "I": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 3 Dispositivos - 1 Mes*
💰 Bs 40

Para completar tu activación:
1. Realiza un pago de *Bs 40*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  "J": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 3 Dispositivos - 3 Meses*
💰 Bs 115

Para completar tu activación:
1. Realiza un pago de *Bs 115*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  "K": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 3 Dispositivos - 6 Meses*
💰 Bs 225 🎁 +1 mes gratis (Total: 7 meses)

Para completar tu activación:
1. Realiza un pago de *Bs 225*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  "L": [
    {
      tipo: "text",
      contenido: `✅ *Plan Seleccionado: 3 Dispositivos - 12 Meses*
💰 Bs 440 🎁 +2 meses gratis (Total: 14 meses)

Para completar tu activación:
1. Realiza un pago de *Bs 440*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  // Soporte
  "Problema de conexión": [
    {
      tipo: "text",
      contenido: `🔧 *No puedo conectarme*

Prueba esto:
1. Verifica tu conexión a internet
2. Intenta con otro dispositivo
3. Reinicia la aplicación
4. Limpia el caché

Si persiste, contáctanos:
📞 +591 XXXX-XXXX (24/7)

*1* → Volver al menú`,
    },
  ],

  "Problema de video": [
    {
      tipo: "text",
      contenido: `🔧 *El video se corta*

Esto generalmente es por:
⚠️ Conexión lenta
⚠️ Dispositivo con poca memoria
⚠️ Demasiados dispositivos conectados

Soluciones:
✅ Mejora tu internet (10 Mbps mínimo)
✅ Cierra otras apps
✅ Usa un solo dispositivo a la vez

*1* → Volver al menú`,
    },
  ],

  "Problema de login": [
    {
      tipo: "text",
      contenido: `🔧 *Problema de Login*

Si no puedes acceder:
1. Verifica tu usuario y contraseña
2. Intenta cerrar sesión y volver a abrir
3. Actualiza la aplicación

_Recuperar contraseña:_
📧 Contacta: soporte@tvinternet.bo

*1* → Volver al menú`,
    },
  ],
};

// ═══════════════════════════════════════════════════════════
// RESPUESTA POR DEFECTO (si no encuentra el comando)
// ═══════════════════════════════════════════════════════════
export const RESPUESTA_DESCONOCIDA = `❓ No entendí ese mensaje.

Escribe uno de estos números:
*1* → Ver planes
*2* → Características
*3* → Soporte
*4* → Activar servicio

O escribe *AYUDA* para más opciones.`;

// ═══════════════════════════════════════════════════════════
// RESPUESTA AL ACTIVAR LA CUENTA (desde POST /api/bot/pago)
// ═══════════════════════════════════════════════════════════
export const ACTIVACION_EXITOSA = (datos: {
  usuario: string;
  contrasena: string;
  plan?: string;
}) => `
🎉 *¡Tu cuenta está ACTIVA!*

🎬 *Bienvenido a TV Internet*

🔐 *Credenciales de acceso:*
Usuario: \`${datos.usuario}\`
Contraseña: \`${datos.contrasena}\`

📺 *Plan contratado:* ${datos.plan || "Plan Activo"}

_Puedes acceder desde la web o app mobile_

¿Necesitas ayuda? Escribe *3* para soporte.
`;

// ═══════════════════════════════════════════════════════════
// COMANDOS ESPECIALES
// ═══════════════════════════════════════════════════════════
export const COMANDOS_ESPECIALES: Record<string, RespuestaMedia[]> = {
  AYUDA: [
    {
      tipo: "text",
      contenido: `📋 *Comandos disponibles:*

*Menú Principal:*
*1* → Planes
*2* → Características
*3* → Soporte
*4* → Activar

*Dentro de planes:*
*1.1* → 1 dispositivo
*1.2* → 2 dispositivos
*1.3* → 3 dispositivos

*Otros:*
*HOLA* → Volver al inicio
*AYUDA* → Ver esto
*ESTADO* → Ver mi cuenta`,
    },
  ],

  ESTADO: [
    {
      tipo: "text",
      contenido: `📊 *Estado de tu Cuenta*

Tu cuenta está en el sistema.

_Para activarla necesitas:_
💰 Realizar un pago
✅ Recibir validación automática
🔓 Obtener credenciales

_¿Ya pagaste?_ Escribe: CONFIRMAR

*1* → Volver al menú`,
    },
  ],

  HOLA: [
    {
      tipo: "text",
      contenido: SALUDO_INICIAL,
    },
  ],
};

// ═══════════════════════════════════════════════════════════
// PALABRAS CLAVE PARA SALUDOS
// ═══════════════════════════════════════════════════════════
export const PALABRAS_SALUDO = [
  "HOLA",
  "HI",
  "BUENOS",
  "BUENOS DÍAS",
  "BUENOS DÍAs",
  "BUENOS DIAS",
  "BUENAS",
  "BUENAS NOCHES",
  "BUENAS NOCHES",
  "BUENAS TARDES",
  "BUENA NOCHE",
  "BUENA TARDE",
  "BUEN DÍA",
  "BUEN DIA",
  "HOLA BUENOS",
  "INICIO",
  "START",
  "HELP",
  "INFORMACIÓN",
  "INFORMACION",
  "QUIERO INFORMACIÓN",
  "QUIERO INFORMACION",
  "MÁS INFORMACIÓN",
  "MAS INFORMACION",
  "DAME INFO",
  "¿CUÁLES SON LOS PLANES?",
  "CUALES SON LOS PLANES",
  "QUE OFRECES",
  "QUE PLANES TIENES",
  "PLANES",
  "CONTRATAR",
  "QUIERO CONTRATAR",
  "QUIERO SUSCRIBIRME",
  "SUSCRIPCIÓN",
  "SUSCRIPCION",
  "SUBSCRIBE",
  "PRECIO",
  "PRECIOS",
  "COSTO",
  "CUÁNTO CUESTA",
  "CUANTO CUESTA",
  "VALOR",
  "🤖",
];

/**
 * Reemplaza las variables {{variable}} en un mensaje con valores reales.
 */
export function formatearMensaje(
  plantilla: string,
  vars: Record<string, string | undefined>
): string {
  return plantilla.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? "");
}
