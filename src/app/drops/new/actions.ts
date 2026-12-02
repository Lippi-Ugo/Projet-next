'use server'

import { revalidatePath } from 'next/cache'
import { redirect, unstable_rethrow } from 'next/navigation'
import { ApiError, apiPost, rateLimitMessage } from '@/lib/api/client'
import type { Drop } from '@/lib/api/types'
import { requireSession } from '@/lib/session'
import { readDropForm, validateDrop, type DropFormState } from '../drop-form-data'

export async function createDrop(_previous: DropFormState, form: FormData): Promise<DropFormState> {
    const token = await requireSession()
    const body = readDropForm(form)
    const fields = validateDrop(body)
    if (Object.keys(fields).length) return { fields }

    let drop: Drop
    try {
        const response = await apiPost('/drops', body, token)
        drop = await response.json()
    } catch (error) {
        unstable_rethrow(error)
        if (error instanceof ApiError && error.status === 429) return { error: rateLimitMessage(error) }
        if (error instanceof ApiError && error.status < 500) {
            return { error: error.apiMessage, fields: error.fields }
        }
        return { error: 'Impossible de confirmer la création. Vérifie la liste avant de réessayer.' }
    }

    revalidatePath('/drops')
    redirect(`/drops/${drop.id}`)
}
