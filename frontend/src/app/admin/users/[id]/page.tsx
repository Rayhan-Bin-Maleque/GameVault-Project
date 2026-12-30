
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

type StaffChanges = {
  fullName?: string;
  email?: string;
};

export default function ManageUserPage() {
  const { id } = useParams<{ id: string }>();

  const [user, setUser] = useState<User>();
  const [formData, setFormData] = useState<User>();
  const [errorData, setErrorData] = useState<ErrorData>({});
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSaving, setIsSaving] = useState(false);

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
    return errorMsg ? (
      <Messages errorMsg={errorMsg} />
    ) : (
      <p>Loading...</p>
    );
  }

  const isStaff =
    user.role === "PUBLISHER" ||
    user.role === "SUPPORT";

  // Prepare only the fields that were changed.

  function getStaffChanges(
    oldUser: User,
    data: User,
  ): StaffChanges {
    const changes: StaffChanges = {};

    if (!isStaff) return changes;

    if (data.fullName !== oldUser.fullName) {
      const fullName = data.fullName.trim();

      if (fullName !== oldUser.fullName) {
        changes.fullName = fullName;
      }
    }

    if (data.email !== oldUser.email) {
      const email = data.email.trim().toLowerCase();

      if (email !== oldUser.email) {
        changes.email = email;
      }
    }

    return changes;
  }

  // Validate only the modified staff fields.

  function validation(changes: StaffChanges) {
    const errorObj: ErrorData = {};

    if (
      changes.fullName !== undefined &&
      (
        changes.fullName.length < 2 ||
        changes.fullName.length > 120
      )
    ) {
      errorObj.fullName =
        "Full name must be 2 to 120 characters";
    }

    if (
      changes.email !== undefined &&
      (
        !/^\S+@\S+\.\S+$/.test(changes.email) ||
        changes.email.length > 150
      )
    ) {
      errorObj.email = "Enter a valid email address";
    }

    setErrorData(errorObj);

    return Object.keys(errorObj).length === 0;
  }

  async function submitData(
    oldUser: User,
    data: User,
    changes: StaffChanges,
  ) {
    if (isSaving) return;

    let saved = oldUser;

    setIsSaving(true);

    try {
      // Update modified staff information.

      if (
        isStaff &&
        Object.keys(changes).length > 0
      ) {
        const response = await api.patch(
          `/admin/staff/${id}`,
          changes,
        );

        saved = {
          ...saved,
          fullName: response.data.staff.fullName,
          email: response.data.staff.email,
        };
      }

      // Update account status.

      if (data.isActive !== oldUser.isActive) {
        if (isStaff) {
          const response = await api.patch(
            `/admin/staff/${id}/status`,
            {
              isActive: data.isActive,
            },
          );

          saved = {
            ...saved,
            isActive: response.data.staff.isActive,
          };
        } else {
          const response = await api.patch(
            `/users/${id}/status`,
          );

          saved = {
            ...saved,
            isActive: response.data.isActive,
          };
        }
      }

      setSuccessMsg("Changes saved");
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    } finally {
      setUser(saved);
      setFormData(saved);
      setIsSaving(false);
    }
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

          if (isSaving) return;

          setSuccessMsg("");
          setErrorMsg("");

          const changes = getStaffChanges(
            user,
            formData,
          );

          if (validation(changes)) {
            void submitData(
              user,
              formData,
              changes,
            );
          }
        }}
      >
        <h2 className="mb-5 text-xl font-semibold">
          Account details
        </h2>

        <label htmlFor="fullName" className="label">
          Full name
        </label>

        <input
          id="fullName"
          type="text"
          autoComplete="off"
          disabled={!isStaff || isSaving}
          className="input"
          aria-describedby="fullName-error"
          value={formData.fullName}
          onChange={(e) =>
            setFormData({
              ...formData,
              fullName: e.target.value,
            })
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
          disabled={!isStaff || isSaving}
          className="input"
          aria-describedby="email-error"
          value={formData.email}
          onChange={(e) =>
            setFormData({
              ...formData,
              email: e.target.value,
            })
          }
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
          disabled={isSaving}
          value={
            formData.isActive
              ? "active"
              : "inactive"
          }
          onChange={(e) =>
            setFormData({
              ...formData,
              isActive: e.target.value === "active",
            })
          }
        >
          <option value="active">Active</option>

          <option value="inactive">
            Inactive (cannot sign in)
          </option>
        </select>

        {!isStaff && (
          <p className="mt-4 text-sm text-muted">
            Only the status can be changed for this role.
          </p>
        )}

        <Messages
          successMsg={successMsg}
          errorMsg={errorMsg}
        />

        <div className="mt-7 flex flex-wrap gap-4">
          <button
            type="submit"
            disabled={isSaving}
            className="btn-primary px-12"
          >
            {isSaving ? "Saving..." : "Save changes"}
          </button>

          <Link
            href="/admin/users"
            className="btn-secondary px-16"
          >
            Cancel
          </Link>
        </div>
      </form>
    </>
  );
}
