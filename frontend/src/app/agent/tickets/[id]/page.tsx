"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Conversation from "@/custom_components/Conversation";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { formatDate, formatWord } from "@/lib/format";
import type { Ticket } from "@/lib/types";

const priorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export default function AgentTicketPage() {
  const { id } = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<Ticket>();
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadTicket() {
      try {
        const response = await api.get(`/support/agent/tickets/${id}`);
        setTicket(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadTicket();
  }, [id]);

  async function handleChange(
    oldTicket: Ticket,
    field: "status" | "priority",
    value: string,
  ) {
    setErrorMsg("");
    try {
      await api.patch(`/support/agent/tickets/${id}/${field}`, {
        [field]: value,
      });
      setTicket({ ...oldTicket, [field]: value });
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
  }

  if (!ticket) {
    return errorMsg ? <Messages errorMsg={errorMsg} /> : <p>Loading...</p>;
  }

  // The backend only lets a resolved ticket become closed
  const isFinished = ticket.status === "RESOLVED" || ticket.status === "CLOSED";
  const statuses = isFinished
    ? ["RESOLVED", "CLOSED"]
    : ["ASSIGNED", "IN_PROGRESS", "WAITING_FOR_CUSTOMER", "RESOLVED", "CLOSED"];

  return (
    <>
      <PageHeader
        title={`Ticket ${ticket.ticketNumber}`}
        subtitle={`${ticket.subject} · ${formatDate(ticket.createdAt)}`}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_360px]">
        <Conversation
          ticket={ticket}
          messagesUrl={`/support/agent/tickets/${id}/messages`}
        />

        <section className="card">
          <h2 className="mb-4 text-xl font-semibold">Ticket details</h2>

          <label htmlFor="status" className="label">
            Status
          </label>
          <select
            id="status"
            className="input"
            disabled={ticket.status === "CLOSED"}
            value={ticket.status}
            onChange={(e) => handleChange(ticket, "status", e.target.value)}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {formatWord(status)}
              </option>
            ))}
          </select>

          <label htmlFor="priority" className="label mt-4">
            Priority
          </label>
          <select
            id="priority"
            className="input"
            disabled={isFinished}
            value={ticket.priority}
            onChange={(e) => handleChange(ticket, "priority", e.target.value)}
          >
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {formatWord(priority)}
              </option>
            ))}
          </select>

          <p className="mt-5">Category: {formatWord(ticket.category)}</p>
          <p className="mt-3 wrap-anywhere">
            Customer: {ticket.customer?.fullName}
          </p>
          {ticket.reopenRequestedAt ? (
            <p className="mt-3 text-warning">
              The customer asked to reopen this ticket.
            </p>
          ) : null}

          {isFinished ? null : (
            <button
              type="button"
              className="btn-secondary mt-5 w-full"
              onClick={() => handleChange(ticket, "status", "RESOLVED")}
            >
              Mark as resolved
            </button>
          )}
          <Messages errorMsg={errorMsg} />
        </section>
      </div>
    </>
  );
}
