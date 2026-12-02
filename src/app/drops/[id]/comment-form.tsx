"use client";

import { useActionState, useEffect, useId, useLayoutEffect, useState } from "react";
import { addComment, type CommentState } from "../actions";

export function CommentForm({ dropId, parentId }: { dropId: number; parentId?: number }) {
  const [published, setPublished] = useState(false);
  const [state, action, pending] = useActionState(async (previous: CommentState, form: FormData) => {
    const result = await addComment(dropId, parentId, previous, form);
    setPublished(result.published === true);
    return result;
  }, {});

  // Next.js conserve le formulaire quand on quitte la page.
  useLayoutEffect(() => () => setPublished(false), []);

  useEffect(() => {
    if (!published || pending) return;
    const timer = setTimeout(() => setPublished(false), 4000);
    return () => clearTimeout(timer);
  }, [published, pending]);

  const id = useId();
  const countId = `${id}-count`;
  const errorId = `${id}-error`;

  return (
    <form action={action} className="space-y-3 border-b border-zinc-200 py-5 dark:border-zinc-800">
      <label htmlFor={id} className="block text-sm font-semibold">{parentId ? "Votre réponse" : "Votre commentaire"}</label>
      <textarea
        id={id}
        name="content"
        rows={3}
        required
        maxLength={500}
        readOnly={pending}
        defaultValue={state.content ?? ""}
        aria-invalid={Boolean(state.error)}
        aria-describedby={state.error ? `${countId} ${errorId}` : countId}
        className="w-full rounded-xl border border-zinc-400 px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-700 dark:border-zinc-600 dark:bg-zinc-950"
      />
      <p id={countId} className="text-sm text-zinc-600 dark:text-zinc-300">500 caractères maximum</p>
      {state.error && <p id={errorId} role="alert" className="text-sm text-destructive">{state.error}</p>}
      {published && !pending && <p role="status" className="text-sm">{parentId ? "Réponse publiée." : "Commentaire publié."}</p>}
      <button type="submit" disabled={pending} className="min-h-10 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:opacity-60">
        {pending ? "Publication…" : parentId ? "Répondre" : "Commenter"}
      </button>
    </form>
  );
}
