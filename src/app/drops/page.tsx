import { Suspense } from "react";
import Link from "next/link";
import { apiGet } from "@/lib/api/client";
import type { Category } from "@/lib/api/types";
import { Categories } from "./categories";
import { DropList } from "./drop-list";
import { DropListSkeleton } from "@/components/drops/drop-list-skeleton";
import { SearchBox } from "./search-box";
import { requireSession } from "@/lib/session";

type Search = {
  q?: string | string[];
  cat?: string | string[];
  page?: string | string[];
  sort?: string | string[];
  bbox?: string | string[];
  near?: string | string[];
  reported?: string | string[];
};

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export const metadata = {
  title: "Explorer les drops",
  description: "Parcourez les messages et recommandations partagés autour de vous.",
};

export default function DropsPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <main className="mx-auto w-full max-w-[96rem] flex-1 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <Suspense
        fallback={
          <p
            role="status"
            className="rounded-xl border border-zinc-200 bg-white px-5 py-6 text-sm font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            Chargement de la liste…
          </p>
        }
      >
        <DropsContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function DropsContent({ searchParams }: { searchParams: Promise<Search> }) {
  const token = await requireSession();
  const params = await searchParams;
  const q = first(params.q)?.trim() ?? "";
  const popular = first(params.sort) === "popular";
  const rawBox = first(params.bbox);
  const parts = rawBox?.split(",") ?? [];
  const [west, south, east, north] = parts.map(Number);
  const bbox = parts.length === 4 && parts.every((part) => part.trim() !== "") &&
    west >= -180 && east <= 180 && south >= -90 && north <= 90 &&
    west < east && south < north ? parts.join(",") : undefined;
  const coordinates = first(params.near)?.split(",") ?? [];
  const [lat, lng] = coordinates.map(Number);
  const near = !bbox && coordinates.length === 2 && coordinates.every((part) => part.trim() !== "") &&
    Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? `${lat},${lng}` : undefined;
  const categories = await apiGet<Category[]>("/categories", token);
  const category = categories.find(({ id }) => id === first(params.cat))?.id;
  const requestedPage = Number(first(params.page) ?? "1");
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const all = new URLSearchParams();
  if (q) all.set("q", q);
  if (popular) all.set("sort", "popular");
  if (bbox) all.set("bbox", bbox);
  if (near) all.set("near", near);
  const allHref = all.size ? `/drops?${all.toString()}` : "/drops";

  function filterHref(sort: "recent" | "popular", keepLocation = true) {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (category) query.set("cat", category);
    if (sort === "popular") query.set("sort", sort);
    if (keepLocation && bbox) query.set("bbox", bbox);
    if (keepLocation && near) query.set("near", near);
    return query.size ? `/drops?${query}` : "/drops";
  }

  return (
    <>
      {first(params.reported) === "1" && (
        <p role="status" className="mb-5 rounded-xl border border-border bg-muted px-4 py-3 text-sm font-medium">
          Signalement envoyé.
        </p>
      )}
      <header className="mb-8">
        <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-900 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-100">
          À découvrir
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
          Les drops
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-zinc-700 dark:text-zinc-300">
          Des mots, des images et des idées partagés par la communauté.
        </p>
        <Link href="/drops/new" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-4 font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
          Déposer un drop
        </Link>
      </header>

      <section
        aria-label="Rechercher et filtrer les drops"
        className="mb-8 space-y-6 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <SearchBox />
        <div>
          <h2 className="mb-3 text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Catégories
          </h2>
          <nav
            aria-label="Filtrer par catégorie"
            className="flex flex-wrap gap-2"
          >
            <Link
              href={allHref}
              aria-current={category ? undefined : "page"}
              className={`inline-flex min-h-10 items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                category
                  ? "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  : "border-blue-700 bg-blue-700 text-white hover:bg-blue-800"
              }`}
            >
              Toutes
            </Link>
            <Categories categories={categories} q={q} selected={category} popular={popular} bbox={bbox} near={near} />
          </nav>
        </div>
        <nav aria-label="Trier les drops" className="flex flex-wrap gap-2">
          <Link href={filterHref("recent")} aria-current={!popular ? "page" : undefined} className="inline-flex min-h-10 items-center rounded-full border border-border px-4 text-sm font-semibold hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
            {near ? "Les plus proches" : "Récents"}
          </Link>
          <Link href={filterHref("popular")} aria-current={popular ? "page" : undefined} className="inline-flex min-h-10 items-center rounded-full border border-border px-4 text-sm font-semibold hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
            Populaires
          </Link>
        </nav>
        {(bbox || near) && (
          <Link href={filterHref(popular ? "popular" : "recent", false)} className="inline-flex min-h-10 items-center rounded-sm text-sm underline focus-visible:outline-2 focus-visible:outline-offset-2">
            {bbox ? "Retirer le filtre de zone" : "Retirer le filtre de proximité"}
          </Link>
        )}
      </section>

      <Suspense
        key={`${q}:${category ?? ""}:${popular}:${page}:${bbox ?? near ?? ""}`}
        fallback={<DropListSkeleton />}
      >
        <DropList q={q} category={category} categories={categories} page={page} token={token} popular={popular} bbox={bbox} near={near} />
      </Suspense>
    </>
  );
}
