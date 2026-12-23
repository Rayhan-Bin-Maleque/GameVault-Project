"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { formatWord } from "@/lib/format";

type TicketData = {
  subject: string;
  category: string;
  priority: string;
  description: string;
};

type ErrorData = {
  subject?: string;
  category?: string;
  description?: string;
};

const categories = [
  "ACCOUNT",
  "PAYMENT",
  "ORDER",
  "GAME",
  "TECHNICAL",
  "REFUND",
  "OTHER",
];

// URGENT also exists, but the backend does not let customers use it
const priorities = ["LOW", "MEDIUM", "HIGH"];

export default function NewTicketPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<TicketData>({
    subject: "",
    category: "",
    priority: "MEDIUM",
    description: "",
  });
  const [errorData, setErrorData] = useState<ErrorData>({});
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Same rules as CreateTicketDto in the backend
  function validation() {
    const errorObj: ErrorData = {};
    const subject = formData.subject.trim();

    if (subject.length === 0) {
      errorObj.subject = "Subject is required";
    } else if (subject.length > 200) {
      errorObj.subject = "Subject can be up to 200 characters";
    }
    if (formData.category === "") {
      errorObj.category = "Select a category";
    }
    if (formData.description.trim().length === 0) {
      errorObj.description = "Description is required";
    }

    setErrorData(errorObj);
    return Object.keys(errorObj).length === 0;
  }

  async function submitData() {
    setIsSending(true);
    try {
      const response = await api.post("/support/tickets", formData);
      router.push(`/support/${response.data.id}`);
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
      setIsSending(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Create support ticket"
        subtitle="Tell us what you need help with."
      />

      <form
        noValidate
        className="card max-w-225"
        onSubmit={(e) => {
          e.preventDefault();
          setErrorMsg("");
          if (validation()) {
            submitData();
          }
        }}
      >
        <h2 className="mb-5 text-xl font-semibold">Ticket information</h2>

        <label htmlFor="subject" className="label">
          Subject
        </label>
        <input
          id="subject"
          type="text"
          placeholder="Briefly describe the issue"
          className="input"
          aria-describedby="subject-error"
          value={formData.subject}
          onChange={(e) =>
            setFormData({ ...formData, subject: e.target.value })
          }
        />
        <p id="subject-error" className="error">
          {errorData.subject}
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="label">
              Category
            </label>
            <select
              id="category"
              className="input"
              aria-describedby="category-error"
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {formatWord(category)}
                </option>
              ))}
            </select>
            <p id="category-error" className="error">
              {errorData.category}
            </p>
          </div>
          <div>
            <label htmlFor="priority" className="label">
              Priority
            </label>
            <select
              id="priority"
              className="input"
              value={formData.priority}
              onChange={(e) =>
                setFormData({ ...formData, priority: e.target.value })
              }
            >
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {formatWord(priority)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label htmlFor="description" className="label mt-5">
          Description
        </label>
        <textarea
          id="description"
          placeholder="Explain what happened..."
          className="input h-43 py-3"
          aria-describedby="description-error"
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
        />
        <p id="description-error" className="error">
          {errorData.description}
        </p>

        <Messages errorMsg={errorMsg} />
        <button
          type="submit"
          disabled={isSending}
          className="btn-primary mt-6 px-16"
        >
          {isSending ? "Sending..." : "Submit ticket"}
        </button>
      </form>
    </>
  );
}
