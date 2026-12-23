"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GameCover from "@/custom_components/GameCover";
import HoldButton from "@/custom_components/HoldButton";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatusText from "@/custom_components/StatusText";
import { api, getErrorMessage } from "@/lib/api";
import { formatDate, formatPrice, shortId } from "@/lib/format";
import { getGames, payOrder } from "@/lib/shop";
import type { Game, Order } from "@/lib/types";

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order>();
  const [games, setGames] = useState<Game[]>([]);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadOrder() {
      try {
        // Order items only have a game ID, so the names come from the game list
        const response = await api.get(`/orders/${id}`);
        setGames(await getGames());
        setOrder(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadOrder();
  }, [id]);

  async function handlePay() {
    setErrorMsg("");
    setIsSending(true);
    try {
      await payOrder(id);
      router.push(`/orders/${id}/confirmation`);
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
      setIsSending(false);
    }
  }

  async function handleCancel() {
    setErrorMsg("");
    setIsSending(true);
    try {
      const response = await api.patch(`/orders/${id}/cancel`);
      setOrder(response.data.order);
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
    setIsSending(false);
  }

  if (!order) {
    return errorMsg ? <Messages errorMsg={errorMsg} /> : <p>Loading...</p>;
  }

  const rows = order.items.map((item) => ({
    ...item,
    game: games.find((game) => game.id === item.gameId),
  }));

  return (
    <>
      <PageHeader
        title={`Order ${shortId(order.id)}`}
        subtitle="Order history / Order details"
      />
      <Messages errorMsg={errorMsg} />

      <section className="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Order summary</h2>
          <p className="mt-2 text-muted">Placed {formatDate(order.createdAt)}</p>
          <p className="mt-3 w-fit rounded-md bg-surface px-5 py-1.5 text-sm font-semibold">
            <StatusText status={order.status} />
          </p>
        </div>
        <p className="text-3xl font-bold">{formatPrice(order.totalAmount)}</p>
      </section>

      <div className="card mt-6 overflow-x-auto p-0">
        <table className="table">
          <thead>
            <tr>
              <th>Game</th>
              <th>Quantity</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id}>
                <td data-label="Game" className="font-semibold">
                  <div className="flex items-center gap-4">
                    <GameCover
                      title={item.game?.title ?? "Unavailable"}
                      imageUrl={item.game?.imageUrl ?? null}
                      className="h-14 w-26 shrink-0 text-[9px]"
                    />
                    {item.game?.title ?? "Game no longer in the store"}
                  </div>
                </td>
                <td data-label="Quantity">{item.quantity}</td>
                <td data-label="Price" className="text-accent">{formatPrice(item.unitPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        {order.status === "pending" ? (
          <>
            <HoldButton
              text="Pay now"
              label="Pay now"
              disabled={isSending}
              className="btn-primary"
              lineColor="text-cyan"
              onHold={handlePay}
            />
            <button
              type="button"
              disabled={isSending}
              className="btn-secondary text-danger"
              onClick={handleCancel}
            >
              Cancel order
            </button>
          </>
        ) : null}
        <Link href="/orders" className="btn-secondary">
          Back to orders
        </Link>
      </div>
    </>
  );
}
