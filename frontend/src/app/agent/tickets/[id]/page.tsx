"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import Conversation from "@/custom_components/Conversation";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";

import { api, getErrorMessage } from "@/lib/api";
import { formatDate, formatWord } from "@/lib/format";
import type { Ticket } from "@/lib/types";

const priorities = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
];

const activeStatuses = [
  "ASSIGNED",
  "IN_PROGRESS",
  "WAITING_FOR_CUSTOMER",
  "RESOLVED",
  "CLOSED",
];

async function fetchTicket(id: string): Promise<Ticket> {
  const response = await api.get(
    `/support/agent/tickets/${id}`,
  );

  return response.data;
}

export default function AgentTicketPage() {
  const { id } = useParams<{ id: string }>();

  return <AgentTicketDetails key={id} id={id} />;
}

function AgentTicketDetails({ id }: { id: string }) {
  const [ticket, setTicket] = useState<Ticket>();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const isBusy = loading || saving;

  // Initial ticket loading

  useEffect(() => {
    let cancelled = false;

    fetchTicket(id)
      .then((result) => {
        if (!cancelled) {
          setTicket(result);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMsg(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Reload ticket data

  async function handleReload() {
    if (isBusy) return;

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const result = await fetchTicket(id);
      setTicket(result);
    } catch (error) {
      setTicket(undefined);
      setErrorMsg(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  // Update ticket status or priority

  async function handleChange(
    field: "status" | "priority",
    value: string,
  ) {
    if (!ticket || isBusy) return;

    setSuccessMsg("");
    setErrorMsg("");

    if (ticket[field] === value) return;

    if (ticket.status === "CLOSED") {
      setErrorMsg(
        "Closed tickets cannot be modified.",
      );
      return;
    }

    if (
      field === "priority" &&
      ticket.status === "RESOLVED"
    ) {
      setErrorMsg(
        "Resolved tickets cannot change priority.",
      );
      return;
    }

    if (
      field === "status" &&
      ticket.status === "RESOLVED" &&
      value !== "CLOSED"
    ) {
      setErrorMsg(
        "Resolved tickets cannot be directly reopened.",
      );
      return;
    }

    if (
      field === "status" &&
      !activeStatuses.includes(value)
    ) {
      setErrorMsg("Invalid ticket status.");
      return;
    }

    if (
      field === "priority" &&
      !priorities.includes(value)
    ) {
      setErrorMsg("Invalid ticket priority.");
      return;
    }

    setSaving(true);

    try {
      await api.patch(
        `/support/agent/tickets/${id}/${field}`,
        {
          [field]: value,
        },
      );

      setSuccessMsg(
        field === "status"
          ? "Ticket status updated successfully."
          : "Ticket priority updated successfully.",
      );

      try {
        const updatedTicket = await fetchTicket(id);
        setTicket(updatedTicket);
      } catch (error) {
        setTicket(undefined);

        setErrorMsg(
          `Changes saved, but ticket refresh failed. ${
            getErrorMessage(error)
          } Please reload.`,
        );
      }
    } catch (error) {
      setTicket(undefined);

      setErrorMsg(
        `${getErrorMessage(error)} Reload the ticket before retrying.`,
      );
    } finally {
      setSaving(false);
    }
  }

  const isFinished =
    ticket?.status === "RESOLVED" ||
    ticket?.status === "CLOSED";

  const statuses =
    ticket?.status === "CLOSED"
      ? ["CLOSED"]
      : ticket?.status === "RESOLVED"
        ? ["RESOLVED", "CLOSED"]
        : ticket?.status === "OPEN"
          ? ["OPEN", ...activeStatuses]
          : activeStatuses;

  return (
    <>
      <PageHeader
        title={
          ticket
            ? `Ticket ${ticket.ticketNumber}`
            : "Support ticket"
        }
        subtitle={
          ticket
            ? `${ticket.subject} · ${formatDate(
                ticket.createdAt,
              )}`
            : "View and manage support ticket details."
        }
      />

      <div className="mb-5 flex justify-end">
        <button
          type="button"
          className="btn-secondary"
          disabled={isBusy}
          onClick={handleReload}
        >
          {loading ? "Loading..." : "Reload"}
        </button>
      </div>

      <Messages
        successMsg={successMsg}
        errorMsg={errorMsg}
      />

      {loading ? (
        <p>Loading ticket details...</p>
      ) : ticket ? (
        <div className="grid items-start gap-5 xl:grid-cols-[1fr_360px]">
          <Conversation
            ticket={ticket}
            messagesUrl={`/support/agent/tickets/${id}/messages`}
          />

          <section className="card">
            <h2 className="mb-4 text-xl font-semibold">
              Ticket details
            </h2>

            <label htmlFor="status" className="label">
              Status
            </label>

            <select
              id="status"
              className="input"
              disabled={
                isBusy ||
                ticket.status === "CLOSED"
              }
              value={ticket.status}
              onChange={(e) =>
                handleChange(
                  "status",
                  e.target.value,
                )
              }
            >
              {statuses.map((status) => (
                <option
                  key={status}
                  value={status}
                >
                  {formatWord(status)}
                </option>
              ))}
            </select>

            <label
              htmlFor="priority"
              className="label mt-4"
            >
              Priority
            </label>

            <select
              id="priority"
              className="input"
              disabled={isBusy || isFinished}
              value={ticket.priority}
              onChange={(e) =>
                handleChange(
                  "priority",
                  e.target.value,
                )
              }
            >
              {priorities.map((priority) => (
                <option
                  key={priority}
                  value={priority}
                >
                  {formatWord(priority)}
                </option>
              ))}
            </select>

            <p className="mt-5">
              Category: {formatWord(ticket.category)}
            </p>

            <p className="mt-3 wrap-anywhere">
              Customer:{" "}
              {ticket.customer?.fullName ??
                "Unknown"}
            </p>

            {ticket.reopenRequestedAt && (
              <p className="mt-3 text-warning">
                The customer asked to reopen this ticket.
              </p>
            )}

            {!isFinished && (
              <button
                type="button"
                className="btn-secondary mt-5 w-full"
                disabled={isBusy}
                onClick={() =>
                  handleChange(
                    "status",
                    "RESOLVED",
                  )
                }
              >
                Mark as resolved
              </button>
            )}

            {saving && (
              <p className="mt-4 text-sm text-muted">
                Saving changes...
              </p>
            )}

            {ticket.status === "CLOSED" && (
              <p className="mt-4 text-sm text-muted">
                This ticket is closed and cannot be modified.
              </p>
            )}
          </section>
        </div>
      ) : null}
    </>
  );
}