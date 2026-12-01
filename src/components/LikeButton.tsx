"use client";

import { useActionState, useOptimistic, useState } from "react";
import { reactToComment, reactToDrop } from "@/app/drops/actions";
import { useRealtimeEvent } from "@/hooks/use-realtime-event";
import type { Comment } from "@/lib/api/types";

type Reaction = "like" | "dislike" | null;
type ReactionCounts = { likesCount: number; dislikesCount: number };

export function LikeButton({ dropId, liked, disliked, likesCount, dislikesCount }: {
    dropId: number;
    liked: boolean;
    disliked: boolean;
    likesCount: number;
    dislikesCount: number;
}) {
    const [liveCount, setLiveCount] = useState<ReactionCounts | null>(null);
    const reaction = liked ? "like" : disliked ? "dislike" : null;

    useRealtimeEvent("like:updated", (data) => {
        if (data.dropId === dropId) setLiveCount(data);
    });

    const [optimistic, setOptimistic] = useOptimistic(
        { reaction, likesCount: liveCount?.likesCount ?? likesCount, dislikesCount: liveCount?.dislikesCount ?? dislikesCount, liveCount },
        (current, click: { reaction: Reaction; previousCount: ReactionCounts | null }) => {
            // Si le serveur a déjà envoyé un total, on le garde.
            if (current.liveCount !== click.previousCount) return { ...current, reaction: click.reaction };
            return {
                ...current,
                reaction: click.reaction,
                likesCount: Math.max(0, current.likesCount - Number(current.reaction === "like") + Number(click.reaction === "like")),
                dislikesCount: Math.max(0, current.dislikesCount - Number(current.reaction === "dislike") + Number(click.reaction === "dislike")),
            };
        },
    );

    const [error, action, pending] = useActionState(async (_previousError: string, form: FormData) => {
        const clicked = form.get("reaction");
        if (clicked !== "like" && clicked !== "dislike") return "Choisis une réaction.";
        const remove = clicked === reaction;
        setOptimistic({ reaction: remove ? null : clicked, previousCount: liveCount });
        const { result, error } = await reactToDrop(dropId, clicked, remove);
        if (result) setLiveCount((current) => current === liveCount ? result : current);
        return error ?? "";
    }, "");

    return (
        <form action={action} aria-busy={pending} className="flex flex-wrap items-center gap-1">
            <button type="submit" name="reaction" value="like" disabled={pending} aria-pressed={optimistic.reaction === "like"} className={reactionClass}>
                <span aria-hidden="true" className="mr-1">{optimistic.reaction === "like" ? "♥" : "♡"}</span>
                J’aime ({optimistic.likesCount})
            </button>
            <button type="submit" name="reaction" value="dislike" disabled={pending} aria-pressed={optimistic.reaction === "dislike"} className={reactionClass}>
                Je n’aime pas ({optimistic.dislikesCount})
            </button>
            {error && <p role="alert" className="w-full text-sm text-destructive">{error}</p>}
        </form>
    );
}

const reactionClass = "min-h-10 rounded-lg border border-border px-3 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground disabled:opacity-60";

export function CommentReactions({ comment }: { comment: Comment }) {
    const { id, likedByMe, dislikedByMe, likesCount, dislikesCount } = comment;
    const currentReaction = likedByMe ? "like" : dislikedByMe ? "dislike" : null;
    const [error, action, pending] = useActionState(reactToComment.bind(null, id, currentReaction), "");

    return (
        <form action={action} aria-busy={pending} className="mt-2 flex flex-wrap items-center gap-2">
            <button type="submit" name="reaction" value="like" disabled={pending} aria-pressed={likedByMe} className={reactionClass}>
                J’aime ({likesCount})
            </button>
            <button type="submit" name="reaction" value="dislike" disabled={pending} aria-pressed={dislikedByMe} className={reactionClass}>
                Je n’aime pas ({dislikesCount})
            </button>
            {error && <p role="alert" className="w-full text-sm text-destructive">{error}</p>}
        </form>
    );
}
