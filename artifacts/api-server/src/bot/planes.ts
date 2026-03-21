/**
 * ╔══════════════════════════════════════════════════════════╗
 * ║         PLANES DE SERVICIO - EDITABLE                    ║
 * ║  Agrega, edita o elimina planes según tu negocio         ║
 * ╚══════════════════════════════════════════════════════════╝
 *
 * Cada plan tiene:
 *   codigo      → el número que escribe el cliente (ej: "103")
 *   nombre      → nombre del plan
 *   monto       → precio en Bs (0 = no valida monto)
 *   descripcion → descripción que ve el cliente al elegirlo
 *   tolerancia  → diferencia máxima aceptada en el pago (ej: 1 = ±1 Bs)
 */

export interface Plan {
  codigo: string;
  nombre: string;
  monto: number;
  descripcion: string;
  tolerancia: number;
}

export const PLANES: Plan[] = [
  {
    codigo: "103",
    nombre: "Servicio Mensual",
    monto: 103,
    descripcion: "✅ *Plan Mensual - Bs 103*\n\nAcceso completo por 30 días.",
    tolerancia: 1,
  },
  // Agrega más planes aquí:
  // {
  //   codigo: "200",
  //   nombre: "Plan Trimestral",
  //   monto: 200,
  //   descripcion: "✅ *Plan Trimestral - Bs 200*\n\nAcceso por 90 días.",
  //   tolerancia: 1,
  // },
];

export function buscarPlanPorCodigo(codigo: string): Plan | null {
  return PLANES.find((p) => p.codigo === codigo.trim()) ?? null;
}

export function buscarPlanPorMonto(monto: number): Plan | null {
  return (
    PLANES.find((p) => p.monto > 0 && Math.abs(p.monto - monto) <= p.tolerancia) ?? null
  );
}

export function validarMontoPlan(plan: Plan, montoRecibido: number): boolean {
  if (plan.monto === 0) return true;
  return Math.abs(plan.monto - montoRecibido) <= plan.tolerancia;
}

export function listarPlanes(): string {
  return PLANES.map((p) =>
    `• Escribe *${p.codigo}* → ${p.nombre} (Bs ${p.monto})`
  ).join("\n");
}
