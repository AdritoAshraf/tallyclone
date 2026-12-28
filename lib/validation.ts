import { z } from "zod"

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address")
  .max(254)

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
})

export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name is too long"),
  email: emailSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password is too long"),
})

export const workspaceNameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(120, "Name is too long")

export const formNameSchema = z
  .string()
  .trim()
  .min(1, "Title cannot be empty")
  .max(200, "Title is too long (max 200 characters)")

export const formDescriptionSchema = z
  .string()
  .trim()
  .max(5000, "Description is too long")
  .transform((v) => (v === "" ? null : v))

export const redirectUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === "" || /^https?:\/\/.+/i.test(v), "Enter a valid URL starting with http(s)://")
  .transform((v) => (v === "" ? null : v))

export const blockTitleSchema = z.string().trim().max(300, "Title is too long (max 300 characters)")
export const blockTextSchema = z
  .string()
  .trim()
  .max(5000, "Text is too long")
  .transform((v) => (v === "" ? null : v))
export const blockPlaceholderSchema = z
  .string()
  .trim()
  .max(300)
  .transform((v) => (v === "" ? null : v))

export const blockTypeSchema = z.enum([
  "short_answer",
  "long_text",
  "email",
  "number",
  "phone",
  "url",
  "date",
  "date_range",
  "multiple_choice",
  "checkboxes",
  "dropdown",
  "rating",
  "file_upload",
  "hidden_field",
  "calculator",
  "statement",
])

export const domainSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(4, "Enter a domain like forms.yourcompany.com")
  .max(253)
  .regex(
    /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/,
    "Enter a valid domain like forms.yourcompany.com"
  )

export const memberRoleSchema = z.enum(["admin", "editor", "viewer"])

export const inviteSchema = z.object({
  email: emailSchema,
  role: memberRoleSchema.default("editor"),
})

export const featureRequestSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(160, "Title is too long"),
  category: z.enum(["form_builder", "input_type", "dashboard", "integrations"]),
  description: z
    .string()
    .trim()
    .max(5000, "Description is too long")
    .default(""),
})

export const commentSchema = z
  .string()
  .trim()
  .min(1, "Comment cannot be empty")
  .max(4000, "Comment is too long")

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: emailSchema,
  topic: z.enum(["technical_issue", "billing", "feature_request", "other"]),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(5000, "Message is too long"),
})
