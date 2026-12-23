"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GameCover from "@/custom_components/GameCover";
import HoldButton from "@/custom_components/HoldButton";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { addToCart } from "@/lib/shop";
import type { Game } from "@/lib/types";

export default function GameDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [game, setGame] = useState<Game>();
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadGame() {
      try {
        const response = await api.get(`/games/public/findById/${id}`);
        setGame(response.data.game);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadGame();
  }, [id]);

  async function handleAdd(buyNow: boolean) {
    setSuccessMsg("");
    setErrorMsg("");
    try {
      const message = await addToCart(id);
      if (buyNow) {
        router.push("/checkout");
      } else {
        setSuccessMsg(message);
      }
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
  }

  if (!game) {
    return errorMsg ? <Messages errorMsg={errorMsg} /> : <p>Loading...</p>;
  }

  const genre =
    game.categories.length > 0 ? game.categories.join(", ") : "Not set";

  return (
    <>
      <PageHeader title={game.title} subtitle={`Store / ${game.title}`} />

      <div className="grid gap-5 xl:grid-cols-[1fr_390px]">
        <GameCover
          title={game.title}
          imageUrl={game.imageUrl}
          className="h-60 text-3xl sm:h-90 sm:text-5xl min-[125rem]:h-140"
        />

        <section className="card">
          <h2 className="text-xl font-semibold wrap-break-word">
            {game.title}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {game.publisher.publisherName}
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {game.categories.map((category) => (
              <li
                key={category}
                className="rounded-md bg-surface px-4 py-1.5 text-sm font-semibold text-cyan"
              >
                {category}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-4xl font-bold">{formatPrice(game.price)}</p>
          <HoldButton
            text="+ Add to Cart"
            label={`Add ${game.title} to cart`}
            className="btn-primary mt-5 w-full"
            lineColor="text-cyan"
            onHold={() => handleAdd(false)}
          />
          <HoldButton
            text="Buy now"
            label={`Buy ${game.title} now`}
            className="btn-secondary mt-3 w-full"
            lineColor="text-accent"
            onHold={() => handleAdd(true)}
          />
          <Messages successMsg={successMsg} errorMsg={errorMsg} />
        </section>
      </div>

      <section className="card mt-5">
        <h2 className="text-xl font-semibold">About this game</h2>
        <p className="mt-3 wrap-break-word whitespace-pre-line">
          {game.description}
        </p>
        <p className="mt-4 text-muted">
          Genre: {genre} · Publisher: {game.publisher.publisherName} · Release
          date: {formatDate(game.releaseDate)}
        </p>
      </section>
    </>
  );
}
