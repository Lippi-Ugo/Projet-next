import 'server-only'

export function readDropForm(form: FormData) {
    const text = (name: string) => String(form.get(name) ?? '').trim()

    return {
        title: text('title'),
        content: text('content'),
        category: text('category'),
        imageUrl: text('imageUrl') || null,
        lat: Number(text('lat') || NaN),
        lng: Number(text('lng') || NaN),
    }
}

export type DropFormState = { error?: string; fields?: Record<string, string[]> }

export function validateDrop(body: ReturnType<typeof readDropForm>) {
    const fields: Record<string, string[]> = {}
    if (body.title.length < 3 || body.title.length > 80) fields.title = ['Saisis entre 3 et 80 caractères.']
    if (!body.content || body.content.length > 1000) fields.content = ['Saisis entre 1 et 1 000 caractères.']
    if (!['note', 'photo', 'tip', 'riddle'].includes(body.category)) fields.category = ['Choisis une catégorie.']
    if (body.category === 'photo' && !body.imageUrl) fields.imageUrl = ['Ajoute une image.']
    if (body.imageUrl && (body.imageUrl.length > 500 || !URL.canParse(body.imageUrl) || new URL(body.imageUrl).protocol !== 'https:')) {
        fields.imageUrl = ['Saisis une URL HTTPS valide.']
    }
    if (!Number.isFinite(body.lat) || !Number.isFinite(body.lng) || Math.abs(body.lat) > 90 || Math.abs(body.lng) > 180) {
        fields.location = ['Vérifie la latitude et la longitude.']
    }
    return fields
}
