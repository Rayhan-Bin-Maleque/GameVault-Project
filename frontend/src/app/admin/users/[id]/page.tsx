"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { formatWord } from "@/lib/format";
import type { User } from "@/lib/types";

type ErrorData = {
  fullName?: string;
  email?: string;
};

export default function ManageUserPage() {
  const { id } = useParams<{ id: string }>();
  // user is what the database has, formData is what the form shows
  const [user, setUser] = useState<User>();
  const [formData, setFormData] = useState<User>();
  const [errorData, setErrorData] = useState<ErrorData>({});
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await api.get(`/users/${id}`);
        setUser(response.data);
        setFormData(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadUser();
  }, [id]);

  if (!user || !formData) {
    return errorMsg ? <Messages errorMsg={errorMsg} /> : <p>Loading...</p>;
  }

  // The backend only lets an admin edit names and emails of publishers and support agents
  const isStaff = user.role === "PUBLISHER" || user.role === "SUPPORT";

  function validation(data: User) {
    const errorObj: ErrorData = {};

    if (data.fullName.length === 0 || data.fullName.length > 120) {
      errorObj.fullName = "Full name must be 1 to 120 characters";
    }
    if (!/^\S+@\S+\.\S+$/.test(data.email) || data.email.length > 150) {
      errorObj.email = "Enter a valid email address";
    }

    setErrorData(errorObj);
    return Object.keys(errorObj).length === 0;
  }

  async function submitData(oldUser: User, data: User) {
    let saved = oldUser;
    try {
      if (
        data.fullName !== oldUser.fullName ||
        data.email !== oldUser.email
      ) {
        await api.patch(`/admin/staff/${id}`, {
          fullName: data.fullName,
          email: data.email,
        });
        saved = { ...saved, fullName: data.fullName, email: data.email };
      }
      if (data.isActive !== oldUser.isActive) {
        // This endpoint switches the status, so it is only called on a change
        const response = await api.patch(`/users/${id}/status`);
        saved = { ...saved, isActive: response.data.isActive };
      }
      setSuccessMsg("Changes saved");
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
    setUser(saved);
    setFormData(saved);
  }

  return (
    <>
      <PageHeader
        title="Manage user"
        subtitle={`User management / ${user.fullName}`}
      />

      <form
        noValidate
        className="card max-w-200"
        onSubmit={(e) => {
          e.preventDefault();
          setSuccessMsg("");
          setErrorMsg("");
          const data = {
            ...formData,
            fullName: formData.fullName.trim(),
            email: formData.email.trim(),
          };
          if (validation(data)) {
            submitData(user, data);
          }
        }}
      >
        <h2 className="mb-5 text-xl font-semibold">Account details</h2>

        <label htmlFor="fullName" className="label">
          Full name
        </label>
        <input
          id="fullName"
          type="text"
          autoComplete="off"
          disabled={!isStaff}
          className="input"
          aria-describedby="fullName-error"
          value={formData.fullName}
          onChange={(e) =>
            setFormData({ ...formData, fullName: e.target.value })
          }
        />
        <p id="fullName-error" className="error">
          {errorData.fullName}
        </p>

        <label htmlFor="email" className="label mt-4">
          Email address
        </label>
        <input
          id="email"
          type="email"
          autoComplete="off"
          disabled={!isStaff}
          className="input"
          aria-describedby="email-error"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
        <p id="email-error" className="error">
          {errorData.email}
        </p>

        <label htmlFor="role" className="label mt-4">
          Role
        </label>
        <input
          id="role"
          type="text"
          disabled
          className="input"
          value={formatWord(user.role)}
        />

        <label htmlFor="status" className="label mt-5">
          Account status
        </label>
        <select
          id="status"
          className="input"
          value={formData.isActive ? "active" : "inactive"}
          onChange={(e) =>
            setFormData({ ...formData, isActive: e.target.value === "active" })
          }
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive (cannot sign in)</option>
        </select>

        {isStaff ? null : (
          <p className="mt-4 text-sm text-muted">
            Only the status can be changed for this role.
          </p>
        )}

        <Messages successMsg={successMsg} errorMsg={errorMsg} />
        <div className="mt-7 flex flex-wrap gap-4">
          <button type="submit" className="btn-primary px-12">
            Save changes
          </button>
          <Link href="/admin/users" className="btn-secondary px-16">
            Cancel
          </Link>
        </div>
      </form>
    </>
  );
}
