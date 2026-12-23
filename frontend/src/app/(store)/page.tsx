"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import GameCard from "@/custom_components/GameCard";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { getErrorMessage } from "@/lib/api";
import { bannerImage, formatPrice } from "@/lib/format";
import { addToCart, getGames } from "@/lib/shop";
import type { Game } from "@/lib/types";

export default function HomePage() {
  const [games, setGames] = useState<Game[]>();
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadGames() {
      try {
        setGames(await getGames());
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadGames();
  }, []);

  async function handleAdd(gameId: string) {
    setSuccessMsg("");
    setErrorMsg("");
    try {
      setSuccessMsg(await addToCart(gameId));
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
  }

  // The backend sends the newest game first
  const featured = games?.[0];

  return (
    <>
      <PageHeader title="Discover" subtitle="Your next adventure begins here." />
      <Messages successMsg={successMsg} errorMsg={errorMsg} />

      {featured ? (
        <section
          className="flex min-h-80 min-[125rem]:min-h-120 flex-col items-start justify-center rounded-xl bg-[#1b5553] bg-cover bg-center p-7 text-white"
          style={{
            backgroundImage: featured.imageUrl
              ? bannerImage(featured.imageUrl)
              : undefined,
          }}
        >
          <p className="text-[13px] font-semibold text-[#66fcf1]">FEATURED GAME</p>
          <h2 className="mt-2 max-w-full font-logo text-3xl font-bold wrap-break-word sm:text-5xl">
            {featured.title}
          </h2>
          <p className="mt-2 line-clamp-2 max-w-2xl">
            {featured.description}
          </p>
          <Link href={`/games/${featured.id}`} className="btn-primary mt-5">
            Get Game · {formatPrice(featured.price)}
          </Link>
        </section>
      ) : games ? (
        <EmptyBox text="No games in the store yet." />
      ) : (
        <p>Loading...</p>
      )}

      {games && games.length > 0 ? (
        <>
          <h2 className="mt-6 mb-4 text-[22px] font-semibold">Newest Games</h2>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {games.slice(0, 6).map((game) => (
              <GameCard key={game.id} game={game} onAdd={handleAdd} />
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}
