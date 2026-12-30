"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import {
  type ErrorData,
  focusFirstError,
  getServerErrors,
  getZodErrors,
} from "@/lib/formErrors";
import { homes } from "@/lib/menus";
import { type LoginData, loginSchema } from "@/lib/schemas";
import { getNextPage, saveToken } from "@/lib/session";
import type { User } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<LoginData>({
    email: "",
    password: "",
  });
  const [errorData, setErrorData] = useState<ErrorData>({});
  const [rememberMe, setRememberMe] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);

  function showErrors(errors: ErrorData) {
    setErrorData(errors);
    focusFirstError(errors);
  }

  function handleSubmit() {
    const result = loginSchema.safeParse(formData);
    if (result.success) {
      setErrorData({});
      submitData(result.data);
    } else {
      showErrors(getZodErrors(result.error));
    }
  }

  async function submitData(data: LoginData) {
    setIsSending(true);
    try {
      const response = await api.post("/auth/login", data);
      saveToken(response.data, rememberMe);

      // Back to the page the guest came from, or the first page of the role
      const profile = await api.get("/users/profile");
      const user: User = profile.data;
      router.push(getNextPage(window.location.search) ?? homes[user.role]);
    } catch (error) {
      showErrors(getServerErrors(error, ["email", "password"]));
      setIsSending(false);
    }
  }

  return (
    <section className="w-full max-w-136 rounded-3xl border border-line bg-navigation p-6 sm:p-12">
      <p className="text-sm font-semibold tracking-[1.5px] text-accent">
        PLAYER ACCESS
      </p>
      <h1 className="mt-3 font-logo text-4xl font-bold sm:text-[42px]">Welcome back</h1>
      <p className="mt-2 text-[17px] text-muted">
        Sign in to continue to GameVault.
      </p>

      <form
        noValidate
        className="mt-10"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <label htmlFor="email" className="text-[15px] font-semibold">
          Email address
        </label>
        <div className="mt-3 flex h-14 items-center gap-4 rounded-lg border border-line bg-field px-4 focus-within:border-accent">
          <Image src="/icons/mail.svg" alt="" width={22} height={22} className="light:brightness-60" />
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            className="h-full w-full bg-transparent text-[15px] outline-none placeholder:text-muted"
            aria-invalid={errorData.email ? true : false}
            aria-describedby="email-error"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />
        </div>
        <p id="email-error" className="mt-2 text-sm text-danger">
          {errorData.email}
        </p>

        <label
          htmlFor="password"
          className="mt-6 block text-[15px] font-semibold"
        >
          Password
        </label>
        <div className="mt-3 flex h-14 items-center gap-4 rounded-lg border border-line bg-field px-4 focus-within:border-accent">
          <Image src="/icons/lock.svg" alt="" width={22} height={22} className="light:brightness-60" />
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            className="h-full w-full bg-transparent text-[15px] outline-none placeholder:text-muted"
            aria-invalid={errorData.password ? true : false}
            aria-describedby="password-error"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
          />
          <button
            type="button"
            className="-mr-2 shrink-0 cursor-pointer p-2"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword(!showPassword)}
          >
            <Image src="/icons/eye.svg" alt="" width={24} height={24} className="light:brightness-60" />
          </button>
        </div>
        <p id="password-error" className="mt-2 text-sm text-danger">
          {errorData.password}
        </p>

        <label className="mt-6 flex w-fit items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="size-4.5 accent-primary"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          Remember me
        </label>

        <button
          type="submit"
          disabled={isSending}
          className="btn-primary mt-7 h-14 w-full text-[17px]"
        >
          {isSending ? "Signing in..." : "Sign in"}
        </button>

        <p role="alert" className="mt-3 text-center text-sm text-danger">
          {errorData.form}
        </p>
      </form>

      <p className="mt-5 border-t border-line pt-6 text-center text-[15px] text-muted">
        New to GameVault?{" "}
        <Link
          href="/register"
          className="font-semibold text-accent hover:underline"
        >
          Create an account
        </Link>
      </p>
    </section>
  );
}
