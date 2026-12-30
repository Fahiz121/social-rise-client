"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Loader2,
  MapPin,
  Pencil,
  PlusCircle,
  Sprout,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import getTokenFromClient from "@/lib/getTokenFromClient";
import { useToast } from "@/components/ui/toast";
import type {
  IEvent,
  EventField,
  EventFormErrors,
  EventFormValues,
} from "@/lib/types";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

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

const CATEGORY_STYLES: Record<string, string> = {
  Cleanup: "bg-emerald-100 text-emerald-800",
  Plantation: "bg-lime-100 text-lime-800",
  Donation: "bg-amber-100 text-amber-800",
  Education: "bg-sky-100 text-sky-800",
  "Health & Wellness": "bg-rose-100 text-rose-800",
  "Community Outreach": "bg-violet-100 text-violet-800",
  Fundraising: "bg-orange-100 text-orange-800",
  Other: "bg-slate-100 text-slate-700",
};

const EMPTY_VALUES: EventFormValues = {
  title: "",
  description: "",
  eventType: "",
  thumbnailImageUrl: "",
  location: "",
  eventDate: "",
};

const inputClassName =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/10";

const labelClassName = "text-sm font-semibold text-slate-800";

function getEventId(event: IEvent) {
  return event._id ?? (event.id !== undefined ? String(event.id) : "");
}

function getEventType(event: IEvent) {
  return event.eventType ?? event.category ?? event.event_type ?? "Other";
}

function getEventThumbnail(event: IEvent) {
  return (
    event.thumbnailImageUrl ??
    event.thumbnailImage ??
    event.thumbnail_image_url ??
    event.image
  );
}

function getEventDateValue(event: IEvent) {
  return event.eventDate ?? event.date ?? event.event_date;
}

function formatEventDate(value?: string) {
  if (!value) return "Date to be announced";
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = isDateOnly ? new Date(`${value}T00:00:00`) : new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  };

  if (!isDateOnly) {
    options.hour = "numeric";
    options.minute = "2-digit";
  }

  return new Intl.DateTimeFormat("en-US", options).format(date);
}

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

function toDateInputValue(value?: string) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return formatDateInputValue(date);
}

