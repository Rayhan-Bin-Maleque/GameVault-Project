"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatusText from "@/custom_components/StatusText";
import { api, getErrorMessage } from "@/lib/api";
import { formatDate, formatPrice, shortId } from "@/lib/format";
import type { Order } from "@/lib/types";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>();
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await api.get("/orders");
        setOrders(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadOrders();
  }, []);

  return (
    <>
      <PageHeader
        title="Order history"
        subtitle="Track your purchases and order status."
      />
      <Messages errorMsg={errorMsg} />

      {orders && orders.length > 0 ? (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Games</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td data-label="Order ID" className="font-semibold">{shortId(order.id)}</td>
                  <td data-label="Date">{formatDate(order.createdAt)}</td>
                  <td data-label="Games">
                    {order.items.length}{" "}
                    {order.items.length === 1 ? "game" : "games"}
                  </td>
                  <td data-label="Total">{formatPrice(order.totalAmount)}</td>
                  <td data-label="Status">
                    <StatusText status={order.status} />
                  </td>
                  <td data-label="Action">
                    <Link
                      href={`/orders/${order.id}`}
                      className="text-accent hover:underline"
                    >
                      View details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : errorMsg ? null : orders ? (
        <EmptyBox text="You have no orders yet.">
          <Link href="/games" className="btn-primary">Browse games</Link>
        </EmptyBox>
      ) : (
        <p>Loading...</p>
      )}
    </>
  );
}
