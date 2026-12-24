"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Conversation from "@/custom_components/Conversation";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatusText from "@/custom_components/StatusText";
import { api, getErrorMessage } from "@/lib/api";
import { formatDate, formatWord } from "@/lib/format";
import type { Ticket } from "@/lib/types";

export default function TicketPage() {
  const { id } = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<Ticket>();
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadTicket() {
      try {
        const response = await api.get(`/support/my-tickets/${id}`);
        setTicket(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadTicket();
  }, [id]);

  async function handleReopen() {
    setErrorMsg("");
    try {
      const response = await api.post(`/support/my-tickets/${id}/reopen`);
      setTicket(response.data);
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
  }

  if (!ticket) {
    return errorMsg ? <Messages errorMsg={errorMsg} /> : <p>Loading...</p>;
  }

  return (
    <>
      <PageHeader
        title={`Ticket ${ticket.ticketNumber}`}
        subtitle={`${ticket.subject} · ${formatDate(ticket.createdAt)}`}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_360px]">
        <Conversation
          ticket={ticket}
          messagesUrl={`/support/my-tickets/${id}/messages`}
        />

        <section className="card">
          <h2 className="text-xl font-semibold">Ticket details</h2>
          <p className="mt-4 text-sm text-muted">Status</p>
          <p className="mt-2 w-fit rounded-md bg-surface px-4 py-1.5 text-sm font-semibold">
            <StatusText status={ticket.status} />
          </p>
          <p className="mt-5">Category: {formatWord(ticket.category)}</p>
          <p className="mt-3">Priority: {formatWord(ticket.priority)}</p>

          {ticket.reopenRequestedAt ? (
            <p className="mt-5 text-warning">You asked to reopen this ticket.</p>
          ) : ticket.status === "RESOLVED" ? (
            <button
              type="button"
              className="btn-secondary mt-5 w-full"
              onClick={handleReopen}
            >
              Ask to reopen
            </button>
          ) : null}
          <Messages errorMsg={errorMsg} />
        </section>
      </div>
    </>
  );
}
