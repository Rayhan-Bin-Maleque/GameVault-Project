"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Messages from "@/custom_components/Messages";

import { api, getErrorMessage } from "@/lib/api";
import { formatTime } from "@/lib/format";

import type {
  Ticket,
  TicketMessage,
} from "@/lib/types";

type ConversationProps = {
  ticket: Ticket;
  messagesUrl: string;
};

async function fetchMessages(
  messagesUrl: string,
): Promise<TicketMessage[]> {
  const response = await api.get<TicketMessage[]>(
    messagesUrl,
  );

  return response.data;
}

export default function Conversation({
  ticket,
  messagesUrl,
}: ConversationProps) {
  return (
    <ConversationContent
      key={messagesUrl}
      ticket={ticket}
      messagesUrl={messagesUrl}
    />
  );
}

function ConversationContent({
  ticket,
  messagesUrl,
}: ConversationProps) {
  const [messages, setMessages] =
    useState<TicketMessage[]>([]);

  const [reply, setReply] = useState("");

  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [dataReady, setDataReady] = useState(false);

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const requestLock = useRef(false);

  const isBusy = loading || isSending;

  const isFinished =
    ticket.status === "RESOLVED" ||
    ticket.status === "CLOSED";

  // Load conversation history

  useEffect(() => {
    let cancelled = false;

    fetchMessages(messagesUrl)
      .then((result) => {
        if (cancelled) return;

        setMessages(result);
        setDataReady(true);
      })
      .catch((error) => {
        if (cancelled) return;

        setMessages([]);
        setDataReady(false);
        setErrorMsg(getErrorMessage(error));
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [messagesUrl]);

  // Reload conversation

  async function handleReload() {
    if (isBusy || requestLock.current) {
      return;
    }

    requestLock.current = true;

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const result = await fetchMessages(
        messagesUrl,
      );

      setMessages(result);
      setDataReady(true);
    } catch (error) {
      setMessages([]);
      setDataReady(false);
      setErrorMsg(getErrorMessage(error));
    } finally {
      setLoading(false);
      requestLock.current = false;
    }
  }

  // Send customer message or agent reply

  async function sendReply() {
    if (
      isBusy ||
      !dataReady ||
      requestLock.current
    ) {
      return;
    }

    setSuccessMsg("");
    setErrorMsg("");

    if (isFinished) {
      setErrorMsg(
        "Resolved or closed tickets cannot receive new messages.",
      );
      return;
    }

    const message = reply.trim();

    if (!message) {
      setErrorMsg(
        "Please write a message first.",
      );
      return;
    }

    requestLock.current = true;
    setIsSending(true);

    try {
      await api.post(messagesUrl, {
        message,
      });

      setReply("");
      setSuccessMsg("Message sent successfully.");

      try {
        const updatedMessages =
          await fetchMessages(messagesUrl);

        setMessages(updatedMessages);
        setDataReady(true);
      } catch (error) {
        setMessages([]);
        setDataReady(false);

        setErrorMsg(
          `Message sent, but conversation refresh failed. ${
            getErrorMessage(error)
          } Click Refresh messages.`,
        );
      }
    } catch (error) {
      setDataReady(false);

      setErrorMsg(
        `${getErrorMessage(error)} Refresh messages and check whether your message was received before trying again.`,
      );
    } finally {
      setIsSending(false);
      requestLock.current = false;
    }
  }

  return (
    <section className="card">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">
          Conversation
        </h2>

        <button
          type="button"
          className="btn-secondary"
          disabled={isBusy}
          onClick={handleReload}
        >
          {loading
            ? "Loading..."
            : "Refresh messages"}
        </button>
      </div>

      <ul className="space-y-5">
        {/* Original customer message */}

        <li className="mr-auto w-fit max-w-[83%] min-w-1/2 rounded-lg bg-surface p-5">
          <p className="text-sm font-semibold text-cyan">
            Customer ·{" "}
            {formatTime(ticket.createdAt)}
          </p>

          <p className="mt-2 wrap-break-word whitespace-pre-line">
            {ticket.description}
          </p>
        </li>

        {/* Conversation history */}

        {dataReady &&
          messages.map((item) => {
            const isSupport =
              item.sender?.role === "SUPPORT";

            const senderName = isSupport
              ? "Support"
              : item.sender?.role === "CUSTOMER"
                ? "Customer"
                : "Unknown sender";

            return (
              <li
                key={item.id}
                className={`w-fit max-w-[83%] min-w-1/2 rounded-lg p-5 ${
                  isSupport
                    ? "ml-auto bg-bubble"
                    : "mr-auto bg-surface"
                }`}
              >
                <p
                  className={`text-sm font-semibold ${
                    isSupport
                      ? "text-accent"
                      : "text-cyan"
                  }`}
                >
                  {senderName} ·{" "}
                  {formatTime(item.createdAt)}
                </p>

                <p className="mt-2 wrap-break-word whitespace-pre-line">
                  {item.message}
                </p>
              </li>
            );
          })}
      </ul>

      {loading && (
        <p className="mt-5 text-sm text-muted">
          Loading conversation...
        </p>
      )}

      {dataReady &&
        messages.length === 0 &&
        !loading && (
          <p className="mt-5 text-sm text-muted">
            No additional messages yet.
          </p>
        )}

      <Messages
        successMsg={successMsg}
        errorMsg={errorMsg}
      />

      {/* Message input */}

      {isFinished ? (
        <p className="mt-6 text-muted">
          This ticket is{" "}
          {ticket.status.toLowerCase()},
          so it cannot receive new messages.
        </p>
      ) : (
        <form
          className="mt-8"
          onSubmit={(e) => {
            e.preventDefault();
            sendReply();
          }}
        >
          <label
            htmlFor="reply"
            className="label"
          >
            Reply
          </label>

          <textarea
            id="reply"
            placeholder="Type your message..."
            className="input h-25 py-3"
            value={reply}
            disabled={isBusy || !dataReady}
            onChange={(e) =>
              setReply(e.target.value)
            }
          />

          <button
            type="submit"
            className="btn-primary mt-5 ml-auto flex"
            disabled={
              isBusy ||
              !dataReady ||
              !reply.trim()
            }
          >
            {isSending
              ? "Sending..."
              : "Send reply"}
          </button>
        </form>
      )}
    </section>
  );
}