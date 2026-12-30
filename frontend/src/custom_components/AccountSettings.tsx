"use client";

import { useState } from "react";
import FormField from "@/custom_components/FormField";
import LoadState from "@/custom_components/LoadState";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, signOut } from "@/lib/api";
import {
  type ErrorData,
  focusFirstError,
  getServerErrors,
  getZodErrors,
} from "@/lib/formErrors";
import { type ProfileData, profileSchema } from "@/lib/schemas";
import useLoad from "@/lib/useLoad";

async function loadProfile(): Promise<ProfileData> {
  const response = await api.get("/users/profile");
  return { fullName: response.data.fullName, email: response.data.email };
}

// All four roles have the same settings page
export default function AccountSettings() {
  // The loaded profile is also what the form changes
  const {
    data: formData,
    setData: setFormData,
    loadError,
    retry,
  } = useLoad(loadProfile);
  const [errorData, setErrorData] = useState<ErrorData>({});
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);

  function showErrors(errors: ErrorData) {
    setErrorData(errors);
    focusFirstError(errors);
  }

  function handleSubmit() {
    setSuccessMsg("");
    const result = profileSchema.safeParse(formData);
    if (result.success) {
      setErrorData({});
      submitData(result.data);
    } else {
      showErrors(getZodErrors(result.error));
    }
  }

  async function submitData(data: ProfileData) {
    setIsSending(true);
    try {
      const response = await api.patch("/users/profile", data);
      setFormData({
        fullName: response.data.fullName,
        email: response.data.email,
      });
      setSuccessMsg("Your changes are saved");
      window.dispatchEvent(new Event("profile-changed"));
    } catch (error) {
      showErrors(getServerErrors(error, ["fullName", "email"]));
    }
    setIsSending(false);
  }

  return (
    <>
      <PageHeader title="Account settings" subtitle="Manage your profile." />
      <Messages successMsg={successMsg} errorMsg={errorData.form} />

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_400px]">
        {formData ? (
          <form
            noValidate
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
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

            <div className="mt-6 space-y-5">
              <FormField
                id="fullName"
                label="Full name"
                autoComplete="name"
                value={formData.fullName}
                error={errorData.fullName}
                onChange={(value) =>
                  setFormData({ ...formData, fullName: value })
                }
              />
              <FormField
                id="email"
                label="Email address"
                type="email"
                autoComplete="email"
                value={formData.email}
                error={errorData.email}
                onChange={(value) => setFormData({ ...formData, email: value })}
              />
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="btn-primary mt-6"
            >
              {isSending ? "Saving..." : "Save changes"}
            </button>
          </form>
        ) : (
          <LoadState loadError={loadError} retry={retry} />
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
