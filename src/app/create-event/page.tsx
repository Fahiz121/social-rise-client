"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlignLeft,
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Image as ImageIcon,
  Loader2,
  MapPin,
  PlusCircle,
  Sprout,
  Tag,
  Type,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import getTokenFromClient from "@/lib/getTokenFromClient";
import { useToast } from "@/components/ui/toast";
import type {
  EventField,
  EventFormErrors,
  EventFormValues,
  SubmitStatus,
} from "@/lib/types";

const EVENT_TYPES = [
  "Cleanup",
  "Plantation",
  "Donation",
  "Education",
  "Health & Wellness",
  "Community Outreach",
  "Fundraising",
  "Other",
] as const;

const EVENT_FIELDS: EventField[] = [
  "title",
  "description",
  "eventType",
  "thumbnailImageUrl",
  "location",
  "eventDate",
];

const INITIAL_VALUES: EventFormValues = {
  title: "",
  description: "",
  eventType: "",
  thumbnailImageUrl: "",
  location: "",
  eventDate: "",
};

const inputClassName =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 aria-invalid:border-red-400 aria-invalid:ring-red-500/10";

const labelClassName = "text-sm font-semibold text-slate-800";

const highlights = [
  {
    icon: CalendarDays,
    title: "Pick a future date",
    description: "Past dates are blocked so every event is ready to promote.",
  },
  {
    icon: MapPin,
    title: "Share the location",
    description: "Help volunteers know exactly where to meet and take part.",
  },
  {
    icon: Sprout,
    title: "Inspire your community",
    description: "A clear description and image make your event stand out.",
  },
];

function formatDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTomorrowDateInputValue(now = new Date()) {
  return formatDateInputValue(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
  );
}

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function parseDateInput(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function validateForm(values: EventFormValues, now = new Date()) {
  const errors: EventFormErrors = {};

  if (!values.title.trim()) {
    errors.title = "Event title is required.";
  }

  if (!values.description.trim()) {
    errors.description = "Event description is required.";
  }

  if (
    !EVENT_TYPES.includes(values.eventType as (typeof EVENT_TYPES)[number])
  ) {
    errors.eventType = "Please choose an event type.";
  }

  if (!values.thumbnailImageUrl.trim()) {
    errors.thumbnailImageUrl = "Thumbnail image URL is required.";
  } else if (!isValidHttpUrl(values.thumbnailImageUrl.trim())) {
    errors.thumbnailImageUrl =
      "Enter a valid image URL starting with http:// or https://.";
  }

  if (!values.location.trim()) {
    errors.location = "Event location is required.";
  }

  if (!values.eventDate) {
    errors.eventDate = "Event date is required.";
  } else {
    const eventDate = parseDateInput(values.eventDate);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (!eventDate) {
      errors.eventDate = "Please enter a valid date.";
    } else if (eventDate.getTime() <= today.getTime()) {
      errors.eventDate = "Event date must be in the future.";
    }
  }

  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-red-600">
      {message}
    </p>
  );
}

