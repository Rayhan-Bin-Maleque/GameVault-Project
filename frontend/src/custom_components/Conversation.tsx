"use client";

import { useRef, useState } from "react";
import FormField from "@/custom_components/FormField";
import {
  type ErrorData,
  focusFirstError,
  getServerErrors,
  getZodErrors,
} from "@/lib/formErrors";
import { messageSchema } from "@/lib/schemas";
import useLoad from "@/lib/useLoad";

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
  const { data: messages, setData: setMessages, loadError } = useLoad(fetchMessages, messagesUrl);

  const [reply, setReply] = useState("");

  const [refreshing, setRefreshing] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorData, setErrorData] = useState<ErrorData>({});

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const requestLock = useRef(false);

  const dataReady = messages !== undefined;
  const loading = refreshing || (!dataReady && !loadError && !errorMsg && !isSending);
  const isBusy = loading || isSending;

  const isFinished =
    ticket.status === "RESOLVED" ||
    ticket.status === "CLOSED";

  // Reload conversation

  async function handleReload() {
    if (isBusy || requestLock.current) {
      return;
    }

    requestLock.current = true;

    setRefreshing(true);
    setErrorMsg("");
    setSuccessMsg("");
    setErrorData({});

    try {
      const result = await fetchMessages(
        messagesUrl,
      );

      setMessages(result);
    } catch (error) {
      setMessages(undefined);
      setErrorMsg(getErrorMessage(error));
    } finally {
      setRefreshing(false);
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

    setErrorData({});
    const result = messageSchema.safeParse({ message: reply });
    if (!result.success) {
      const errors = getZodErrors(result.error);
      setErrorData(errors);
      focusFirstError(errors);
      return;
    }
    const { message } = result.data;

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
      } catch (error) {
        setMessages(undefined);

        setErrorMsg(
          `Message sent, but conversation refresh failed. ${
            getErrorMessage(error)
          } Click Refresh messages.`,
        );
      }
    } catch (error) {
      setMessages(undefined);

      setErrorMsg(
        `${getServerErrors(error, []).form ?? getErrorMessage(error)} Refresh messages and check whether your message was received before trying again.`,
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

        {messages?.map((item) => {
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

      {messages?.length === 0 &&
        !loading && (
          <p className="mt-5 text-sm text-muted">
            No additional messages yet.
          </p>
        )}

      <Messages
        successMsg={successMsg}
        errorMsg={errorMsg || (!dataReady && !loading ? loadError : "")}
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
          <fieldset disabled={isBusy || !dataReady}>
            <FormField
              id="message"
              label="Reply"
              placeholder="Type your message..."
              textareaClass="h-25"
              value={reply}
              error={errorData.message}
              onChange={setReply}
            />
          </fieldset>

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
