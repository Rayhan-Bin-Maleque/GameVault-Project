"use client";

import Link from "next/link";
import EmptyBox from "@/custom_components/EmptyBox";
import LoadState from "@/custom_components/LoadState";
import PageHeader from "@/custom_components/PageHeader";
import PopCard from "@/custom_components/PopCard";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import useLoad from "@/lib/useLoad";

type LibraryItem = {
  gameId: string;
  acquiredAt: string;
  game: { title: string; imageUrl: string | null };
};

async function loadLibrary(): Promise<LibraryItem[]> {
  const response = await api.get("/orders/library");
  return response.data.games;
}

export default function LibraryPage() {
  const { data: items, loadError, retry } = useLoad(loadLibrary);

  return (
    <>
      <PageHeader
        title="My library"
        subtitle="All your purchased games in one place."
      />

      {items && items.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 min-[125rem]:grid-cols-4">
          {items.map((item) => (
            <PopCard
              key={item.gameId}
              href={`/games/${item.gameId}`}
              title={item.game.title}
              imageUrl={item.game.imageUrl}
              tag="Owned"
            >
              <p className="mt-1 text-sm text-muted">
                Bought {formatDate(item.acquiredAt)}
              </p>
              <Link
                href={`/games/${item.gameId}`}
                className="btn-secondary mt-auto h-10 w-full"
              >
                View game
              </Link>
            </PopCard>
          ))}
        </div>
      ) : items ? (
        <EmptyBox text="You do not own any games yet.">
          <Link href="/games" className="btn-primary">Browse games</Link>
        </EmptyBox>
      ) : (
        <LoadState loadError={loadError} retry={retry} />
      )}
    </>
  );
}
