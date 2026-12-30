"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Conversation from "@/custom_components/Conversation";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatusText from "@/custom_components/StatusText";

import { api, getErrorMessage } from "@/lib/api";
import { formatDate, formatWord } from "@/lib/format";
import type { Ticket } from "@/lib/types";

async function fetchTicket(id: string): Promise<Ticket> {
  const response = await api.get(
    `/support/my-tickets/${id}`,
  );

  return response.data;
}

export default function TicketPage() {
  const { id } = useParams<{ id: string }>();

  return <TicketDetails key={id} id={id} />;
}

function TicketDetails({ id }: { id: string }) {
  const [ticket, setTicket] = useState<Ticket>();

  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const requestLock = useRef(false);

  const isBusy = loading || requesting;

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

  // Reload ticket details

  async function handleReload() {
    if (isBusy || requestLock.current) return;

    requestLock.current = true;

    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const result = await fetchTicket(id);
      setTicket(result);
    } catch (error) {
      setTicket(undefined);
      setErrorMsg(getErrorMessage(error));
    } finally {
      setLoading(false);
      requestLock.current = false;
    }
  }

  // Submit reopening request

  async function handleReopen() {
    if (
      !ticket ||
      isBusy ||
      requestLock.current
    ) {
      return;
    }

    setSuccessMsg("");
    setErrorMsg("");

    if (ticket.status !== "RESOLVED") {
      setErrorMsg(
        "Only resolved tickets can be submitted for reopening.",
      );
      return;
    }

    if (ticket.reopenRequestedAt) {
      setErrorMsg(
        "A reopening request has already been submitted.",
      );
      return;
    }

    requestLock.current = true;
    setRequesting(true);

    try {
      await api.post(
        `/support/my-tickets/${id}/reopen`,
      );

      setSuccessMsg(
        "Reopening request submitted successfully.",
      );

      try {
        const updatedTicket = await fetchTicket(id);
        setTicket(updatedTicket);
      } catch (error) {
        setTicket(undefined);

        setErrorMsg(
          `Request submitted, but ticket refresh failed. ${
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
      setRequesting(false);
      requestLock.current = false;
    }
  }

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
            : "View your support ticket."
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
            messagesUrl={`/support/my-tickets/${id}/messages`}
          />

          <section className="card">
            <h2 className="text-xl font-semibold">
              Ticket details
            </h2>

            <p className="mt-4 text-sm text-muted">
              Status
            </p>

            <div className="mt-2 w-fit rounded-md bg-surface px-4 py-1.5 text-sm font-semibold">
              <StatusText status={ticket.status} />
            </div>

            <p className="mt-5">
              Category: {formatWord(ticket.category)}
            </p>

            <p className="mt-3">
              Priority: {formatWord(ticket.priority)}
            </p>

            {ticket.reopenRequestedAt && (
              <div className="mt-5 rounded-md bg-surface p-4">
                <p className="font-semibold text-warning">
                  Reopening request submitted
                </p>

                <p className="mt-2 text-sm text-muted">
                  Requested on:{" "}
                  {formatDate(ticket.reopenRequestedAt)}
                </p>

                <p className="mt-2 text-sm text-muted">
                  Submitting a request does not
                  automatically reopen the ticket.
                </p>
              </div>
            )}

            {ticket.status === "RESOLVED" &&
              !ticket.reopenRequestedAt && (
                <>
                  <p className="mt-5 text-sm text-muted">
                    If your issue remains unresolved,
                    you can submit a reopening request.
                  </p>

                  <button
                    type="button"
                    className="btn-secondary mt-4 w-full"
                    disabled={isBusy}
                    onClick={handleReopen}
                  >
                    {requesting
                      ? "Submitting request..."
                      : "Ask to reopen"}
                  </button>
                </>
              )}

            {ticket.status === "CLOSED" && (
              <p className="mt-5 text-sm text-muted">
                This ticket is closed and cannot be
                submitted for reopening.
              </p>
            )}
          </section>
        </div>
      ) : null}
    </>
  );
}