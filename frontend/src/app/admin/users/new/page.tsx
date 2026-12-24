"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";

type StaffData = {
  fullName: string;
  email: string;
  password: string;
  role: string;
};

type ErrorData = {
  fullName?: string;
  email?: string;
  password?: string;
};

export default function NewUserPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<StaffData>({
    fullName: "",
    email: "",
    password: "",
    role: "PUBLISHER",
  });
  const [errorData, setErrorData] = useState<ErrorData>({});
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Same rules as CreateStaffUserDto in the backend
  function validation() {
    const errorObj: ErrorData = {};
    const fullName = formData.fullName.trim();
    const email = formData.email.trim();

    if (fullName.length === 0 || fullName.length > 120) {
      errorObj.fullName = "Full name must be 1 to 120 characters";
    }
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 150) {
      errorObj.email = "Enter a valid email address";
    }
    if (formData.password.length < 8 || formData.password.length > 72) {
      errorObj.password = "Password must be 8 to 72 characters";
    }

    setErrorData(errorObj);
    return Object.keys(errorObj).length === 0;
  }

  async function submitData() {
    setIsSending(true);
    try {
      await api.post("/auth/create-staff", {
        ...formData,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
      });
      router.push("/admin/users");
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
      setIsSending(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Add user"
        subtitle="Create a publisher or support agent. Customers register themselves."
      />

      <form
        noValidate
        className="card max-w-200"
        onSubmit={(e) => {
          e.preventDefault();
          setErrorMsg("");
          if (validation()) {
            submitData();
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

        <label htmlFor="email" className="label mt-5">
          Email address
        </label>
        <input
          id="email"
          type="email"
          autoComplete="off"
          className="input"
          aria-describedby="email-error"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
        <p id="email-error" className="error">
          {errorData.email}
        </p>

        <label htmlFor="password" className="label mt-5">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          className="input"
          aria-describedby="password-error"
          value={formData.password}
          onChange={(e) =>
            setFormData({ ...formData, password: e.target.value })
          }
        />
        <p id="password-error" className="error">
          {errorData.password}
        </p>

        <label htmlFor="role" className="label mt-5">
          Role
        </label>
        <select
          id="role"
          className="input"
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
        >
          <option value="PUBLISHER">Publisher</option>
          <option value="SUPPORT">Support agent</option>
        </select>

        <Messages errorMsg={errorMsg} />
        <div className="mt-7 flex flex-wrap gap-4">
          <button type="submit" disabled={isSending} className="btn-primary">
            {isSending ? "Creating..." : "Create user"}
          </button>
          <Link href="/admin/users" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </>
  );
}
