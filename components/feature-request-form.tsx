"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2Icon, SendIcon } from "lucide-react"
import { toast } from "sonner"

import { createFeatureRequestAction } from "@/app/actions/feature-requests"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

const categories = [
  { value: "form_builder", label: "Form builder" },
  { value: "input_type", label: "Input type" },
  { value: "dashboard", label: "Dashboard" },
  { value: "integrations", label: "Integrations" },
] as const

const categoryItems: Record<string, string> = Object.fromEntries(
  categories.map((category) => [category.value, category.label])
)

export function FeatureRequestForm() {
  const router = useRouter()
  const [title, setTitle] = React.useState("")
  const [category, setCategory] = React.useState<string>("form_builder")
  const [description, setDescription] = React.useState("")
  const [pending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    startTransition(async () => {
      const result = await createFeatureRequestAction({ title, category, description })
      if (!result.ok) {
        setError(result.error)
        toast.error(result.error)
        return
      }
      setTitle("")
      setDescription("")
      setCategory("form_builder")
      toast.success("Feature request submitted — thanks for the idea!")
      router.refresh()
    })
  }

  return (
    <form onSubmit={submit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="request-title">Title</FieldLabel>
          <Input
            id="request-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Repeating groups of questions"
            maxLength={160}
            aria-invalid={Boolean(error) && title.trim().length < 3}
          />
        </Field>
        <Field className="max-w-[260px]">
          <FieldLabel htmlFor="request-category">Category</FieldLabel>
          <Select
            items={categoryItems}
            value={category}
            onValueChange={(value) => setCategory(String(value ?? "form_builder"))}
          >
            <SelectTrigger id="request-category" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {categories.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="request-description">Description</FieldLabel>
          <Textarea
            id="request-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What should this feature do? What are you trying to accomplish?"
            maxLength={5000}
          />
          <FieldDescription>
            You will get an email when your request is reviewed.
          </FieldDescription>
        </Field>
        {error && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <div>
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : (
              <SendIcon data-icon="inline-start" />
            )}
            {pending ? "Submitting..." : "Submit request"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
