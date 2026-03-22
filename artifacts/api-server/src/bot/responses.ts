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
      contenido: `📊 *Nuestros Planes*

💎 *Plan Básico* — Bs 103/mes
• 100+ canales
• HD en hasta 2 dispositivos
• Soporte 24/7

💎 *Plan Premium* — Bs 150/mes
• 200+ canales
• 4K en hasta 4 dispositivos
• Cine en demanda
• Sin publicidades

💎 *Plan VIP* — Bs 200/mes
• 300+ canales
• 4K en hasta 6 dispositivos
• Acceso total a películas
• Prioridad en soporte

_¿Cuál plan te interesa?_

*A* → Contratar Plan Básico
*B* → Contratar Plan Premium
*C* → Contratar Plan VIP`,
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
✅ Cancelación sin penalización
✅ Atención al cliente 24/7
✅ Pago seguro y rápido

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

Si es así, escriba *CONFIRMAR* para validar.

*1* → Volver al menú`,
    },
  ],

  // Planes por letra
  "A": [
    {
      tipo: "text",
      contenido: `✅ *Plan Básico Seleccionado*
💰 Bs 103/mes

Para completar tu activación:
1. Realiza un pago de *Bs 103*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  "B": [
    {
      tipo: "text",
      contenido: `✅ *Plan Premium Seleccionado*
💰 Bs 150/mes

Para completar tu activación:
1. Realiza un pago de *Bs 150*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  "C": [
    {
      tipo: "text",
      contenido: `✅ *Plan VIP Seleccionado*
💰 Bs 200/mes

Para completar tu activación:
1. Realiza un pago de *Bs 200*
2. Envía comprobante o espera validación
3. Recibirás tus credenciales automáticamente

_Si ya pagaste, escribe: CONFIRMAR_

*1* → Volver al menú`,
    },
  ],

  // Soporte por letra
  "D": [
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

  "E": [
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

  "F": [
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

*Dentro de soporte:*
*D* → Conexión
*E* → Video se corta
*F* → Problema login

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
