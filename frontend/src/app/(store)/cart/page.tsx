"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import GameCover from "@/custom_components/GameCover";
import HoldButton from "@/custom_components/HoldButton";
import LoadState from "@/custom_components/LoadState";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { getGames } from "@/lib/shop";
import type { CartItem, Game } from "@/lib/types";
import useLoad from "@/lib/useLoad";

type CartData = {
  items: CartItem[];
  games: Game[];
};

// Cart items only have a game ID, so names and prices come from the game list
async function loadCart(): Promise<CartData> {
  const response = await api.get("/cart");
  return { items: response.data.items, games: await getGames() };
}

export default function CartPage() {
  const router = useRouter();
  const { data: cart, setData: setCart, loadError, retry } = useLoad(loadCart);
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function handleRemove(itemId: string) {
    setErrorMsg("");
    try {
      await api.delete(`/cart/items/${itemId}`);
      setCart(
        (old) =>
          old && {
            ...old,
            items: old.items.filter((item) => item.id !== itemId),
          },
      );
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
  }

  const rows = (cart?.items ?? []).map((item) => ({
    ...item,
    game: cart?.games.find((game) => game.id === item.gameId),
  }));
  const total = rows.reduce(
    (sum, row) => sum + Number(row.game?.price ?? 0) * row.quantity,
    0,
  );
  const canCheckout = rows.every((row) => row.game);

  return (
    <>
      <PageHeader
        title="My cart"
        subtitle="Review your selected games before checkout."
      />
      <Messages errorMsg={errorMsg} />

      {rows.length > 0 ? (
        <div className="grid items-start gap-5 xl:grid-cols-[1fr_394px]">
          <section className="card">
            <h2 className="mb-4 text-xl font-semibold">
              {rows.length} {rows.length === 1 ? "game" : "games"} in your cart
            </h2>
            <ul>
              {rows.map((row) => (
                <li
                  key={row.id}
                  className="flex gap-5 border-b border-line py-4 first:pt-0"
                >
                  <GameCover
                    title={row.game?.title ?? "Unavailable"}
                    imageUrl={row.game?.imageUrl ?? null}
                    className="h-28 w-32 shrink-0 text-sm sm:w-40"
                  />
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold wrap-break-word">
                      {row.game?.title ?? "This game is no longer available"}
                    </h3>
                    <p className="mt-1 font-bold">
                      {row.game ? formatPrice(row.game.price) : ""}
                      {row.quantity > 1 ? ` × ${row.quantity}` : ""}
                    </p>
                    <button
                      type="button"
                      className="mt-3 cursor-pointer text-sm text-danger hover:underline"
                      aria-label={`Remove ${row.game?.title ?? "unavailable game"}`}
                      onClick={() => handleRemove(row.id)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <h2 className="text-xl font-semibold">Order summary</h2>
            <p className="mt-4 flex justify-between border-b border-line pb-5 text-muted">
              Subtotal
              <span className="font-semibold text-foreground">
                {formatPrice(total)}
              </span>
            </p>
            <p className="mt-4 flex items-center justify-between text-lg font-semibold">
              Total
              <span className="text-2xl font-bold">{formatPrice(total)}</span>
            </p>
            {canCheckout ? (
              <HoldButton
                text="Proceed to checkout"
                label="Proceed to checkout"
                className="btn-primary mt-6 w-full"
                lineColor="text-cyan"
                onHold={() => router.push("/checkout")}
              />
            ) : (
              <p className="mt-6 text-sm text-danger">
                Remove the unavailable game to continue.
              </p>
            )}
            <Link href="/games" className="btn-secondary mt-3 w-full">
              Continue shopping
            </Link>
          </section>
        </div>
      ) : cart ? (
        <EmptyBox text="Your cart is empty.">
          <Link href="/games" className="btn-primary">
            Browse games
          </Link>
        </EmptyBox>
      ) : (
        <LoadState loadError={loadError} retry={retry} />
      )}
    </>
  );
}
