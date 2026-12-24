import Link from "next/link";
import EmptyBox from "@/custom_components/EmptyBox";
import StatusText from "@/custom_components/StatusText";
import { formatWord } from "@/lib/format";
import type { Ticket } from "@/lib/types";

type AgentTicketTableProps = {
  tickets: Ticket[];
};

export default function AgentTicketTable({ tickets }: AgentTicketTableProps) {
  return tickets.length > 0 ? (
    <div className="card table-scroll">
      <table className="table">
        <thead>
          <tr>
            <th>Ticket</th>
            <th>Subject</th>
            <th>Customer</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Action</th>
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
              </td>
              <td data-label="Action">
                <Link
                  href={`/agent/tickets/${ticket.id}`}
                  className="whitespace-nowrap text-accent hover:underline"
                >
                  Open ticket
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <EmptyBox text="No tickets found." />
  );
}
