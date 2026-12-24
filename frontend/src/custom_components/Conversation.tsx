"use client";

import { useEffect, useState } from "react";
import Messages from "@/custom_components/Messages";
import { api, getErrorMessage } from "@/lib/api";
import { formatTime } from "@/lib/format";
import type { Ticket, TicketMessage } from "@/lib/types";

type ConversationProps = {
  ticket: Ticket;
  // The customer and the agent use different endpoints for the same messages
  messagesUrl: string;
};

export default function Conversation({
  ticket,
  messagesUrl,
}: ConversationProps) {
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [reply, setReply] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadMessages() {
      try {
        const response = await api.get(messagesUrl);
        setMessages(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadMessages();
  }, [messagesUrl]);

  async function sendReply() {
    setErrorMsg("");
    if (reply.trim().length === 0) {
      setErrorMsg("Write a message first");
      return;
    }

    setIsSending(true);
    try {
      await api.post(messagesUrl, { message: reply.trim() });
      setReply("");
      const response = await api.get(messagesUrl);
      setMessages(response.data);
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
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
        {messages.map((item) => (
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

      <Messages errorMsg={errorMsg} />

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
            sendReply();
          }}
        >
          <label htmlFor="reply" className="label">
            Reply
          </label>
          <textarea
            id="reply"
            placeholder="Type your message..."
            className="input h-25 py-3"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
          />
          <button
            type="submit"
            disabled={isSending}
            className="btn-primary mt-5 ml-auto flex"
          >
            Send reply
          </button>
        </form>
      )}
    </section>
  );
}