export default function CreateEventPage() {
  const router = useRouter();
  const toast = useToast();
  const { data: session, isPending: isSessionLoading } =
    authClient.useSession();

  const [values, setValues] = useState<EventFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [minDate, setMinDate] = useState("");
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [message, setMessage] = useState("");

  const isSubmitting = status === "submitting";

  useEffect(() => {
    if (!isSessionLoading && !session?.user) {
      router.replace("/login?next=/create-event");
    }
  }, [isSessionLoading, session, router]);

  if (isSessionLoading || !session?.user) {
    return (
      <main className="flex flex-1 items-center justify-center bg-[#f6fbf7] px-4 py-24">
        <div
          role="status"
          className="flex flex-col items-center gap-4 text-center"
        >
          <div className="flex size-14 items-center justify-center rounded-2xl bg-green-600 text-white shadow-lg shadow-green-600/20">
            <Loader2 className="size-7 animate-spin" />
          </div>
          <div>
            <p className="text-lg font-bold text-slate-900">
              {isSessionLoading
                ? "Checking your session..."
                : "Redirecting to login..."}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              You need an account to create an event.
            </p>
          </div>
        </div>
      </main>
    );
  }

  const ensureMinDate = () => {
    if (!minDate) setMinDate(getTomorrowDateInputValue());
  };

  const updateField = (field: EventField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;

      const next = { ...current };
      delete next[field];
      return next;
    });

    if (status === "error") {
      setStatus("idle");
      setMessage("");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("idle");
      setMessage("");

      const firstInvalidField = EVENT_FIELDS.find(
        (field) => nextErrors[field],
      );
      if (firstInvalidField) {
        document.getElementById(firstInvalidField)?.focus();
      }
      return;
    }

    setErrors({});
    setStatus("submitting");
    setMessage("");

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.trim();

    if (!backendUrl) {
      const errorMessage =
        "Backend URL is not configured. Please contact the administrator.";
      setStatus("error");
      setMessage(errorMessage);
      toast.error("Configuration error", errorMessage);
      return;
    }

    try {
      const token = await getTokenFromClient();

      if (!token) {
        const sessionMessage =
          "Your session has expired. Please log in again.";
        setStatus("error");
        setMessage(sessionMessage);
        toast.error("Session expired", sessionMessage);
        router.replace("/login?next=/create-event");
        return;
      }

      const response = await fetch(
        `${backendUrl.replace(/\/$/, "")}/create-event`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: values.title.trim(),
            description: values.description.trim(),
            eventType: values.eventType,
            thumbnailImageUrl: values.thumbnailImageUrl.trim(),
            location: values.location.trim(),
            eventDate: values.eventDate,
          }),
        },
      );

      if (!response.ok) {
        let errorMessage = "We could not create your event. Please try again.";

        try {
          const data = await response.json();
          if (typeof data?.message === "string") {
            errorMessage = data.message;
          } else if (typeof data?.detail === "string") {
            errorMessage = data.detail;
          }
        } catch {
          // Keep the generic message when the backend has no JSON body.
        }

        setStatus("error");
        setMessage(errorMessage);
        toast.error("Could not create event", errorMessage);
        return;
      }

      setStatus("success");
      setMessage("Your event has been created successfully.");
      toast.success("Event created!", "Your event is now live on Social Rise.");
    } catch {
      const errorMessage =
        "Could not reach the event service. Please try again.";
      setStatus("error");
      setMessage(errorMessage);
      toast.error("Could not create event", errorMessage);
    }
  };

  const handleCreateAnother = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setStatus("idle");
    setMessage("");
  };

  return (
    <main className="relative flex-1 overflow-hidden bg-[#f6fbf7] py-10 sm:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 size-80 rounded-full bg-green-200/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full bg-emerald-100/70 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-800"
        >
          <ArrowLeft className="size-4" />
          Back to Home
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:items-start">
          <aside className="lg:sticky lg:top-28">
            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-1.5 text-xs font-bold tracking-wider text-green-700 uppercase shadow-sm">
              <Sprout className="size-3.5" />
              Host an Event
            </span>

            <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight text-slate-900 sm:text-5xl">
              Bring your community{" "}
              <span className="text-green-600">together.</span>
            </h1>

            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600">
              Create a cleanup, plantation, donation drive, or any other event
              that creates positive change. Share the details and let your
              community join in.
            </p>

            <ul className="mt-8 space-y-5">
              {highlights.map((highlight) => {
                const Icon = highlight.icon;

                return (
                  <li key={highlight.title} className="flex gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-green-100 bg-white text-green-600 shadow-sm">
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        {highlight.title}
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {highlight.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-green-100 bg-white/80 p-4 text-sm text-slate-600 shadow-sm backdrop-blur">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-600" />
              <p>
                All fields marked with{" "}
                <span className="font-semibold text-green-600">*</span> are
                required before your event can be created.
              </p>
            </div>
          </aside>

          <section className="rounded-3xl border border-green-100 bg-white p-6 shadow-xl shadow-green-900/5 sm:p-8">
            <div className="mb-6 flex items-start gap-4 border-b border-slate-100 pb-6">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white shadow-lg shadow-green-600/20">
                <CalendarDays className="size-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  Event details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Fill in the information below to create your event.
                </p>
              </div>
            </div>

            {status === "success" ? (
              <div
                role="status"
                className="flex flex-col items-center rounded-2xl border border-green-200 bg-green-50 px-6 py-10 text-center"
              >
                <div className="flex size-14 items-center justify-center rounded-full bg-green-600 text-white shadow-lg shadow-green-600/20">
                  <CheckCircle2 className="size-7" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-900">
                  Event created!
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
                  {message}
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/upcoming-events"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-green-600 px-5 text-sm font-semibold text-white shadow-lg shadow-green-600/20 transition hover:bg-green-700"
                  >
                    View Upcoming Events
                  </Link>
                  <Link
                    href="/manage-events"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-green-200 bg-white px-5 text-sm font-semibold text-green-700 transition hover:bg-green-50"
                  >
                    Manage My Events
                  </Link>
                  <button
                    type="button"
                    onClick={handleCreateAnother}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    Create Another Event
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {status === "error" && message && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700"
                  >
                    <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-500" />
                    <p className="font-medium">{message}</p>
                  </div>
                )}

                <div>
                  <label htmlFor="title" className={labelClassName}>
                    Event Title <span className="text-green-600">*</span>
                  </label>
                  <div className="relative mt-2">
                    <Type className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="title"
                      name="title"
                      type="text"
                      required
                      maxLength={120}
                      placeholder="e.g. Riverside Cleanup Drive"
                      value={values.title}
                      onChange={(event) =>
                        updateField("title", event.target.value)
                      }
                      aria-invalid={Boolean(errors.title)}
                      aria-describedby={errors.title ? "title-error" : undefined}
                      className={`${inputClassName} pl-11`}
                    />
                  </div>
                  <FieldError id="title-error" message={errors.title} />
                </div>

                <div>
                  <label htmlFor="description" className={labelClassName}>
                    Description <span className="text-green-600">*</span>
                  </label>
                  <div className="relative mt-2">
                    <AlignLeft className="pointer-events-none absolute top-3.5 left-4 size-4 text-slate-400" />
                    <textarea
                      id="description"
                      name="description"
                      required
                      rows={4}
                      maxLength={1000}
                      placeholder="Tell volunteers what the event is about, what to bring, and what to expect."
                      value={values.description}
                      onChange={(event) =>
                        updateField("description", event.target.value)
                      }
                      aria-invalid={Boolean(errors.description)}
                      aria-describedby={
                        errors.description
                          ? "description-error"
                          : undefined
                      }
                      className={`${inputClassName} resize-y pl-11`}
                    />
                  </div>
                  <FieldError
                    id="description-error"
                    message={errors.description}
                  />
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="eventType" className={labelClassName}>
                      Event Type <span className="text-green-600">*</span>
                    </label>
                    <div className="relative mt-2">
                      <Tag className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
                      <select
                        id="eventType"
                        name="eventType"
                        required
                        value={values.eventType}
                        onChange={(event) =>
                          updateField("eventType", event.target.value)
                        }
                        aria-invalid={Boolean(errors.eventType)}
                        aria-describedby={
                          errors.eventType ? "eventType-error" : undefined
                        }
                        className={`${inputClassName} cursor-pointer appearance-none pr-10 pl-11 ${
                          values.eventType ? "text-slate-900" : "text-slate-400"
                        }`}
                      >
                        <option value="" disabled>
                          Select an event type
                        </option>
                        {EVENT_TYPES.map((type) => (
                          <option
                            key={type}
                            value={type}
                            className="text-slate-900"
                          >
                            {type}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-slate-400" />
                    </div>
                    <FieldError
                      id="eventType-error"
                      message={errors.eventType}
                    />
                  </div>

                  <div>
                    <label htmlFor="eventDate" className={labelClassName}>
                      Event Date <span className="text-green-600">*</span>
                    </label>
                    <div className="relative mt-2">
                      <CalendarDays className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="eventDate"
                        name="eventDate"
                        type="date"
                        required
                        min={minDate || undefined}
                        value={values.eventDate}
                        onFocus={ensureMinDate}
                        onPointerDown={ensureMinDate}
                        onChange={(event) =>
                          updateField("eventDate", event.target.value)
                        }
                        aria-invalid={Boolean(errors.eventDate)}
                        aria-describedby={
                          errors.eventDate
                            ? "eventDate-error"
                            : "eventDate-hint"
                        }
                        className={`${inputClassName} pl-11`}
                      />
                    </div>
                    {errors.eventDate ? (
                      <FieldError
                        id="eventDate-error"
                        message={errors.eventDate}
                      />
                    ) : (
                      <p
                        id="eventDate-hint"
                        className="mt-1.5 text-xs text-slate-500"
                      >
                        Choose a date after today.
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="thumbnailImageUrl" className={labelClassName}>
                    Thumbnail Image URL{" "}
                    <span className="text-green-600">*</span>
                  </label>
                  <div className="relative mt-2">
                    <ImageIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="thumbnailImageUrl"
                      name="thumbnailImageUrl"
                      type="url"
                      required
                      placeholder="https://example.com/event-image.jpg"
                      value={values.thumbnailImageUrl}
                      onChange={(event) =>
                        updateField("thumbnailImageUrl", event.target.value)
                      }
                      aria-invalid={Boolean(errors.thumbnailImageUrl)}
                      aria-describedby={
                        errors.thumbnailImageUrl
                          ? "thumbnailImageUrl-error"
                          : "thumbnailImageUrl-hint"
                      }
                      className={`${inputClassName} pl-11`}
                    />
                  </div>
                  {errors.thumbnailImageUrl ? (
                    <FieldError
                      id="thumbnailImageUrl-error"
                      message={errors.thumbnailImageUrl}
                    />
                  ) : (
                    <p
                      id="thumbnailImageUrl-hint"
                      className="mt-1.5 text-xs text-slate-500"
                    >
                      Paste a direct link to a publicly accessible image.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="location" className={labelClassName}>
                    Location <span className="text-green-600">*</span>
                  </label>
                  <div className="relative mt-2">
                    <MapPin className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="location"
                      name="location"
                      type="text"
                      required
                      placeholder="e.g. Central Park, Dublin"
                      value={values.location}
                      onChange={(event) =>
                        updateField("location", event.target.value)
                      }
                      aria-invalid={Boolean(errors.location)}
                      aria-describedby={
                        errors.location ? "location-error" : undefined
                      }
                      className={`${inputClassName} pl-11`}
                    />
                  </div>
                  <FieldError id="location-error" message={errors.location} />
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-end">
                  <Link
                    href="/upcoming-events"
                    className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    Cancel
                  </Link>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-green-600 px-7 text-sm font-semibold text-white shadow-lg shadow-green-600/20 transition hover:bg-green-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-500/30 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Creating Event...
                      </>
                    ) : (
                      <>
                        <PlusCircle className="size-4" />
                        Create Event
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
