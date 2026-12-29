import type { APIRequestContext } from '@playwright/test'
import { getStackEnv } from './stack-env'

export type MovementKind = 'income' | 'expense'

export type PaymentMethod = 'cash' | 'transfer' | 'deposit' | 'credit_card'

export interface SeedMovement {
  kind: MovementKind
  amount: number
  /** Fecha local en formato YYYY-MM-DD. */
  date: string
  category: string
  paymentMethod?: PaymentMethod
  description?: string
}

export interface SeedMovementUser {
  id: string
  accessToken: string
}

/**
 * Inserta movimientos para un usuario desechable mediante la API REST local
 * de Supabase (PostgREST), respetando RLS con el token del propio usuario.
 */
export async function seedMovements(
  request: APIRequestContext,
  user: SeedMovementUser,
  movements: SeedMovement[],
): Promise<void> {
  if (movements.length === 0) return

  const stack = getStackEnv()
  const response = await request.post(`${stack.apiUrl}/rest/v1/movements`, {
    headers: {
      apikey: stack.publishableKey,
      Authorization: `Bearer ${user.accessToken}`,
      'Content-Type': 'application/json',
    },
    data: movements.map((movement) => ({
      user_id: user.id,
      movement_type: movement.kind,
      amount: movement.amount,
      category: movement.category,
      movement_date: movement.date,
      payment_method: movement.paymentMethod ?? 'cash',
      description: movement.description ?? null,
      receipt_path: null,
    })),
  })

  if (!response.ok()) {
    throw new Error(
      `No se pudieron crear los movimientos de prueba (${response.status()}): ${await response.text()}`,
    )
  }
}
