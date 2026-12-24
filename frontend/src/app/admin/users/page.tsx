"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import StatusText from "@/custom_components/StatusText";
import { api, getErrorMessage } from "@/lib/api";
import { formatWord } from "@/lib/format";
import type { User } from "@/lib/types";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>();
  const [search, setSearch] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await api.get("/users");
        setUsers(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadUsers();
  }, []);

  const text = search.trim().toLowerCase();
  const shownUsers = (users ?? []).filter((user) =>
    `${user.fullName} ${user.email}`.toLowerCase().includes(text),
  );

  return (
    <>
      <PageHeader
        title="User management"
        subtitle="Search users and manage their access."
      >
        <Link href="/admin/users/new" className="btn-primary px-14">
          Add user
        </Link>
      </PageHeader>
      <Messages errorMsg={errorMsg} />

      <label htmlFor="search" className="label">
        Search users
      </label>
      <input
        id="search"
        type="search"
        placeholder="Search by name or email"
        className="input mb-6 max-w-130"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {shownUsers.length > 0 ? (
        <div className="card table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {shownUsers.map((user) => (
                <tr key={user.id}>
                  <td data-label="User" className="font-semibold wrap-anywhere sm:wrap-break-word">
                    {user.fullName}
                  </td>
                  <td data-label="Email" className="wrap-anywhere sm:whitespace-nowrap">{user.email}</td>
                  <td data-label="Role">{formatWord(user.role)}</td>
                  <td data-label="Status">
                    <StatusText status={user.isActive ? "Active" : "Inactive"} />
                  </td>
                  <td data-label="Action">
                    <Link
                      href={`/admin/users/${user.id}`}
                      className="text-accent hover:underline"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : errorMsg ? null : users ? (
        <EmptyBox text="No users found." />
      ) : (
        <p>Loading...</p>
      )}
    </>
  );
}
