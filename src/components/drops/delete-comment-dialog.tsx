"use client";

import { Trash2 } from "lucide-react";
import { useActionState, useState } from "react";
import { deleteComment } from "@/app/drops/actions";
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
import { Button } from "@/components/ui/button";

export function DeleteCommentDialog({ commentId }: { commentId: number }) {
  const [open, setOpen] = useState(false);
  const [error, submit, pending] = useActionState(async () => {
    const message = await deleteComment(commentId);
    if (!message) setOpen(false);
    return message;
  }, "");

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        aria-label="Supprimer le commentaire"
        title="Supprimer le commentaire"
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20"
          />
        }
      >
        <Trash2 aria-hidden="true" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer ce commentaire ?</AlertDialogTitle>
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
