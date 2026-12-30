"use client";

import { useState } from "react";
import FormField from "@/custom_components/FormField";
import LoadState from "@/custom_components/LoadState";
import Messages from "@/custom_components/Messages";
import { api } from "@/lib/api";
import {
  type ErrorData,
  focusFirstError,
  getServerErrors,
  getZodErrors,
} from "@/lib/formErrors";
import { formatTime } from "@/lib/format";
import { messageSchema } from "@/lib/schemas";
import type { Ticket, TicketMessage } from "@/lib/types";
import useLoad from "@/lib/useLoad";

type ConversationProps = {
  ticket: Ticket;
  // The customer and the agent use different endpoints for the same messages
  messagesUrl: string;
};

async function loadMessages(url: string): Promise<TicketMessage[]> {
  const response = await api.get(url);
  return response.data;
}

export default function Conversation({
  ticket,
  messagesUrl,
}: ConversationProps) {
  const {
    data: messages,
    setData: setMessages,
    loadError,
    retry,
  } = useLoad(loadMessages, messagesUrl);
  const [reply, setReply] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorData, setErrorData] = useState<ErrorData>({});

  function showErrors(errors: ErrorData) {
    setErrorData(errors);
    focusFirstError(errors);
  }

  function handleSubmit() {
    const result = messageSchema.safeParse({ message: reply });
    if (result.success) {
      setErrorData({});
      sendReply(result.data.message);
    } else {
      showErrors(getZodErrors(result.error));
    }
  }

  async function sendReply(message: string) {
    setIsSending(true);
    try {
      await api.post(messagesUrl, { message });
      setReply("");
      setMessages(await loadMessages(messagesUrl));
    } catch (error) {
      // Such as "This ticket cannot receive messages", so not beside the field
      showErrors(getServerErrors(error, []));
    }
    setIsSending(false);
  }

  const isFinished = ticket.status === "RESOLVED" || ticket.status === "CLOSED";

  return (
    <section className="card">
      <h2 className="mb-4 text-xl font-semibold">Conversation</h2>

      <ul className="space-y-5">
        <li className="mr-auto w-fit max-w-[83%] min-w-1/2 rounded-lg bg-surface p-5">
          <p className="text-sm font-semibold text-cyan">
            Customer · {formatTime(ticket.createdAt)}
          </p>
          <p className="mt-2 wrap-break-word whitespace-pre-line">
            {ticket.description}
          </p>
        </li>
        {messages?.map((item) => (
          <li
            key={item.id}
            className={`w-fit max-w-[83%] min-w-1/2 rounded-lg p-5 ${
              item.sender.role === "SUPPORT"
                ? "ml-auto bg-bubble"
                : "mr-auto bg-surface"
            }`}
          >
            <p
              className={`text-sm font-semibold ${
                item.sender.role === "SUPPORT" ? "text-accent" : "text-cyan"
              }`}
            >
              {item.sender.role === "SUPPORT" ? "Support" : "Customer"} ·{" "}
              {formatTime(item.createdAt)}
            </p>
            <p className="mt-2 wrap-break-word whitespace-pre-line">
              {item.message}
            </p>
          </li>
        ))}
      </ul>

      {messages ? null : (
        <div className="mt-5">
          <LoadState loadError={loadError} retry={retry} />
        </div>
      )}
      <Messages errorMsg={errorData.form} />

      {isFinished ? (
        <p className="mt-6 text-muted">
          This ticket is {ticket.status.toLowerCase()}, so it cannot get new
          messages.
        </p>
      ) : (
        <form
          className="mt-8"
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
        >
          <FormField
            id="message"
            label="Reply"
            placeholder="Type your message..."
            textareaClass="h-25"
            value={reply}
            error={errorData.message}
            onChange={setReply}
          />
          <button
            type="submit"
            disabled={isSending}
            className="btn-primary mt-5 ml-auto flex"
          >
            {isSending ? "Sending..." : "Send reply"}
          </button>
        </form>
      )}
    </section>
  );
}
