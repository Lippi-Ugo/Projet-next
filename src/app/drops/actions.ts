'use server'

import { refresh, revalidatePath } from 'next/cache'
import { notFound, redirect, RedirectType, unstable_rethrow } from 'next/navigation'
import { ApiError, apiDelete, apiPatch, apiPost, rateLimitMessage } from '@/lib/api/client'
import type { Drop, LikeState } from '@/lib/api/types'
import { requireSession } from '@/lib/session'
import { readDropForm, validateDrop, type DropFormState } from './drop-form-data'

export async function reactToDrop(dropId: number, reaction: 'like' | 'dislike', remove: boolean) {
    const token = await requireSession()
    if (!Number.isSafeInteger(dropId) || dropId < 1) notFound()
    if (reaction !== 'like' && reaction !== 'dislike') return { error: 'Choisis une réaction.' }

    const path = `/drops/${dropId}/${reaction}`
    try {
        const response = remove ? await apiDelete(path, token) : await apiPost(path, undefined, token)
        const result = (await response.json()) as LikeState
        refresh()
        return { result }
    } catch (error) {
        unstable_rethrow(error)
        return { error: error instanceof ApiError && error.status === 429
            ? rateLimitMessage(error)
            : 'Impossible d’enregistrer la réaction.' }
    }
}

export async function reportDrop(dropId: number, _previousError: string, form: FormData): Promise<string> {
    const token = await requireSession()
    if (!Number.isSafeInteger(dropId) || dropId < 1) notFound()

    const reason = form.get('reason')
    const value = form.get('details')
    const details = typeof value === 'string' ? value : ''
    if (reason !== 'spam' && reason !== 'offensive' && reason !== 'personal_info' && reason !== 'other') {
        return 'Choisis un motif de signalement.'
    }

    try {
        await apiPost(`/drops/${dropId}/report`, { reason, details: details.trim() || undefined }, token)
    } catch (error) {
        unstable_rethrow(error)
        if (error instanceof ApiError && error.status === 429) {
            return rateLimitMessage(error)
        }
        if (error instanceof ApiError && error.status < 500) {
            return error.fields.details?.[0] ?? error.fields.reason?.[0] ?? error.apiMessage ?? 'Signalement refusé.'
        }
        return 'Impossible de confirmer le signalement. Réessaie dans un instant.'
    }

    // Un signalement accepté peut masquer le drop. La liste reste accessible.
    revalidatePath('/drops')
    redirect('/drops?reported=1', RedirectType.replace)
}

export type CommentState = { error?: string; content?: string; published?: boolean }

export async function addComment(dropId: number, parentId: number | undefined, _previous: CommentState, form: FormData): Promise<CommentState> {
    const token = await requireSession()
    if (!Number.isSafeInteger(dropId) || dropId < 1) notFound()
    if (parentId !== undefined && (!Number.isSafeInteger(parentId) || parentId < 1)) notFound()

    const value = form.get('content')
    const draft = typeof value === 'string' ? value : ''
    const content = draft.trim()
    if (!content || content.length > 500) {
        return { error: 'Saisis entre 1 et 500 caractères.', content: draft }
    }

    try {
        // JSON.stringify omet parentId pour un commentaire de premier niveau.
        await apiPost(`/drops/${dropId}/comments`, { content, parentId }, token)
    } catch (error) {
        unstable_rethrow(error)
        if (error instanceof ApiError) {
            if (error.status === 429) return { error: rateLimitMessage(error), content: draft }
            if (error.status < 500) {
                return { error: error.fields.content?.[0] ?? error.fields.parentId?.[0] ?? error.apiMessage ?? 'Commentaire refusé.', content: draft }
            }
        }
        return { error: 'Impossible de confirmer la publication. Vérifie la liste avant de réessayer.', content: draft }
    }
    refresh()
    return { published: true }
}

export async function deleteComment(commentId: number) {
    const token = await requireSession()
    if (!Number.isSafeInteger(commentId) || commentId < 1) notFound()

    try {
        await apiDelete(`/comments/${commentId}`, token, { allowMissing: true })
    } catch (error) {
        unstable_rethrow(error)
        if (error instanceof ApiError && error.status === 429) return rateLimitMessage(error)
        if (error instanceof ApiError && error.status === 403) return error.apiMessage ?? 'Tu ne peux pas supprimer ce commentaire.'
        return 'Impossible de confirmer la suppression du commentaire.'
    }
    refresh()
    return ''
}

export async function reactToComment(
    commentId: number,
    currentReaction: 'like' | 'dislike' | null,
    _previousError: string,
    form: FormData,
) {
    const token = await requireSession()
    if (!Number.isSafeInteger(commentId) || commentId < 1) notFound()
    const reaction = form.get('reaction')
    if (reaction !== 'like' && reaction !== 'dislike') return 'Choisis une réaction.'

    const path = `/comments/${commentId}/${reaction}`
    try {
        if (reaction === currentReaction) await apiDelete(path, token)
        else await apiPost(path, undefined, token)
    } catch (error) {
        unstable_rethrow(error)
        if (error instanceof ApiError && error.status === 429) return rateLimitMessage(error)
        if (error instanceof ApiError && error.status === 403 && error.apiMessage) return error.apiMessage
        return 'Impossible d’enregistrer la réaction. Réessaie dans un instant.'
    }

    refresh()
    return ''
}

export async function updateDrop(drop: Drop, _previous: DropFormState, form: FormData): Promise<DropFormState> {
    const token = await requireSession()
    if (!Number.isSafeInteger(drop.id) || drop.id < 1) notFound()

    const path = `/drops/${drop.id}`
    const body = readDropForm(form)
    const fields = validateDrop(body)
    if (Object.keys(fields).length) return { fields }
    const { title, content, category, imageUrl, lat, lng } = body
    const changes = {
        ...(title !== drop.title && { title }),
        ...(content !== (drop.content ?? '') && { content }),
        ...(category !== drop.category && { category }),
        ...(imageUrl !== drop.imageUrl && { imageUrl }),
        ...((lat !== drop.location.lat || lng !== drop.location.lng) && { lat, lng }),
    }

    if (Object.keys(changes).length) {
        try {
            await apiPatch(path, changes, token)
        } catch (error) {
            unstable_rethrow(error)
            if (error instanceof ApiError && error.status === 429) return { error: rateLimitMessage(error) }
            if (error instanceof ApiError && error.status < 500) {
                return { error: error.apiMessage, fields: error.fields }
            }
            return { error: 'Impossible de confirmer la modification. Vérifie le drop avant de réessayer.' }
        }
        revalidatePath('/drops')
        revalidatePath(path)
        revalidatePath(`${path}/edit`)
    }
    redirect(path, RedirectType.replace)
}

export async function deleteDrop(dropId: number) {
    const token = await requireSession()
    if (!Number.isSafeInteger(dropId) || dropId < 1) notFound()

    const path = `/drops/${dropId}`
    try {
        await apiDelete(path, token, { allowMissing: true })
    } catch (error) {
        unstable_rethrow(error)
        if (error instanceof ApiError && error.status === 429) return rateLimitMessage(error)
        if (error instanceof ApiError && error.status === 403) return error.apiMessage ?? 'Tu ne peux pas supprimer ce drop.'
        return 'Impossible de confirmer la suppression du drop.'
    }
    revalidatePath('/drops')
    revalidatePath(path)
    redirect('/drops')
}
