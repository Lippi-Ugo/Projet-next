"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteDrop } from "@/app/drops/actions";

export function DeleteDropDialog({ dropId }: { dropId: number }) {
  const [error, submit, pending] = useActionState(deleteDrop.bind(null, dropId), "");

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="ghost" className="text-destructive" />}>
        Supprimer le drop
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer ce drop ?</AlertDialogTitle>
          <AlertDialogDescription>La suppression est définitive.</AlertDialogDescription>
        </AlertDialogHeader>
        <form action={submit} aria-busy={pending}>
          {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={pending}>Annuler</AlertDialogCancel>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "Suppression…" : "Supprimer"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
