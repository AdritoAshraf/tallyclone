import type { Database } from "@/lib/supabase/database.types"

export type BlockType = Database["public"]["Enums"]["block_type"]

export type BlockDraft = {
  type: BlockType
  title: string
  description?: string
  placeholder?: string
  required?: boolean
  options?: { id: string; label: string }[]
  config?: Record<string, unknown>
}

function choiceOptions(labels: string[]) {
  return labels.map((label, index) => ({ id: `opt-${index + 1}`, label }))
}

const templateBlocks: Record<string, BlockDraft[]> = {
  "customer-feedback": [
    { type: "rating", title: "How would you rate your experience?", required: true },
    { type: "long_text", title: "What did you like most?", placeholder: "Tell us what worked well..." },
    { type: "long_text", title: "What could we improve?", placeholder: "We read every response." },
    {
      type: "multiple_choice",
      title: "Would you recommend us to a friend?",
      required: true,
      options: choiceOptions(["Definitely", "Maybe", "Not yet"]),
    },
    { type: "email", title: "Your email (optional)", placeholder: "you@example.com" },
  ],
  "event-registration": [
    { type: "short_answer", title: "Full name", required: true, placeholder: "Your name" },
    { type: "email", title: "Email address", required: true, placeholder: "you@example.com" },
    {
      type: "dropdown",
      title: "Which ticket do you need?",
      required: true,
      options: choiceOptions(["Standard", "VIP", "Student"]),
    },
    {
      type: "checkboxes",
      title: "Dietary requirements",
      options: choiceOptions(["Vegetarian", "Vegan", "Gluten free", "No restrictions"]),
    },
    { type: "long_text", title: "Anything else we should know?" },
  ],
  "product-order-form": [
    { type: "short_answer", title: "Item", required: true, placeholder: "Product name or SKU" },
    { type: "number", title: "Quantity", required: true, placeholder: "1" },
    {
      type: "dropdown",
      title: "Size",
      options: choiceOptions(["Small", "Medium", "Large", "XL"]),
    },
    { type: "long_text", title: "Shipping address", required: true },
    { type: "email", title: "Email for order updates", required: true },
  ],
  "job-application": [
    { type: "short_answer", title: "Full name", required: true },
    { type: "email", title: "Email address", required: true },
    { type: "url", title: "Portfolio or LinkedIn", placeholder: "https://" },
    { type: "file_upload", title: "Resume / CV", required: true },
    { type: "long_text", title: "Why do you want to join us?", required: true },
  ],
  "product-survey": [
    { type: "rating", title: "How likely are you to recommend us?", required: true },
    {
      type: "multiple_choice",
      title: "Which feature do you use most?",
      options: choiceOptions(["Forms", "Templates", "Integrations", "Reports"]),
    },
    { type: "long_text", title: "What is the one thing we could improve?" },
  ],
  "contact-us": [
    { type: "short_answer", title: "Your name", required: true },
    { type: "email", title: "Email address", required: true },
    {
      type: "dropdown",
      title: "Topic",
      required: true,
      options: choiceOptions(["General question", "Sales", "Support", "Press"]),
    },
    { type: "long_text", title: "How can we help?", required: true },
  ],
  "newsletter-signup": [
    { type: "email", title: "Email address", required: true, placeholder: "you@example.com" },
    { type: "short_answer", title: "First name", placeholder: "Optional" },
  ],
  "bug-report": [
    { type: "short_answer", title: "What went wrong?", required: true },
    {
      type: "dropdown",
      title: "Severity",
      required: true,
      options: choiceOptions(["Low", "Medium", "High", "Critical"]),
    },
    { type: "long_text", title: "Steps to reproduce", required: true },
    { type: "url", title: "Link to the page where it happened" },
  ],
  "workshop-application": [
    { type: "short_answer", title: "Full name", required: true },
    { type: "email", title: "Email address", required: true },
    { type: "long_text", title: "Why do you want to attend?", required: true },
    { type: "dropdown", title: "Preferred cohort", options: choiceOptions(["Weekday evenings", "Weekend"]) },
  ],
}

export function starterBlocksForTemplate(template: {
  slug: string
  category: string
}): BlockDraft[] {
  const known = templateBlocks[template.slug]
  if (known) return known

  if (template.category === "survey" || template.category === "feedback") {
    return [{ type: "rating", title: "How would you rate your experience?", required: true }]
  }
  return [
    { type: "short_answer", title: "Name", required: true },
    { type: "email", title: "Email address", required: true },
  ]
}

export const blockTypeLabels: Record<BlockType, string> = {
  short_answer: "Short answer",
  long_text: "Long text",
  email: "Email",
  number: "Number",
  phone: "Phone",
  url: "Website URL",
  date: "Date",
  date_range: "Date range",
  multiple_choice: "Multiple choice",
  checkboxes: "Checkboxes",
  dropdown: "Dropdown",
  rating: "Rating",
  file_upload: "File upload",
  hidden_field: "Hidden field",
  calculator: "Calculator",
  statement: "Statement",
}

export const choiceBlockTypes: BlockType[] = ["multiple_choice", "checkboxes", "dropdown"]
