import Link from "next/link";
import { Suspense } from "react";
import { UserProfile } from "@/components/users/user-profile";

export const metadata = { title: "Profil utilisateur" };

export default function UserPage({ params, searchParams }: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <Link href="/drops" className="mb-6 inline-block rounded-sm underline focus-visible:outline-2 focus-visible:outline-offset-4">
        Retour aux drops
      </Link>

      <Suspense fallback={<p role="status">Chargement du profil…</p>}>
        <UserProfile params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}