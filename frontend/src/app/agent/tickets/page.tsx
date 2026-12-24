"use client";

import { useEffect, useState } from "react";
import AgentTicketTable from "@/custom_components/AgentTicketTable";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { formatWord } from "@/lib/format";
import type { Ticket } from "@/lib/types";

const statuses = [
  "ASSIGNED",
  "IN_PROGRESS",
  "WAITING_FOR_CUSTOMER",
  "RESOLVED",
  "CLOSED",
];
const priorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export default function AgentTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>();
  const [search, setSearch] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [priority, setPriority] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadTickets() {
      try {
        const response = await api.get("/support/agent/tickets");
        setTickets(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadTickets();
  }, []);

  const text = search.trim().toLowerCase();
  const shownTickets = (tickets ?? [])
    .filter((ticket) =>
      `${ticket.ticketNumber} ${ticket.subject}`.toLowerCase().includes(text),
    )
    .filter((ticket) => status === "" || ticket.status === status)
    .filter((ticket) => priority === "" || ticket.priority === priority);

  return (
    <>
      <PageHeader
        title="Ticket management"
        subtitle="Find and respond to customer support requests."
      />

      <div className="mb-6 grid items-end gap-4 md:grid-cols-[1fr_auto_auto]">
        <div>
          <label htmlFor="search" className="label">
            Search tickets
          </label>
          <input
            id="search"
            type="search"
            placeholder="Search by ID or subject"
            className="input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          aria-label="Status"
          className="input bg-surface"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Status: All</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {formatWord(item)}
            </option>
          ))}
        </select>
        <select
          aria-label="Priority"
          className="input bg-surface"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="">Priority: All</option>
          {priorities.map((item) => (
            <option key={item} value={item}>
              {formatWord(item)}
            </option>
          ))}
        </select>
      </div>

      {tickets ? (
        <AgentTicketTable tickets={shownTickets} />
      ) : errorMsg ? (
        <Messages errorMsg={errorMsg} />
      ) : (
        <p>Loading...</p>
      )}
    </>
  );
}
