"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import GameCover from "@/custom_components/GameCover";
import HoldButton from "@/custom_components/HoldButton";
import LoadState from "@/custom_components/LoadState";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { getGames, payOrder } from "@/lib/shop";
import type { Game, User } from "@/lib/types";
import useLoad from "@/lib/useLoad";

type CheckoutPreview = {
  items: { cartItemId: string; gameName: string; subtotal: string }[];
  totalAmount: string;
};

type CheckoutData = {
  user: User;
  preview: CheckoutPreview;
  games: Game[];
};

async function loadCheckout(): Promise<CheckoutData> {
  const profile = await api.get("/users/profile");
  const response = await api.get("/orders/checkout-preview");
  return {
    user: profile.data,
    preview: response.data,
    // The preview has no pictures, so they come from the game list. Titles are unique.
    games: await getGames(),
  };
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data, loadError, retry } = useLoad(loadCheckout);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function handlePurchase() {
    setErrorMsg("");
    setIsSending(true);

    let orderId = "";
    try {
      const response = await api.post("/orders/checkout");
      orderId = response.data.order.id;
      await payOrder(orderId);
      router.push(`/orders/${orderId}/confirmation`);
    } catch (error) {
      if (orderId) {
        // The order exists but is not paid. Its page has a Pay now button.
        router.push(`/orders/${orderId}`);
      } else {
        setErrorMsg(getErrorMessage(error));
        setIsSending(false);
      }
    }
  }

  return (
    <>
      <PageHeader
        title="Checkout"
        subtitle="Review your details and confirm your purchase."
      />
      <Messages errorMsg={errorMsg} />

      {data ? (
        <div className="grid items-start gap-5 xl:grid-cols-[1fr_394px]">
          <section className="card">
            <h2 className="mb-5 text-xl font-semibold">Billing details</h2>
            <dl className="space-y-5">
              <div>
                <dt className="label">Full name</dt>
                <dd className="text-muted">{data.user.fullName}</dd>
              </div>
              <div>
                <dt className="label">Email address</dt>
                <dd className="text-muted">{data.user.email}</dd>
              </div>
              <div>
                <dt className="label">Payment method</dt>
                <dd className="text-muted">
                  Simulated payment (no real money is taken)
                </dd>
              </div>
            </dl>
          </section>

          <section className="card">
            <h2 className="text-xl font-semibold">Order summary</h2>
            <ul className="mt-4 space-y-4 border-b border-line pb-5">
              {data.preview.items.map((item) => (
                <li
                  key={item.cartItemId}
                  className="flex items-center gap-4 text-muted"
                >
                  <GameCover
                    title={item.gameName}
                    imageUrl={
                      data.games.find((game) => game.title === item.gameName)
                        ?.imageUrl ?? null
                    }
                    className="h-14 w-26 shrink-0 text-[9px]"
                  />
                  <span className="min-w-0 flex-1 wrap-break-word">
                    {item.gameName}
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatPrice(item.subtotal)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-center justify-between text-lg font-semibold">
              Total
              <span className="text-2xl font-bold">
                {formatPrice(data.preview.totalAmount)}
              </span>
            </p>
            <HoldButton
              text={isSending ? "Please wait..." : "Confirm purchase"}
              label="Confirm purchase"
              disabled={isSending}
              className="btn-primary mt-6 w-full"
              lineColor="text-cyan"
              onHold={handlePurchase}
            />
          </section>
        </div>
      ) : (
        <>
          <LoadState loadError={loadError} retry={retry} />
          {loadError ? (
            <Link href="/cart" className="btn-secondary mt-3">
              Back to cart
            </Link>
          ) : null}
        </>
      )}
    </>
  );
}
