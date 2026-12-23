"use client";

import { useEffect, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatusText from "@/custom_components/StatusText";
import { api, getErrorMessage } from "@/lib/api";
import { formatWord } from "@/lib/format";
import type { Ticket, User } from "@/lib/types";

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>();
  const [agents, setAgents] = useState<User[]>([]);
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadData() {
      try {
        const staffResponse = await api.get("/admin/staff");
        const staff: User[] = staffResponse.data.staff;
        setAgents(
          staff.filter((user) => user.role === "SUPPORT" && user.isActive),
        );
        const response = await api.get("/admin/support/tickets");
        setTickets(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadData();
  }, []);

  async function handleAssign(ticketId: string, supportAgentId: string) {
    setSuccessMsg("");
    setErrorMsg("");
    try {
      await api.patch(`/admin/support/tickets/${ticketId}/assign`, {
        supportAgentId,
      });
      const response = await api.get("/admin/support/tickets");
      setTickets(response.data);
      setSuccessMsg("Ticket assigned");
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
  }

  return (
    <>
      <PageHeader
        title="Support tickets"
        subtitle="Give each ticket to a support agent."
      />
      <Messages successMsg={successMsg} errorMsg={errorMsg} />

      {tickets && agents.length === 0 ? (
        <p className="mb-5 text-warning">
          There is no active support agent yet. Add one on the Users page.
        </p>
      ) : null}

      {tickets && tickets.length > 0 ? (
        <div className="card table-scroll">
          <table className="table sm:min-w-225">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Subject</th>
                <th>Customer</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Agent</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td data-label="Ticket" className="font-semibold whitespace-nowrap">
                    {ticket.ticketNumber}
                  </td>
                  <td data-label="Subject" className="wrap-anywhere">{ticket.subject}</td>
                  <td data-label="Customer" className="wrap-anywhere">{ticket.customer?.fullName}</td>
                  <td data-label="Priority">{formatWord(ticket.priority)}</td>
                  <td data-label="Status">
                    <StatusText status={ticket.status} />
                    {ticket.reopenRequestedAt ? (
                      <span className="block text-sm text-warning">
                        Asked to reopen
                      </span>
                    ) : null}
                  </td>
                  <td data-label="Agent">
                    {ticket.status === "RESOLVED" ||
                    ticket.status === "CLOSED" ? (
                      (ticket.assignedTo?.fullName ?? "None")
                    ) : (
                      <select
                        aria-label={`Agent for ${ticket.ticketNumber}`}
                        className="input h-10 min-w-40"
                        value={ticket.assignedTo?.id ?? ""}
                        onChange={(e) =>
                          handleAssign(ticket.id, e.target.value)
                        }
                      >
                        <option value="" disabled>
                          Choose an agent
                        </option>
                        {/* An agent who was deactivated is not in the list anymore */}
                        {ticket.assignedTo &&
                        !agents.some(
                          (agent) => agent.id === ticket.assignedTo?.id,
                        ) ? (
                          <option value={ticket.assignedTo.id} disabled>
                            {ticket.assignedTo.fullName} (inactive)
                          </option>
                        ) : null}
                        {agents.map((agent) => (
                          <option key={agent.id} value={agent.id}>
                            {agent.fullName}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : errorMsg ? null : tickets ? (
        <EmptyBox text="There are no tickets." />
      ) : (
        <p>Loading...</p>
      )}
    </>
  );
}
