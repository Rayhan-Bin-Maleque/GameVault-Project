"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatusText from "@/custom_components/StatusText";
import { api, getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Ticket } from "@/lib/types";

export default function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>();
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadTickets() {
      try {
        const response = await api.get("/support/my-tickets");
        setTickets(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadTickets();
  }, []);

  return (
    <>
      <PageHeader
        title="Support center"
        subtitle="Get help with your account, orders or games."
      >
        <Link href="/support/new" className="btn-primary px-14">
          New ticket
        </Link>
      </PageHeader>
      <Messages errorMsg={errorMsg} />

      {tickets && tickets.length > 0 ? (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Subject</th>
                <th>Updated</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td data-label="Ticket" className="font-semibold whitespace-nowrap">
                    {ticket.ticketNumber}
                  </td>
                  <td data-label="Subject" className="wrap-anywhere">{ticket.subject}</td>
                  <td data-label="Updated">{formatDate(ticket.updatedAt)}</td>
                  <td data-label="Status">
                    <StatusText status={ticket.status} />
                  </td>
                  <td data-label="Action">
                    <Link
                      href={`/support/${ticket.id}`}
                      className="text-accent hover:underline"
                    >
                      View ticket
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : errorMsg ? null : tickets ? (
        <EmptyBox text="You have no tickets yet." />
      ) : (
        <p>Loading...</p>
      )}

      <section className="card mt-10">
        <h2 className="text-xl font-semibold">Need help?</h2>
        <p className="mt-3 text-muted">
          Create a ticket and our support team will get back to you.
        </p>
      </section>
    </>
  );
}
