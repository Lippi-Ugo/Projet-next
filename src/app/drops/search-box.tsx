"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { useGeolocalisation } from "@/lib/use-geolocalisation";

export function SearchBox() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { status, locate } = useGeolocalisation();

  const onSearch = useDebouncedCallback((input: string) => {
    const q = input.trim();
    const next = new URLSearchParams(params.toString());
    if (q) next.set("q", q);
    else next.delete("q");
    next.delete("page");
    const query = next.toString();
    if (query !== params.toString()) {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    }
  }, 300);

  function searchNearby() {
    locate(({ lat, lng }) => {
      const next = new URLSearchParams(window.location.search);
      next.set("near", `${lat.toFixed(3)},${lng.toFixed(3)}`);
      next.delete("bbox");
      next.delete("page");
      next.delete("sort");
      router.push(`${pathname}?${next}`);
    });
  }

  return (
    <div className="space-y-3">
      <form
        action="/drops"
        method="get"
        role="search"
        aria-label="Recherche des drops"
        className="flex items-end gap-3"
      >
        {params.get("cat") && <input type="hidden" name="cat" value={params.get("cat") ?? ""} />}
        {params.get("sort") === "popular" && <input type="hidden" name="sort" value="popular" />}
        {params.get("bbox") && <input type="hidden" name="bbox" value={params.get("bbox") ?? ""} />}
        {params.get("near") && <input type="hidden" name="near" value={params.get("near") ?? ""} />}
        <div className="min-w-0 flex-1">
          <label
            htmlFor="drop-search"
            className="mb-2 block text-sm font-bold text-zinc-900 dark:text-zinc-100"
          >
            Rechercher
          </label>
          <input
            id="drop-search"
            name="q"
            type="search"
            defaultValue={params.get("q") ?? ""}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Titre ou contenu du drop…"
            className="min-h-12 w-full rounded-xl border border-zinc-400 bg-white px-4 text-base text-zinc-950 shadow-sm placeholder:text-zinc-600 focus-visible:border-blue-800 focus-visible:ring-4 focus-visible:ring-blue-800/15 dark:border-zinc-600 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-400"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Rechercher
        </button>
      </form>
      <button type="button" onClick={searchNearby} disabled={status === "loading"} className="min-h-10 rounded-full border border-border px-4 text-sm font-semibold hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60">
        {status === "loading" ? "Localisation…" : "Autour de moi"}
      </button>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {status === "denied" && "Accès à la position refusé."}
        {(status === "error" || status === "unavailable") && "Impossible de récupérer ta position."}
      </p>
    </div>
  );
}
