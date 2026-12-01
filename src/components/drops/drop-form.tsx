"use client";

import { startTransition, useActionState, useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import type { Category, Drop } from "@/lib/api/types";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DropFormState } from "@/app/drops/drop-form-data";
import { SubmitButton } from "./submit-button";
import { LocationField } from "./location-field";

const inputClass = "w-full rounded-lg border border-zinc-400 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-700 dark:border-zinc-600 dark:bg-zinc-950";

export function DropForm({ action, categories, drop }: {
  action: (previous: DropFormState, form: FormData) => Promise<DropFormState>;
  categories: Category[];
  drop?: Drop;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const [category, setCategory] = useState<Drop["category"] | null>(drop?.category ?? null);
  const categoryLabels = categories.map(({ id, label }) => ({
    value: id,
    label,
  }));

  return (
    <form
      action={submit}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => submit(data));
      }}
      aria-busy={pending}
      className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <fieldset disabled={pending} className="space-y-4">
        <Field className="gap-1.5">
          <FieldLabel htmlFor="drop-title">Titre</FieldLabel>
          <input id="drop-title" name="title" required minLength={3} maxLength={80} defaultValue={drop?.title} aria-invalid={Boolean(state.fields?.title?.length)} aria-describedby={state.fields?.title?.length ? "drop-title-error" : undefined} className={inputClass} />
          <FieldError id="drop-title-error" errors={state.fields?.title?.map((message) => ({ message }))} />
        </Field>
        <Field className="gap-1.5">
          <FieldLabel htmlFor="drop-content">Message</FieldLabel>
          <textarea id="drop-content" name="content" required maxLength={1000} rows={5} defaultValue={drop?.content ?? ""} aria-invalid={Boolean(state.fields?.content?.length)} aria-describedby={state.fields?.content?.length ? "drop-content-error" : undefined} className={inputClass} />
          <FieldError id="drop-content-error" errors={state.fields?.content?.map((message) => ({ message }))} />
        </Field>
        <Field className="gap-1.5">
          <FieldLabel htmlFor="drop-category">Catégorie</FieldLabel>
          <Select name="category" required value={category} onValueChange={setCategory} items={categoryLabels}>
            <SelectTrigger id="drop-category" aria-invalid={Boolean(state.fields?.category?.length)} aria-describedby={state.fields?.category?.length ? "drop-category-error" : undefined} className={inputClass + " dark:hover:bg-zinc-900 data-[size=default]:h-10"}>
              <SelectValue placeholder={categories.length ? "Choisir une catégorie" : "Aucune catégorie disponible"} />
            </SelectTrigger>
            <SelectContent align="start" alignItemWithTrigger={false}>
              <SelectGroup>
                {categoryLabels.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldError id="drop-category-error" errors={state.fields?.category?.map((message) => ({ message }))} />
        </Field>
        <Field className="gap-1.5">
          <FieldLabel htmlFor="drop-image">URL de l’image</FieldLabel>
          <input id="drop-image" name="imageUrl" type="url" maxLength={500} defaultValue={drop?.imageUrl ?? ""} placeholder="https://" aria-invalid={Boolean(state.fields?.imageUrl?.length)} aria-describedby={state.fields?.imageUrl?.length ? "drop-image-description drop-image-error" : "drop-image-description"} className={inputClass} />
          <FieldDescription id="drop-image-description">Obligatoire pour la catégorie Photo.</FieldDescription>
          <FieldError id="drop-image-error" errors={state.fields?.imageUrl?.map((message) => ({ message }))} />
        </Field>
        <fieldset aria-describedby={state.fields?.location?.length ? "drop-location-error" : undefined}>
          <legend className="font-medium">Position du drop</legend>
          <LocationField
            category={category ?? "note"}
            initialLat={drop?.location.lat}
            initialLng={drop?.location.lng}
            showTestPosition={!drop}
          />
          <FieldError id="drop-location-error" errors={state.fields?.location?.map((message) => ({ message }))} />
        </fieldset>
        {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
        <SubmitButton pending={pending} />
      </fieldset>
    </form>
  );
}
