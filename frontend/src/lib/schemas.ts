import { z } from "zod";

// The form rules. They are the same as the DTOs in the backend, which checks them again.

export const ticketCategories = [
  "ACCOUNT",
  "PAYMENT",
  "ORDER",
  "GAME",
  "TECHNICAL",
  "REFUND",
  "OTHER",
] as const;

// URGENT also exists, but the backend does not let customers use it
export const ticketPriorities = ["LOW", "MEDIUM", "HIGH"] as const;

const email = z
  .string()
  .trim()
  .min(1, "Email is required")
  .max(150, "Email can be up to 150 characters")
  .pipe(z.email("Enter a valid email address"));

const password = z
  .string()
  .min(8, "Password must be 8 to 72 characters")
  .max(72, "Password must be 8 to 72 characters");

const imageLink = z.url({ protocol: /^https?$/, hostname: z.regexes.domain });

// LoginDto. The backend checks the email format, because its rule allows a few rare
// addresses that Zod does not, and those users must still be able to sign in.
export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required"),
  password,
});

// RegisterDto. confirmPassword is only for the page.
export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "Full name is required")
      .max(120, "Full name can be up to 120 characters"),
    email,
    password,
    confirmPassword: z.string().min(1, "Enter your password again"),
  })
  .refine((data) => data.confirmPassword === data.password, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

// UpdateProfileDto
export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be 2 to 120 characters")
    .max(120, "Full name must be 2 to 120 characters"),
  email,
});

// CreateTicketDto
export const ticketSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(1, "Subject is required")
    .max(200, "Subject can be up to 200 characters"),
  category: z.enum(ticketCategories, "Select a category"),
  priority: z.enum(ticketPriorities, "Select a priority"),
  description: z.string().trim().min(1, "Description is required"),
});

// CreateMessageDto
export const messageSchema = z.object({
  message: z.string().trim().min(1, "Write a message first"),
});

// CreateGameDto. The price is text in the input, and a number after the check.
export const gameSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title must be 1 to 150 characters")
    .max(150, "Title must be 1 to 150 characters"),
  price: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a price like 19.99")
    .transform(Number)
    .refine(
      (price) => price > 0 && price <= 99999999.99,
      "Price must be more than 0 and less than 100,000,000",
    ),
  releaseDate: z.iso.date("Release date is required"),
  description: z
    .string()
    .trim()
    .min(1, "Description must be 1 to 2000 characters")
    .max(2000, "Description must be 1 to 2000 characters"),
  // An empty link becomes null, so a picture can be removed
  imageUrl: z
    .string()
    .trim()
    .max(500, "The link can be up to 500 characters")
    .refine(
      (link) => link === "" || imageLink.safeParse(link).success,
      "Enter a full link, like https://example.com/cover.jpg",
    )
    .transform((link) => link || null),
});

// The types come from the rules, so they can never be different.
// z.input is what the form holds, and z.infer is the checked data.
export type LoginData = z.infer<typeof loginSchema>;
export type RegisterData = z.infer<typeof registerSchema>;
export type ProfileData = z.infer<typeof profileSchema>;
export type TicketData = z.infer<typeof ticketSchema>;
export type GameFormData = z.input<typeof gameSchema>;
export type GameData = z.infer<typeof gameSchema>;
