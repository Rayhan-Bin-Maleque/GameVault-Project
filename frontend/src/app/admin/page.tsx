"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatCard from "@/custom_components/StatCard";
import { api, getErrorMessage } from "@/lib/api";

type UserStats = {
  totalUsers: number;
  totalCustomers: number;
  totalPublishers: number;
  totalSupportAgents: number;
  totalAdmins: number;
  activeUsers: number;
  totalCategories: number;
};

type TicketStats = {
  totalTickets: number;
  unassignedTickets: number;
  activeSupportAgents: number;
};

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<UserStats>();
  const [tickets, setTickets] = useState<TicketStats>();
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadStats() {
      try {
        const userResponse = await api.get("/admin/dashboard");
        setUsers(userResponse.data);
        const ticketResponse = await api.get("/admin/support/dashboard");
        setTickets(ticketResponse.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadStats();
  }, []);

  if (!users || !tickets) {
    return errorMsg ? <Messages errorMsg={errorMsg} /> : <p>Loading...</p>;
  }

  const roles = [
    { name: "Customers", count: users.totalCustomers },
    { name: "Publishers", count: users.totalPublishers },
    { name: "Support agents", count: users.totalSupportAgents },
    { name: "Admins", count: users.totalAdmins },
  ];

  return (
    <>
      <PageHeader
        title="Admin dashboard"
        subtitle="Monitor platform activity and manage marketplace operations."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          value={users.totalUsers}
          note={`${users.activeUsers} active`}
        />
        <StatCard
          label="Categories"
          value={users.totalCategories}
          note="Across the store"
        />
        <StatCard
          label="Support tickets"
          value={tickets.totalTickets}
          note={`${tickets.activeSupportAgents} active agents`}
        />
        <StatCard
          label="Unassigned tickets"
          value={tickets.unassignedTickets}
          note="Need an agent"
        />
      </div>

      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[1fr_410px]">
        <section className="card">
          <h2 className="text-xl font-semibold">Users by role</h2>
          <ul className="mt-5 space-y-5">
            {roles.map((role) => (
              <li key={role.name}>
                <p className="flex justify-between text-muted">
                  {role.name}
                  <span className="font-bold text-foreground">
                    {role.count}
                  </span>
                </p>
                <div className="mt-2 h-2 rounded-full bg-field">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{
                      width: `${(role.count / users.totalUsers) * 100}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2 className="mb-4 text-xl font-semibold">Quick actions</h2>
          <div className="space-y-3">
            <Link href="/admin/users" className="btn-secondary w-full">
              Manage users
            </Link>
            <Link href="/admin/categories" className="btn-secondary w-full">
              Manage categories
            </Link>
            <Link href="/admin/tickets" className="btn-secondary w-full">
              Assign tickets
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
