"use client";

import Link from "next/link";
import { useState } from "react";
import { api, getErrorMessage } from "@/lib/api";

type RegisterData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type ErrorData = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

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
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);

  // Same rules as RegisterDto in the backend
  function validation() {
    const errorObj: ErrorData = {};
    const fullName = formData.fullName.trim();
    const email = formData.email.trim();

    if (fullName.length === 0) {
      errorObj.fullName = "Full name is required";
    } else if (fullName.length > 120) {
      errorObj.fullName = "Full name can be up to 120 characters";
    }

    if (email.length === 0) {
      errorObj.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 150) {
      errorObj.email = "Enter a valid email address";
    }

    if (formData.password.length < 8 || formData.password.length > 72) {
      errorObj.password = "Password must be 8 to 72 characters";
    }

    if (formData.confirmPassword !== formData.password) {
      errorObj.confirmPassword = "Passwords do not match";
    }

    setErrorData(errorObj);
    return Object.keys(errorObj).length === 0;
  }

  // confirmPassword is only for this page, so it is not sent
  async function submitData() {
    setIsSending(true);
    try {
      await api.post("/auth/register", {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      setFormData(emptyForm);
      setSuccessMsg("Account created. You can sign in now.");
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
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
          setSuccessMsg("");
          setErrorMsg("");
          if (validation()) {
            submitData();
          }
        }}
      >
        {fields.map((field) => (
          <div key={field.name}>
            <label htmlFor={field.name} className="label">
              {field.label}
            </label>
            <input
              id={field.name}
              type={field.type}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              className="input"
              aria-invalid={errorData[field.name] ? true : false}
              aria-describedby={`${field.name}-error`}
              value={formData[field.name]}
              onChange={(e) =>
                setFormData({ ...formData, [field.name]: e.target.value })
              }
            />
            <p id={`${field.name}-error`} className="error">
              {errorData[field.name]}
            </p>
          </div>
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
          {errorMsg}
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
