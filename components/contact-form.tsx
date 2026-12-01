"use client";

import { useState } from "react";
import { ContactFormData } from "@/services/contact";
import { cn } from "@/lib/utils";
import { Loader2, Send, CheckCircle } from "lucide-react";
import { sendGAEvent } from "@next/third-parties/google";

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
  general?: string;
}

type FormStatus = "idle" | "submitting" | "success" | "error";

export default function ContactForm() {
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    message: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email address";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setStatus("submitting");
    setErrors({});

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Something went wrong");
      }

      setStatus("success");
      setFormData({
        name: "",
        email: "",
        message: "",
      });
      sendGAEvent("event", "Contact Form", {
        event_category: "Form Submission",
        event_label: "Contact",
        event_action: "Contact Form",
        event_value: "Submit",
      });
    } catch (error: any) {
      setStatus("error");
      setErrors({
        general: error.message || "Failed to send message. Please try again.",
      });
    }
  };

  const resetForm = () => {
    setStatus("idle");
    setErrors({});
  };

  if (status === "success") {
    return (
      <div className="rounded-[20px] bg-ink p-8 py-12 text-paper-2" role="status">
        <CheckCircle className="mx-auto mb-6 h-14 w-14 text-[#7CFFB2]" />
        <h3 className="mb-4 text-center font-display text-4xl font-extrabold tracking-tight">
          Message sent.
        </h3>
        <p className="mx-auto mb-8 max-w-lg text-center text-lg text-[#C4C4BE]">
          Thank you for reaching out. I&apos;ll get back to you soon.
        </p>
        <div className="flex justify-center">
          <button type="button" onClick={resetForm} className="btn btn-hot">
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full">
      <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
        {errors.general && (
          <div className="rounded-2xl bg-destructive p-3 md:p-4" role="alert">
            <p className="text-base font-semibold text-destructive-foreground">
              {errors.general}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-8">
          <div className="flex flex-col">
            <label
              htmlFor="name"
              className="mb-2 font-mono text-[13px] font-medium text-mute"
            >
              Full name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              autoComplete="name"
              className={cn(
                "min-h-[48px] w-full rounded-2xl border bg-paper-2 px-4 py-3 text-base text-foreground",
                "placeholder:text-[#6E6E68]",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot",
                errors.name
                  ? "border-destructive"
                  : "border-[rgba(17,17,17,.2)]",
              )}
              placeholder="Your name"
            />
            {errors.name && (
              <div className="mt-2">
                <p className="text-sm font-medium text-destructive">
                  {errors.name}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="email"
              className="mb-2 font-mono text-[13px] font-medium text-mute"
            >
              Email *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              inputMode="email"
              autoComplete="email"
              className={cn(
                "min-h-[48px] w-full rounded-2xl border bg-paper-2 px-4 py-3 text-base text-foreground",
                "placeholder:text-[#6E6E68]",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot",
                errors.email
                  ? "border-destructive"
                  : "border-[rgba(17,17,17,.2)]",
              )}
              placeholder="you@example.com"
            />
            {errors.email && (
              <div className="mt-2">
                <p className="text-sm font-medium text-destructive">
                  {errors.email}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col">
          <label
            htmlFor="message"
            className="mb-2 font-mono text-[13px] font-medium text-mute"
          >
            Message *
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            value={formData.message}
            onChange={handleInputChange}
            className={cn(
              "min-h-[48px] w-full rounded-2xl border bg-paper-2 px-4 py-3 text-base text-foreground",
              "resize-y placeholder:text-[#6E6E68]",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot",
              errors.message
                ? "border-destructive"
                : "border-[rgba(17,17,17,.2)]",
            )}
            placeholder="Tell me about your project or role"
          />
          {errors.message && (
            <div className="mt-2">
              <p className="text-sm font-medium text-destructive">
                {errors.message}
              </p>
            </div>
          )}
          <div className="mt-2 font-mono text-xs text-mute">
            {formData.message.length}/2000 characters
          </div>
        </div>

        <div className="flex pt-2 md:justify-end md:pt-4">
          <button
            type="submit"
            disabled={status === "submitting"}
            className="btn btn-hot w-full justify-center md:w-auto"
          >
            {status === "submitting" ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Sending…
              </>
            ) : (
              <>
                <Send className="h-5 w-5" />
                Send message
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
