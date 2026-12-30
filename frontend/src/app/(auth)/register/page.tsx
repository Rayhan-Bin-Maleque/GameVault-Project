"use client";

import Link from "next/link";
import { useState } from "react";
import FormField from "@/custom_components/FormField";
import { api } from "@/lib/api";
import {
  type ErrorData,
  focusFirstError,
  getServerErrors,
  getZodErrors,
} from "@/lib/formErrors";
import { type RegisterData, registerSchema } from "@/lib/schemas";

type Field = {
  name: keyof RegisterData;
  label: string;
  type: string;
  placeholder: string;
  autoComplete: string;
};

const emptyForm: RegisterData = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const fields: Field[] = [
  {
    name: "fullName",
    label: "Full name",
    type: "text",
    placeholder: "Enter your full name",
    autoComplete: "name",
  },
  {
    name: "email",
    label: "Email address",
    type: "email",
    placeholder: "Enter your email address",
    autoComplete: "email",
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "Create a password",
    autoComplete: "new-password",
  },
  {
    name: "confirmPassword",
    label: "Confirm password",
    type: "password",
    placeholder: "Enter your password again",
    autoComplete: "new-password",
  },
];

export default function RegisterPage() {
  const [formData, setFormData] = useState<RegisterData>(emptyForm);
  const [errorData, setErrorData] = useState<ErrorData>({});
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);

  function showErrors(errors: ErrorData) {
    setErrorData(errors);
    focusFirstError(errors);
  }

  function handleSubmit() {
    setSuccessMsg("");
    const result = registerSchema.safeParse(formData);
    if (result.success) {
      setErrorData({});
      submitData(result.data);
    } else {
      showErrors(getZodErrors(result.error));
    }
  }

  // confirmPassword is only for this page, so it is not sent
  async function submitData(data: RegisterData) {
    setIsSending(true);
    try {
      await api.post("/auth/register", {
        fullName: data.fullName,
        email: data.email,
        password: data.password,
      });
      setFormData(emptyForm);
      setSuccessMsg("Account created. You can sign in now.");
    } catch (error) {
      showErrors(getServerErrors(error, ["fullName", "email", "password"]));
    }
    setIsSending(false);
  }

  return (
    <section className="w-full max-w-136 rounded-3xl border border-line bg-navigation p-6 sm:px-12 sm:py-10">
      <p className="text-sm font-semibold tracking-[1.5px] text-accent">
        PLAYER ACCESS
      </p>
      <h1 className="mt-3 font-logo text-4xl font-bold sm:text-[42px]">
        Create an account
      </h1>
      <p className="mt-2 text-[17px] text-muted">
        Join GameVault and start building your library.
      </p>

      <form
        noValidate
        className="mt-8 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        {fields.map((field) => (
          <FormField
            key={field.name}
            id={field.name}
            label={field.label}
            type={field.type}
            autoComplete={field.autoComplete}
            placeholder={field.placeholder}
            value={formData[field.name]}
            error={errorData[field.name]}
            onChange={(value) =>
              setFormData({ ...formData, [field.name]: value })
            }
          />
        ))}

        <button
          type="submit"
          disabled={isSending}
          className="btn-primary h-14 w-full text-[17px]"
        >
          {isSending ? "Creating account..." : "Create account"}
        </button>

        <p role="status" className="text-center text-sm text-success">
          {successMsg}
        </p>
        <p role="alert" className="text-center text-sm text-danger">
          {errorData.form}
        </p>
      </form>

      <p className="mt-5 border-t border-line pt-6 text-center text-[15px] text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-accent hover:underline"
        >
          Sign in
        </Link>
      </p>
    </section>
  );
}
