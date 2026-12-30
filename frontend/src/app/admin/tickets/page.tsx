"use client";

import { useEffect, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatusText from "@/custom_components/StatusText";
import { api, getErrorMessage } from "@/lib/api";
import { formatWord } from "@/lib/format";
import type { Ticket, User } from "@/lib/types";

type TicketData = {
  tickets: Ticket[];
  agents: User[];
};

async function fetchTicketData(): Promise<TicketData> {
  const [staffResponse, ticketsResponse] =
    await Promise.all([
      api.get("/admin/staff"),
      api.get("/admin/support/tickets"),
    ]);

  const staff: User[] = staffResponse.data.staff;

  return {
    tickets: ticketsResponse.data,
    agents: staff.filter(
      (user) =>
        user.role === "SUPPORT" && user.isActive,
    ),
  };
}

export default function AdminTicketsPage() {
  const [data, setData] = useState<TicketData>();

  const [loading, setLoading] = useState(true);
  const [dataReady, setDataReady] = useState(false);

  const [assigningTicketId, setAssigningTicketId] =
    useState<string | null>(null);

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const tickets = data?.tickets;
  const agents = data?.agents ?? [];

  const isBusy =
    loading || assigningTicketId !== null;

  // Initial data loading

  useEffect(() => {
    let cancelled = false;

    fetchTicketData()
      .then((result) => {
        if (cancelled) return;

        setData(result);
        setDataReady(true);
      })
      .catch((error) => {
        if (cancelled) return;

        setErrorMsg(getErrorMessage(error));
        setDataReady(false);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Reload ticket and agent information

  async function handleReload() {
    if (isBusy) return;

    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const result = await fetchTicketData();

      setData(result);
      setDataReady(true);
    } catch (error) {
      setDataReady(false);
      setErrorMsg(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  // Assign or reassign support ticket

  async function handleAssign(
    ticketId: string,
    supportAgentId: string,
  ) {
    if (
      isBusy ||
      !dataReady ||
      !supportAgentId
    ) {
      return;
    }

    const ticket = tickets?.find(
      (item) => item.id === ticketId,
    );

    if (!ticket) return;

    if (
      ticket.status === "RESOLVED" ||
      ticket.status === "CLOSED"
    ) {
      setErrorMsg(
        "Resolved or closed tickets cannot be assigned.",
      );
      return;
    }

    if (
      ticket.assignedTo?.id === supportAgentId
    ) {
      return;
    }

    const selectedAgent = agents.find(
      (agent) =>
        agent.id === supportAgentId &&
        agent.isActive,
    );

    if (!selectedAgent) {
      setErrorMsg(
        "Select an active support agent.",
      );
      return;
    }

    setAssigningTicketId(ticketId);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      await api.patch(
        `/admin/support/tickets/${ticketId}/assign`,
        { supportAgentId },
      );

      setSuccessMsg(
        ticket.assignedTo
          ? "Ticket reassigned successfully."
          : "Ticket assigned successfully.",
      );

      try {
        const result = await fetchTicketData();

        setData(result);
        setDataReady(true);
      } catch (error) {
        setDataReady(false);

        setErrorMsg(
          `Assignment saved, but data could not be refreshed. ${
            getErrorMessage(error)
          } Click Reload to continue.`,
        );
      }
    } catch (error) {
      setDataReady(false);

      setErrorMsg(
        `${getErrorMessage(error)} Reload tickets before retrying.`,
      );
    } finally {
      setAssigningTicketId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Support tickets"
        subtitle="Assign and manage customer support tickets."
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">
          Total tickets: {tickets?.length ?? "—"}
          {" | "}
          Active agents:{" "}
          {dataReady ? agents.length : "—"}
        </p>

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

      {dataReady && agents.length === 0 && (
        <p className="mb-5 text-warning">
          There are no active support agents.
          Add or activate one from the Users page.
        </p>
      )}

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
              {tickets.map((ticket) => {
                const isLocked =
                  ticket.status === "RESOLVED" ||
                  ticket.status === "CLOSED";

                const isAssigning =
                  assigningTicketId === ticket.id;

                return (
                  <tr key={ticket.id}>
                    <td
                      data-label="Ticket"
                      className="font-semibold whitespace-nowrap"
                    >
                      {ticket.ticketNumber}
                    </td>

                    <td
                      data-label="Subject"
                      className="wrap-anywhere"
                    >
                      {ticket.subject}
                    </td>

                    <td
                      data-label="Customer"
                      className="wrap-anywhere"
                    >
                      {ticket.customer?.fullName ??
                        "Unknown"}
                    </td>

                    <td data-label="Priority">
                      {formatWord(ticket.priority)}
                    </td>

                    <td data-label="Status">
                      <StatusText
                        status={ticket.status}
                      />

                      {ticket.reopenRequestedAt && (
                        <span className="block text-sm text-warning">
                          Asked to reopen
                        </span>
                      )}
                    </td>

                    <td data-label="Agent">
                      {isLocked ? (
                        ticket.assignedTo?.fullName ??
                        "None"
                      ) : (
                        <>
                          <select
                            aria-label={`Agent for ${ticket.ticketNumber}`}
                            className="input h-10 min-w-40"
                            value={
                              ticket.assignedTo?.id ??
                              ""
                            }
                            disabled={
                              isBusy ||
                              !dataReady ||
                              agents.length === 0
                            }
                            onChange={(e) =>
                              handleAssign(
                                ticket.id,
                                e.target.value,
                              )
                            }
                          >
                            <option value="" disabled>
                              Choose an agent
                            </option>

                            {ticket.assignedTo &&
                              !agents.some(
                                (agent) =>
                                  agent.id ===
                                  ticket.assignedTo?.id,
                              ) && (
                                <option
                                  value={
                                    ticket.assignedTo.id
                                  }
                                  disabled
                                >
                                  {
                                    ticket.assignedTo
                                      .fullName
                                  }
                                  {" (inactive or unavailable)"}
                                </option>
                              )}

                            {agents.map((agent) => (
                              <option
                                key={agent.id}
                                value={agent.id}
                              >
                                {agent.fullName}
                              </option>
                            ))}
                          </select>

                          {isAssigning && (
                            <p className="mt-1 text-sm text-muted">
                              Saving assignment...
                            </p>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : loading ? (
        <p>Loading support tickets...</p>
      ) : tickets ? (
        <EmptyBox text="There are no tickets." />
      ) : null}
    </>
  );
}