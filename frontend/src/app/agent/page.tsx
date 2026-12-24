"use client";

import { useEffect, useState } from "react";
import AgentTicketTable from "@/custom_components/AgentTicketTable";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatCard from "@/custom_components/StatCard";
import { api, getErrorMessage } from "@/lib/api";
import type { Ticket } from "@/lib/types";

type AgentStats = {
  assignedTickets: number;
  inProgressTickets: number;
  waitingForCustomerTickets: number;
  resolvedTickets: number;
};

export default function AgentDashboardPage() {
  const [stats, setStats] = useState<AgentStats>();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadData() {
      try {
        const ticketResponse = await api.get("/support/agent/tickets");
        setTickets(ticketResponse.data);
        const response = await api.get("/support/agent/dashboard");
        setStats(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadData();
  }, []);

  if (!stats) {
    return errorMsg ? <Messages errorMsg={errorMsg} /> : <p>Loading...</p>;
  }

  return (
    <>
      <PageHeader
        title="Support dashboard"
        subtitle="Manage customer requests and track ticket progress."
      />

      <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Assigned"
          value={stats.assignedTickets}
          note="Not started yet"
        />
        <StatCard
          label="In progress"
          value={stats.inProgressTickets}
          note="Being worked on"
        />
        <StatCard
          label="Waiting for customer"
          value={stats.waitingForCustomerTickets}
          note="Need a reply"
        />
        <StatCard
          label="Resolved"
          value={stats.resolvedTickets}
          note="All time"
        />
      </div>

      <AgentTicketTable tickets={tickets.slice(0, 5)} />
    </>
  );
}
