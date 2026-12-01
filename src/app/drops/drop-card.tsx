"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Drop } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { LikeButton } from "@/components/LikeButton";
import { UserProfileLink } from "@/components/users/user-profile-link";
import { DropExcerpt } from "./drop-excerpt";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

export function DropCard({
  drop,
  categoryLabel,
  active,
  onActivate,
}: {
  drop: Drop;
  categoryLabel: string;
  active: boolean;
  onActivate: () => void;
}) {
  return (
    <li
      id={`drop-${drop.id}`}
      data-active={active || undefined}
      onMouseMove={onActivate}
      onFocus={onActivate}
      className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-colors hover:border-blue-500 data-[active]:border-blue-500 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-400 dark:data-[active]:border-blue-400"
    >
      <article className="p-5 sm:p-7">
        <header>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge variant="outline" className="h-auto border-blue-200 bg-blue-50 px-3 py-1 text-blue-900 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-100">
              {categoryLabel}
            </Badge>
            <time
              dateTime={drop.createdAt}
              className="text-xs font-medium text-zinc-600 dark:text-zinc-300"
            >
              {dateFormatter.format(new Date(drop.createdAt))}
            </time>
          </div>
          <h3 className="mt-4 wrap-break-words text-xl font-bold leading-snug tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
            <Link
              href={`/drops/${drop.id}`}
              className="rounded-sm hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 dark:hover:text-blue-300"
            >
              {drop.title}
            </Link>
          </h3>
        </header>

        <DropExcerpt content={drop.content} />

        {(drop.imageUrl || drop.category === "photo") && (
          <DropImage src={drop.imageUrl} title={drop.title} className="mt-5 max-h-112" />
        )}

        <footer className="mt-6 flex flex-col gap-4 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
          <div className="flex min-w-0 items-center gap-3">
            <UserProfileLink user={drop.author} />
          </div>
          <div className="flex flex-wrap items-center gap-1 self-start rounded-xl border border-zinc-200 bg-zinc-50 p-1 text-xs font-medium text-zinc-800 sm:self-auto dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200">
            <LikeButton
              dropId={drop.id}
              liked={drop.likedByMe}
              disliked={drop.dislikedByMe}
              likesCount={drop.likesCount}
              dislikesCount={drop.dislikesCount}
            />
            <span className="inline-flex min-h-9 items-center px-2.5">
              {drop.commentsCount} commentaire
              {drop.commentsCount === 1 ? "" : "s"}
            </span>
          </div>
        </footer>
      </article>
    </li>
  );
}


export function DropImage({ src, title, className }: {
  src: string | null;
  title: string;
  className: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div className={`flex aspect-video w-full items-center justify-center gap-2 rounded-2xl bg-muted text-sm font-medium text-muted-foreground ${className}`}>
        <ImageOff className="size-5" aria-hidden="true" />
        <span>{src ? "Impossible de charger l’image" : "Photo indisponible"}</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={`Photo du drop « ${title} »`}
      width={1200}
      height={800}
      unoptimized
      onError={() => setFailedSrc(src)}
      className={`aspect-video w-full rounded-2xl object-cover ${className}`}
    />
  );
}
