"use client";

import { useEffect, useState } from "react";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage, signOut } from "@/lib/api";

type ProfileData = {
  fullName: string;
  email: string;
};

type ErrorData = {
  fullName?: string;
  email?: string;
};

// All four roles have the same settings page
export default function AccountSettings() {
  const [formData, setFormData] = useState<ProfileData>();
  const [errorData, setErrorData] = useState<ErrorData>({});
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await api.get("/users/profile");
        setFormData({
          fullName: response.data.fullName,
          email: response.data.email,
        });
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadProfile();
  }, []);

  // Same rules as UpdateProfileDto in the backend
  function validation(data: ProfileData) {
    const errorObj: ErrorData = {};

    if (data.fullName.length < 2 || data.fullName.length > 120) {
      errorObj.fullName = "Full name must be 2 to 120 characters";
    }
    if (!/^\S+@\S+\.\S+$/.test(data.email) || data.email.length > 150) {
      errorObj.email = "Enter a valid email address";
    }

    setErrorData(errorObj);
    return Object.keys(errorObj).length === 0;
  }

  async function submitData(data: ProfileData) {
    try {
      const response = await api.patch("/users/profile", data);
      setFormData({
        fullName: response.data.fullName,
        email: response.data.email,
      });
      setSuccessMsg("Your changes are saved");
      window.dispatchEvent(new Event("profile-changed"));
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
  }

  return (
    <>
      <PageHeader title="Account settings" subtitle="Manage your profile." />
      <Messages successMsg={successMsg} errorMsg={errorMsg} />

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_400px]">
        {formData ? (
          <form
            noValidate
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              setSuccessMsg("");
              setErrorMsg("");
              const data = {
                fullName: formData.fullName.trim(),
                email: formData.email.trim(),
              };
              if (validation(data)) {
                submitData(data);
              }
            }}
          >
            <h2 className="text-xl font-semibold">Profile information</h2>
            <span
              aria-hidden="true"
              className="mt-4 flex size-17 items-center justify-center rounded-full bg-[#2f7370] text-white text-xl font-bold uppercase"
            >
              {formData.fullName
                .split(" ")
                .map((word) => word.charAt(0))
                .slice(0, 2)
                .join("")}
            </span>

            <label htmlFor="fullName" className="label mt-6">
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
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
              autoComplete="email"
              className="input"
              aria-describedby="email-error"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
            <p id="email-error" className="error">
              {errorData.email}
            </p>

            <button type="submit" className="btn-primary mt-6">
              Save changes
            </button>
          </form>
        ) : (
          <p>{errorMsg ? "" : "Loading..."}</p>
        )}

        <section className="card">
          <h2 className="text-xl font-semibold">Security</h2>
          <p className="mt-3 text-muted">Sign out of your account.</p>
          <button
            type="button"
            className="btn-secondary mt-5 w-full"
            onClick={signOut}
          >
            Sign out
          </button>
        </section>
      </div>
    </>
  );
}
