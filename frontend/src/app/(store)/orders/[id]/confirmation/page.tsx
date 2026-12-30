"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import LoadState from "@/custom_components/LoadState";
import PageHeader from "@/custom_components/PageHeader";
import { api } from "@/lib/api";
import { formatPrice, shortId } from "@/lib/format";
import type { Order } from "@/lib/types";
import useLoad from "@/lib/useLoad";

async function loadOrder(id: string): Promise<Order> {
  const response = await api.get(`/orders/${id}`);
  return response.data;
}

export default function ConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: order, loadError, retry } = useLoad(loadOrder, id);
  const isPaid = order?.status === "confirmed" || order?.status === "completed";

  // Only a paid order may show "Purchase complete"
  useEffect(() => {
    if (order && !isPaid) {
      router.replace(`/orders/${id}`);
    }
  }, [order, isPaid, id, router]);

  if (!order || !isPaid) {
    return <LoadState loadError={loadError} retry={retry} />;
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
