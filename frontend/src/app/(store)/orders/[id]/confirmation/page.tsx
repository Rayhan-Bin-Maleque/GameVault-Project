"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { formatPrice, shortId } from "@/lib/format";
import type { Order } from "@/lib/types";

export default function ConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order>();
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadOrder() {
      try {
        const response = await api.get(`/orders/${id}`);
        const result: Order = response.data;
        // Only a paid order may show "Purchase complete"
        if (result.status === "confirmed" || result.status === "completed") {
          setOrder(result);
        } else {
          router.replace(`/orders/${id}`);
        }
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadOrder();
  }, [id, router]);

  if (!order) {
    return errorMsg ? <Messages errorMsg={errorMsg} /> : <p>Loading...</p>;
  }

  return (
    <>
      <PageHeader
        title="Purchase complete"
        subtitle="Your order has been placed."
      />

      <section className="card mx-auto flex max-w-158 flex-col items-center py-10 text-center">
        <span
          aria-hidden="true"
          className="flex size-24 items-center justify-center rounded-full bg-success/25 text-5xl text-success"
        >
          ✓
        </span>
        <h2 className="mt-5 text-3xl font-bold">Thank you for your purchase!</h2>
        <p className="mt-3 text-lg text-muted">
          Order {shortId(order.id)} · {formatPrice(order.totalAmount)}
        </p>
        <p className="mt-2 text-muted">
          Your games are now available in your library.
        </p>
        <Link href="/library" className="btn-primary mt-7 w-full max-w-78">
          Go to My Library
        </Link>
        <Link href="/orders" className="btn-secondary mt-3 w-full max-w-78">
          View order history
        </Link>
      </section>
    </>
  );
}
