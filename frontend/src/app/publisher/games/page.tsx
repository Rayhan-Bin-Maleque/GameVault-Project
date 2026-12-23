"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import GameCover from "@/custom_components/GameCover";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatusText from "@/custom_components/StatusText";
import { api, getErrorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { PublisherGame } from "@/lib/types";

export default function MyGamesPage() {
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

  return (
    <>
      <PageHeader
        title="My games"
        subtitle="Manage and update your published and hidden listings."
      >
        <Link href="/publisher/games/new" className="btn-primary px-12">
          Publish game
        </Link>
      </PageHeader>
      <Messages errorMsg={errorMsg} />

      {games && games.length > 0 ? (
        <div className="card table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Game</th>
                <th>Genre</th>
                <th>Price</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {games.map((game) => (
                <tr key={game.id}>
                  <td data-label="Game" className="font-semibold wrap-anywhere">
                    <div className="flex items-center gap-4">
                      <GameCover
                        title={game.title}
                        imageUrl={game.imageUrl}
                        className="h-14 w-26 shrink-0 text-[9px]"
                      />
                      <span className="sm:min-w-36">{game.title}</span>
                    </div>
                  </td>
                  <td data-label="Genre">
                    {game.categories.length > 0
                      ? game.categories.join(", ")
                      : "Not set"}
                  </td>
                  <td data-label="Price">{formatPrice(game.price)}</td>
                  <td data-label="Status">
                    <StatusText status={game.isActive ? "Published" : "Hidden"} />
                  </td>
                  <td data-label="Action">
                    <Link
                      href={`/publisher/games/${game.id}`}
                      className="text-accent hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : errorMsg ? null : games ? (
        <EmptyBox text="You have no games yet." />
      ) : (
        <p>Loading...</p>
      )}
    </>
  );
}
