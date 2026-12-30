"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import FormField from "@/custom_components/FormField";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api } from "@/lib/api";
import {
  type ErrorData,
  focusFirstError,
  getServerErrors,
  getZodErrors,
} from "@/lib/formErrors";
import { formatWord } from "@/lib/format";
import {
  type TicketData,
  ticketCategories,
  ticketPriorities,
  ticketSchema,
} from "@/lib/schemas";

// The category is empty until the customer selects one, so the form holds plain text
type TicketForm = Record<keyof TicketData, string>;

function toOption(word: string) {
  return { value: word, label: formatWord(word) };
}

export default function NewTicketPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<TicketForm>({
    subject: "",
    category: "",
    priority: "MEDIUM",
    description: "",
  });
  const [errorData, setErrorData] = useState<ErrorData>({});
  const [isSending, setIsSending] = useState<boolean>(false);

  function showErrors(errors: ErrorData) {
    setErrorData(errors);
    focusFirstError(errors);
  }

  function handleSubmit() {
    const result = ticketSchema.safeParse(formData);
    if (result.success) {
      setErrorData({});
      submitData(result.data);
    } else {
      showErrors(getZodErrors(result.error));
    }
  }

  async function submitData(data: TicketData) {
    setIsSending(true);
    try {
      const response = await api.post("/support/tickets", data);
      router.push(`/support/${response.data.id}`);
    } catch (error) {
      showErrors(getServerErrors(error, Object.keys(formData)));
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
          handleSubmit();
        }}
      >
        <h2 className="mb-5 text-xl font-semibold">Ticket information</h2>

        <FormField
          id="subject"
          label="Subject"
          placeholder="Briefly describe the issue"
          value={formData.subject}
          error={errorData.subject}
          onChange={(value) => setFormData({ ...formData, subject: value })}
        />
        <div className="my-5 grid gap-5 sm:grid-cols-2">
          <FormField
            id="category"
            label="Category"
            options={[
              { value: "", label: "Select a category" },
              ...ticketCategories.map(toOption),
            ]}
            value={formData.category}
            error={errorData.category}
            onChange={(value) => setFormData({ ...formData, category: value })}
          />
          <FormField
            id="priority"
            label="Priority"
            options={ticketPriorities.map(toOption)}
            value={formData.priority}
            error={errorData.priority}
            onChange={(value) => setFormData({ ...formData, priority: value })}
          />
        </div>
        <FormField
          id="description"
          label="Description"
          placeholder="Explain what happened..."
          textareaClass="h-43"
          value={formData.description}
          error={errorData.description}
          onChange={(value) => setFormData({ ...formData, description: value })}
        />

        <Messages errorMsg={errorData.form} />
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
