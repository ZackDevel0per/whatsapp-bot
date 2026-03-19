# Workspace

## Overview

pnpm workspace monorepo usando TypeScript. Bot de WhatsApp con Baileys integrado en el servidor API Express.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **WhatsApp Bot**: @whiskeysockets/baileys v7 RC
- **Google Sheets**: googleapis v150

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server + WhatsApp Bot
│       └── src/
│           ├── bot/        # Módulos del bot
│           │   ├── whatsapp.ts  # Conexión Baileys, flujo de conversación
│           │   └── sheets.ts   # Integración Google Sheets
│           └── routes/
│               ├── health.ts
│               └── bot.ts  # Endpoints: /api/bot/pago, /api/ping
│       └── auth_info_baileys/  # Sesión de WhatsApp (auto-generada)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Bot de WhatsApp

### Flujo de registro de clientes
1. Cliente escribe cualquier mensaje → bot pide titular del servicio
2. Cliente responde → bot pide nombre del recibo
3. Cliente responde → bot registra en Google Sheets y confirma

### Endpoints API (requieren TASKER_TOKEN en header o body)

- `POST /api/bot/pago` — Recibe pago de Tasker, valida, activa cuenta, envía credenciales
  ```json
  {
    "token": "tu_token",
    "nombreRecibo": "GARCIA LOPEZ",
    "monto": "150",
    "fecha": "2024-01-15",
    "usuario": "garcia.lopez",
    "contrasena": "Pass1234",
    "mensajePersonalizado": "Bienvenido al servicio premium"
  }
  ```

- `GET /api/bot/estado` — Estado del bot (conectado/desconectado)
- `GET /api/ping` — Ping para UptimeRobot (no requiere token)

### Google Sheets (ID: 1IMij-hFLASRGFmIksZVH6lZLJtILze4ts60xGaqKi8U)
- **Hoja "Clientes"**: Teléfono | Titular | Nombre Recibo | Estado | Fecha Registro
- **Hoja "Pagos"**: Teléfono | Nombre Recibo | Monto | Fecha Pago | Fecha Registro

### Variables de entorno requeridas
- `GOOGLE_SERVICE_ACCOUNT_JSON` — JSON completo de cuenta de servicio de Google (Secret)
- `TASKER_TOKEN` — Token de autenticación para el endpoint de pago (default: "cambia_este_token_seguro_2024")

### Para mantener activo con UptimeRobot
Configurar monitor HTTP GET a: `https://<tu-dominio>/api/ping` cada 5 minutos

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck`.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array.

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server + Bot de WhatsApp. 

- Entry: `src/index.ts`
- App setup: `src/app.ts` — monta CORS, JSON, routes, inicia bot
- Bot: `src/bot/whatsapp.ts` — Baileys connection + conversación
- Sheets: `src/bot/sheets.ts` — Google Sheets API
- Routes: `src/routes/bot.ts` — /api/bot/pago, /api/bot/estado, /api/ping
- `pnpm --filter @workspace/api-server run dev` — run the dev server
