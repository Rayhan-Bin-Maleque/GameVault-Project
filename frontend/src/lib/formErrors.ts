import axios from "axios";
import type { ZodError } from "zod";
import { getErrorMessage } from "@/lib/api";

// One message for every wrong field. "form" is for errors that belong to no field.
export type ErrorData = Record<string, string | undefined>;

export function getZodErrors(error: ZodError): ErrorData {
  const errorData: ErrorData = {};
  for (const issue of error.issues) {
    // Only the first message of a field is shown
    errorData[String(issue.path[0])] ??= issue.message;
  }
  return errorData;
}

// The backend sends 400 and 409 errors as text, such as "email must be an email" or
// "User with this email already exists". The field name in the text tells where it belongs.
export function getServerErrors(error: unknown, fields: string[]): ErrorData {
  const response = axios.isAxiosError(error) ? error.response : undefined;

  if (!response?.data?.message || ![400, 409].includes(response.status)) {
    return { form: getErrorMessage(error) };
  }

  const errorData: ErrorData = {};
  const messages: string[] = [response.data.message].flat();
  for (const message of messages) {
    const field =
      fields.find((name) =>
        message.toLowerCase().includes(name.toLowerCase()),
      ) ?? "form";
    errorData[field] = errorData[field]
      ? `${errorData[field]}. ${message}`
      : message;
  }
  return errorData;
}

// Moves to the first wrong field. The id of an input is the name of its field.
export function focusFirstError(errorData: ErrorData) {
  document.getElementById(Object.keys(errorData)[0])?.focus();
}
