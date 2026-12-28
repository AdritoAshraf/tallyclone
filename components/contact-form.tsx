"use client"

import * as React from "react"
import { Loader2Icon, SendIcon } from "lucide-react"
import { toast } from "sonner"

import { sendContactMessageAction } from "@/app/actions/contact"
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

const topics = [
  { value: "technical_issue", label: "Technical issue" },
  { value: "billing", label: "Billing" },
  { value: "feature_request", label: "Feature request" },
  { value: "other", label: "Something else" },
]

const topicItems = Object.fromEntries(topics.map((topic) => [topic.value, topic.label]))

export function ContactForm({
  defaultName,
  defaultEmail,
}: {
  defaultName: string
  defaultEmail: string
}) {
  const [name, setName] = React.useState(defaultName)
  const [email, setEmail] = React.useState(defaultEmail)
  const [topic, setTopic] = React.useState("technical_issue")
  const [message, setMessage] = React.useState("")
  const [pending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    startTransition(async () => {
      const result = await sendContactMessageAction({ name, email, topic, message })
      if (!result.ok) {
        setError(result.error)
        toast.error(result.error)
        return
      }
      setMessage("")
      toast.success("Message sent!", {
        description: "We'll get back to you at the email address you provided.",
      })
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <FieldGroup>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="contact-name">Your name</FieldLabel>
            <Input
              id="contact-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              aria-invalid={Boolean(error) && name.trim().length === 0}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="contact-email">Email address</FieldLabel>
            <Input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error) && email.trim().length === 0}
            />
          </Field>
        </div>
        <Field className="max-w-[300px]">
          <FieldLabel htmlFor="contact-topic">Topic</FieldLabel>
          <Select
            items={topicItems}
            value={topic}
            onValueChange={(value) => setTopic(String(value ?? "technical_issue"))}
          >
            <SelectTrigger id="contact-topic" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {topics.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="contact-message">Message</FieldLabel>
          <Textarea
            id="contact-message"
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe the issue and what you have tried so far..."
            maxLength={5000}
            aria-invalid={Boolean(error) && message.trim().length === 0}
          />
          <FieldDescription>
            We reply to the email address above, usually within a few hours.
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
            {pending ? "Sending..." : "Send message"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
