"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import GameCover from "@/custom_components/GameCover";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatCard from "@/custom_components/StatCard";
import StatusText from "@/custom_components/StatusText";
import { api, getErrorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { PublisherGame } from "@/lib/types";

export default function PublisherDashboardPage() {
  const [games, setGames] = useState<PublisherGame[]>();
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadGames() {
      try {
        const response = await api.get("/games/findAllGames");
        setGames(response.data.games);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadGames();
  }, []);

  if (!games) {
    return errorMsg ? <Messages errorMsg={errorMsg} /> : <p>Loading...</p>;
  }

  const published = games.filter((game) => game.isActive).length;

  return (
    <>
      <PageHeader
        title="Publisher dashboard"
        subtitle="Manage your game listings."
      >
        <Link href="/publisher/games/new" className="btn-primary px-12">
          Publish game
        </Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="My games" value={games.length} note="All listings" />
        <StatCard label="Published" value={published} note="Shown in the store" />
        <StatCard
          label="Hidden"
          value={games.length - published}
          note="Not in the store"
        />
      </div>

      <section className="card mt-6">
        <h2 className="mb-4 text-xl font-semibold">Newest listings</h2>
        {games.length > 0 ? (
          <ul>
            {games.slice(0, 5).map((game) => (
              <li
                key={game.id}
                className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-line py-4"
              >
                <GameCover
                  title={game.title}
                  imageUrl={game.imageUrl}
                  className="h-14 w-26 shrink-0 text-[9px]"
                />
                <Link
                  href={`/publisher/games/${game.id}`}
                  className="py-2 font-semibold wrap-anywhere hover:text-accent"
                >
                  {game.title}
                </Link>
                <span className="ml-auto flex gap-6">
                  {formatPrice(game.price)}
                  <StatusText status={game.isActive ? "Published" : "Hidden"} />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">You have no games yet.</p>
        )}
      </section>
    </>
  );
}
