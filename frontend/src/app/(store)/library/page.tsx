"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import PopCard from "@/custom_components/PopCard";
import { api, getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";

type LibraryItem = {
  gameId: string;
  acquiredAt: string;
  game: { title: string; imageUrl: string | null };
};

export default function LibraryPage() {
  const [items, setItems] = useState<LibraryItem[]>();
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadLibrary() {
      try {
        const response = await api.get("/orders/library");
        setItems(response.data.games);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadLibrary();
  }, []);

  return (
    <>
      <PageHeader
        title="My library"
        subtitle="All your purchased games in one place."
      />
      <Messages errorMsg={errorMsg} />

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
      ) : errorMsg ? null : items ? (
        <EmptyBox text="You do not own any games yet.">
          <Link href="/games" className="btn-primary">Browse games</Link>
        </EmptyBox>
      ) : (
        <p>Loading...</p>
      )}
    </>
  );
}