function getEventFormValues(event: IEvent): EventFormValues {
  return {
    title: event.title ?? "",
    description: event.description ?? "",
    eventType: getEventType(event),
    thumbnailImageUrl: getEventThumbnail(event) ?? "",
    location: event.location ?? "",
    eventDate: toDateInputValue(getEventDateValue(event)),
  };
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

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function validateEventValues(values: EventFormValues): EventFormErrors {
  const errors: EventFormErrors = {};
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const eventDate = parseDateInput(values.eventDate);

  if (!values.title.trim()) {
    errors.title = "Event title is required.";
  }
  if (!values.description.trim()) {
    errors.description = "Description is required.";
  }
  if (
    !EVENT_TYPES.includes(values.eventType as (typeof EVENT_TYPES)[number])
  ) {
    errors.eventType = "Please select an event type.";
  }
  if (!values.thumbnailImageUrl.trim()) {
    errors.thumbnailImageUrl = "Thumbnail image URL is required.";
  } else if (!isValidHttpUrl(values.thumbnailImageUrl.trim())) {
    errors.thumbnailImageUrl =
      "Please enter a valid http:// or https:// image URL.";
  }
  if (!values.location.trim()) {
    errors.location = "Location is required.";
  }
  if (!values.eventDate) {
    errors.eventDate = "Event date is required.";
  } else if (!eventDate) {
    errors.eventDate = "Please choose a valid date.";
  } else if (eventDate.getTime() <= today.getTime()) {
    errors.eventDate = "Event date must be in the future.";
  }

  return errors;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs font-medium text-red-600">{message}</p>;
}

function LoadingSkeleton() {
  return (
    <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-3xl border border-green-100/80 bg-white shadow-sm"
        >
          <div className="h-48 animate-pulse bg-green-100/70" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-2/3 animate-pulse rounded-full bg-slate-200" />
            <div className="h-4 w-full animate-pulse rounded-full bg-slate-100" />
            <div className="h-4 w-5/6 animate-pulse rounded-full bg-slate-100" />
            <div className="h-10 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ManageEventsPage() {
  const router = useRouter();
  const toast = useToast();
  const { data: session, isPending: isSessionLoading } =
    authClient.useSession();

  const [events, setEvents] = useState<IEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const [editingEvent, setEditingEvent] = useState<IEvent | null>(null);
  const [editValues, setEditValues] = useState<EventFormValues>(EMPTY_VALUES);
  const [editErrors, setEditErrors] = useState<EventFormErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [minDate, setMinDate] = useState("");

  const loadMyEvents = useCallback(async () => {
    try {
      const token = await getTokenFromClient();

      if (!token) {
        setErrorMessage("Your session has expired. Please log in again.");
        router.replace("/login?next=/manage-events");
        return;
      }

      const response = await fetch(`${BACKEND_URL}/my-events`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      if (response.status === 401) {
        setErrorMessage("Your session has expired. Please log in again.");
        router.replace("/login?next=/manage-events");
        return;
      }

      if (!response.ok) {
        let message = "Could not load your events. Please try again.";
        try {
          const data = await response.json();
          if (typeof data?.message === "string") message = data.message;
        } catch {
          // Keep the fallback message when the backend has no JSON body.
        }
        throw new Error(message);
      }

      const data = (await response.json()) as IEvent[];
      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not load your events. Please try again.";
      setErrorMessage(message);
      toast.error("Could not load events", message);
    } finally {
      setIsLoading(false);
    }
  }, [router, toast]);

  useEffect(() => {
    if (isSessionLoading) return;

    if (!session?.user) {
      router.replace("/login?next=/manage-events");
      return;
    }

    async function load() {
      await loadMyEvents();
    }

    load();
  }, [isSessionLoading, session, router, loadMyEvents]);

  const retryLoad = () => {
    setIsLoading(true);
    setErrorMessage("");
    void loadMyEvents();
  };

  const openEditModal = (event: IEvent) => {
    setEditingEvent(event);
    setEditValues(getEventFormValues(event));
    setEditErrors({});
    setMinDate(getTomorrowDateInputValue());
  };

  const closeEditModal = () => {
    if (isSaving) return;
    setEditingEvent(null);
    setEditErrors({});
  };

  const updateEditField = (field: EventField, value: string) => {
    setEditValues((current) => ({ ...current, [field]: value }));
    setEditErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSaveEdit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
    if (!editingEvent) return;

    const eventId = getEventId(editingEvent);
    const nextErrors = validateEventValues(editValues);

    if (Object.keys(nextErrors).length > 0) {
      setEditErrors(nextErrors);
      toast.error(
        "Invalid event details",
        "Please fix the highlighted fields before saving.",
      );
      return;
    }

    setIsSaving(true);

    try {
      const token = await getTokenFromClient();

      if (!token) {
        toast.error("Session expired", "Please log in again to update events.");
        router.replace("/login?next=/manage-events");
        return;
      }

      const payload = {
        title: editValues.title.trim(),
        description: editValues.description.trim(),
        eventType: editValues.eventType,
        thumbnailImageUrl: editValues.thumbnailImageUrl.trim(),
        location: editValues.location.trim(),
        eventDate: editValues.eventDate,
      };

      const response = await fetch(
        `${BACKEND_URL}/upcoming-events/${encodeURIComponent(eventId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );

      if (response.status === 401) {
        toast.error("Session expired", "Please log in again to update events.");
        router.replace("/login?next=/manage-events");
        return;
      }

      if (!response.ok) {
        let message = "Could not update this event. Please try again.";
        try {
          const data = await response.json();
          if (typeof data?.message === "string") message = data.message;
        } catch {
          // Keep the fallback message when the backend has no JSON body.
        }
        throw new Error(message);
      }

      setEvents((current) =>
        current.map((item) =>
          getEventId(item) === eventId ? { ...item, ...payload } : item,
        ),
      );
      setEditingEvent(null);
      toast.success("Event updated", "Your changes have been saved.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not update this event. Please try again.";
      toast.error("Update failed", message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (event: IEvent) => {
    const eventId = getEventId(event);
    if (!eventId) return;

    setDeletingId(eventId);

    try {
      const token = await getTokenFromClient();

      if (!token) {
        toast.error("Session expired", "Please log in again to delete events.");
        router.replace("/login?next=/manage-events");
        return;
      }

      const response = await fetch(
        `${BACKEND_URL}/upcoming-events/${encodeURIComponent(eventId)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.status === 401) {
        toast.error("Session expired", "Please log in again to delete events.");
        router.replace("/login?next=/manage-events");
        return;
      }

      if (!response.ok) {
        let message = "Could not delete this event. Please try again.";
        try {
          const data = await response.json();
          if (typeof data?.message === "string") message = data.message;
        } catch {
          // Keep the fallback message when the backend has no JSON body.
        }
        throw new Error(message);
      }

      setEvents((current) =>
        current.filter((item) => getEventId(item) !== eventId),
      );
      setConfirmDeleteId("");
      toast.success("Event deleted", "The event has been removed.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not delete this event. Please try again.";
      toast.error("Delete failed", message);
    } finally {
      setDeletingId("");
    }
  };

  if (isSessionLoading || !session?.user) {
    return (
      <main className="flex flex-1 items-center justify-center bg-[#f6fbf7] px-4 py-24">
        <div
          role="status"
          className="flex flex-col items-center gap-4 text-center"
        >
          <Loader2 className="size-8 animate-spin text-green-600" />
          <p className="text-lg font-bold text-slate-900">
            {isSessionLoading
              ? "Checking your session..."
              : "Redirecting to login..."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex-1 overflow-hidden bg-[#f6fbf7] pb-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-green-200/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -left-32 size-96 rounded-full bg-emerald-100/60 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-900 via-green-800 to-emerald-700 px-6 py-10 text-white shadow-xl shadow-green-900/15 sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-lime-300/20 blur-3xl"
          />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wider uppercase backdrop-blur-sm">
                <CalendarCheck className="size-3.5" />
                Host Dashboard
              </span>
              <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
                Manage your events
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
                Update details, keep dates current, or remove events you no
                longer plan to host. Only you can edit or delete events you
                created.
              </p>
            </div>

            <Link
              href="/create-event"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-green-700 shadow-lg transition hover:bg-green-50"
            >
              <PlusCircle className="size-4" />
              Create New Event
            </Link>
          </div>
        </section>

        <section aria-label="My events" className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                My created events
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {isLoading
                  ? "Loading your events..."
                  : `${events.length} ${events.length === 1 ? "event" : "events"} created`}
              </p>
            </div>
            <Link
              href="/upcoming-events"
              className="inline-flex items-center gap-2 rounded-xl border border-green-200 bg-white px-5 py-2.5 text-sm font-semibold text-green-700 shadow-sm transition hover:bg-green-50"
            >
              <Sprout className="size-4" />
              View All Events
            </Link>
          </div>

          {isLoading ? (
            <LoadingSkeleton />
          ) : errorMessage ? (
            <div
              role="alert"
              className="mt-6 flex flex-col items-center rounded-3xl border border-red-100 bg-white px-6 py-14 text-center shadow-sm"
            >
              <div className="flex size-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                <AlertCircle className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Could not load your events
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={retryLoad}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
              >
                Try Again
              </button>
            </div>
          ) : events.length === 0 ? (
            <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-green-200 bg-white px-6 py-14 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-green-50 text-green-600">
                <CalendarCheck className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                You haven&apos;t created any events yet
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                Bring your community together by organizing a cleanup,
                plantation drive, donation campaign, or meetup.
              </p>
              <Link
                href="/create-event"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
              >
                <PlusCircle className="size-4" />
                Create Your First Event
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
              {events.map((event, index) => {
                const eventId = getEventId(event);
                const category = getEventType(event);
                const categoryStyle =
                  CATEGORY_STYLES[category] ?? "bg-slate-100 text-slate-700";
                const thumbnail = getEventThumbnail(event);
                const dateValue = getEventDateValue(event);
                const backgroundImage = thumbnail
                  ? `linear-gradient(135deg, rgba(5, 46, 22, 0.55), rgba(22, 163, 74, 0.15)), url("${thumbnail}")`
                  : "linear-gradient(135deg, #14532d, #059669)";
                const isDeleting = deletingId === eventId;
                const isConfirmingDelete = confirmDeleteId === eventId;

                return (
                  <article
                    key={eventId || `${event.title}-${index}`}
                    className="flex h-full flex-col overflow-hidden rounded-3xl border border-green-100/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/10"
                  >
                    <div
                      role="img"
                      aria-label={`${event.title} thumbnail`}
                      className="relative h-48 overflow-hidden bg-green-800"
                      style={{
                        backgroundImage,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                    >
                      <span
                        className={`absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${categoryStyle}`}
                      >
                        {category}
                      </span>
                      <span className="absolute top-4 right-4 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-bold text-green-700 shadow-sm">
                        Your Event
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-lg font-bold tracking-tight text-slate-900">
                        {event.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                        {event.description}
                      </p>

                      <div className="mt-4 space-y-2 text-sm text-slate-600">
                        <div className="flex items-start gap-2">
                          <CalendarDays className="mt-0.5 size-4 shrink-0 text-green-600" />
                          <span>{formatEventDate(dateValue)}</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-green-600" />
                          <span>{event.location}</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Tag className="mt-0.5 size-4 shrink-0 text-green-600" />
                          <span>{category}</span>
                        </div>
                      </div>

                      <div className="mt-auto space-y-3 border-t border-slate-100 pt-4">
                        {isConfirmingDelete ? (
                          <div className="rounded-2xl border border-red-200 bg-red-50/60 p-3">
                            <p className="text-xs font-semibold text-red-700">
                              Delete this event permanently? Joined records
                              will also be removed.
                            </p>
                            <div className="mt-3 grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId("")}
                                disabled={isDeleting}
                                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(event)}
                                disabled={isDeleting}
                                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
                              >
                                {isDeleting ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="size-3.5" />
                                )}
                                {isDeleting ? "Deleting..." : "Yes, Delete"}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="grid grid-cols-2 gap-2">
                              <Link
                                href={`/upcoming-events/${eventId}`}
                                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-3 text-xs font-semibold text-green-700 transition hover:bg-green-100"
                              >
                                <Sprout className="size-3.5" />
                                View
                              </Link>
                              <button
                                type="button"
                                onClick={() => openEditModal(event)}
                                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-green-700"
                              >
                                <Pencil className="size-3.5" />
                                Edit
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(eventId)}
                              className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 className="size-3.5" />
                              Delete Event
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {editingEvent ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-event-title"
          className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm sm:p-8"
        >
          <div className="my-auto w-full max-w-2xl rounded-3xl border border-green-100 bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-start gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white shadow-lg shadow-green-600/20">
                  <Pencil className="size-5" />
                </div>
                <div>
                  <h2
                    id="edit-event-title"
                    className="text-xl font-bold tracking-tight text-slate-900"
                  >
                    Edit event
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Update the details below. The event date must stay in the
                    future.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Close edit form"
                disabled={isSaving}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-60"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} noValidate className="mt-6 space-y-5">
              <div>
                <label htmlFor="edit-title" className={labelClassName}>
                  Event Title <span className="text-green-600">*</span>
                </label>
                <input
                  id="edit-title"
                  name="title"
                  type="text"
                  required
                  maxLength={120}
                  value={editValues.title}
                  onChange={(event) =>
                    updateEditField("title", event.target.value)
                  }
                  aria-invalid={Boolean(editErrors.title)}
                  className={`${inputClassName} mt-2`}
                />
                <FieldError message={editErrors.title} />
              </div>

              <div>
                <label htmlFor="edit-description" className={labelClassName}>
                  Description <span className="text-green-600">*</span>
                </label>
                <textarea
                  id="edit-description"
                  name="description"
                  required
                  rows={4}
                  maxLength={1000}
                  value={editValues.description}
                  onChange={(event) =>
                    updateEditField("description", event.target.value)
                  }
                  aria-invalid={Boolean(editErrors.description)}
                  className={`${inputClassName} mt-2 resize-y`}
                />
                <FieldError message={editErrors.description} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-eventType" className={labelClassName}>
                    Event Type <span className="text-green-600">*</span>
                  </label>
                  <select
                    id="edit-eventType"
                    name="eventType"
                    required
                    value={editValues.eventType}
                    onChange={(event) =>
                      updateEditField("eventType", event.target.value)
                    }
                    aria-invalid={Boolean(editErrors.eventType)}
                    className={`${inputClassName} mt-2 cursor-pointer`}
                  >
                    <option value="" disabled>
                      Select an event type
                    </option>
                    {Array.from(
                      new Set<string>([...EVENT_TYPES, editValues.eventType]),
                    )
                      .filter(Boolean)
                      .map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                  </select>
                  <FieldError message={editErrors.eventType} />
                </div>

                <div>
                  <label htmlFor="edit-eventDate" className={labelClassName}>
                    Event Date <span className="text-green-600">*</span>
                  </label>
                  <input
                    id="edit-eventDate"
                    name="eventDate"
                    type="date"
                    required
                    min={minDate || getTomorrowDateInputValue()}
                    value={editValues.eventDate}
                    onFocus={() =>
                      setMinDate((current) =>
                        current ? current : getTomorrowDateInputValue(),
                      )
                    }
                    onChange={(event) =>
                      updateEditField("eventDate", event.target.value)
                    }
                    aria-invalid={Boolean(editErrors.eventDate)}
                    className={`${inputClassName} mt-2`}
                  />
                  <FieldError message={editErrors.eventDate} />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-thumbnailImageUrl"
                  className={labelClassName}
                >
                  Thumbnail Image URL <span className="text-green-600">*</span>
                </label>
                <input
                  id="edit-thumbnailImageUrl"
                  name="thumbnailImageUrl"
                  type="url"
                  required
                  value={editValues.thumbnailImageUrl}
                  onChange={(event) =>
                    updateEditField("thumbnailImageUrl", event.target.value)
                  }
                  aria-invalid={Boolean(editErrors.thumbnailImageUrl)}
                  className={`${inputClassName} mt-2`}
                />
                <FieldError message={editErrors.thumbnailImageUrl} />
              </div>

              <div>
                <label htmlFor="edit-location" className={labelClassName}>
                  Location <span className="text-green-600">*</span>
                </label>
                <input
                  id="edit-location"
                  name="location"
                  type="text"
                  required
                  value={editValues.location}
                  onChange={(event) =>
                    updateEditField("location", event.target.value)
                  }
                  aria-invalid={Boolean(editErrors.location)}
                  className={`${inputClassName} mt-2`}
                />
                <FieldError message={editErrors.location} />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={isSaving}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-green-600 px-6 text-sm font-semibold text-white shadow-lg shadow-green-600/20 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
}
