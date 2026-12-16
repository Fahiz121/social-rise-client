"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Loader2,
  LogIn,
  MapPin,
  Pencil,
  Sprout,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import getTokenFromClient from "@/lib/getTokenFromClient";
import { useToast } from "@/components/ui/toast";
import type {
  EventField,
  EventFormValues,
  IEvent,
  IJoinedEvent,
  Notice,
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

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return formatDateInputValue(date);
}

function formatEventDate(value?: string) {
  if (!value) {
    return "Date to be announced";
  }

  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = isDateOnly ? new Date(`${value}T00:00:00`) : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  };

  if (!isDateOnly) {
    options.hour = "numeric";
    options.minute = "2-digit";
  }

  return new Intl.DateTimeFormat("en-US", options).format(date);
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

function validateEventInput(values: EventFormValues) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const eventDate = parseDateInput(values.eventDate);

  return Boolean(
    values.title.trim() &&
      values.description.trim() &&
      EVENT_TYPES.includes(values.eventType as (typeof EVENT_TYPES)[number]) &&
      values.location.trim() &&
      isValidHttpUrl(values.thumbnailImageUrl.trim()) &&
      eventDate &&
      eventDate.getTime() > today.getTime(),
  );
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

function NoticeBanner({ notice }: { notice: Notice | null }) {
  if (!notice) return null;

  if (notice.type === "success") {
    return (
      <div
        role="status"
        className="mt-6 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 px-4 py-3.5 text-sm text-green-800"
      >
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-600" />
        <p className="font-medium">{notice.message}</p>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700"
    >
      <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-500" />
      <p className="font-medium">{notice.message}</p>
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="mt-6 overflow-hidden rounded-3xl border border-green-100/80 bg-white shadow-sm">
      <div className="h-72 animate-pulse bg-green-100/70 sm:h-96" />
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded-full bg-slate-200" />
          <div className="h-4 w-full animate-pulse rounded-full bg-slate-100" />
          <div className="h-4 w-5/6 animate-pulse rounded-full bg-slate-100" />
          <div className="h-4 w-4/6 animate-pulse rounded-full bg-slate-100" />
        </div>
        <div className="h-56 animate-pulse rounded-2xl bg-green-50" />
      </div>
    </div>
  );
}

function EventDetailsContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { data: session, isPending: isSessionLoading } =
    authClient.useSession();
  const currentUser = session?.user;

  const [event, setEvent] = useState<IEvent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);

  const [editValues, setEditValues] = useState<EventFormValues>(EMPTY_VALUES);
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isJoining, setIsJoining] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);

  const isOwner = Boolean(
    event?.creatorEmail &&
      currentUser?.email &&
      event.creatorEmail.toLowerCase() === currentUser.email.toLowerCase(),
  );
  const isJoined = Boolean(currentUser?.email) && hasJoined;

  useEffect(() => {
    if (!id) return;

    let ignore = false;

    async function loadEvent() {
      setIsLoading(true);
      setLoadError("");

      try {
        const response = await fetch(
          `${BACKEND_URL}/upcoming-events/${encodeURIComponent(id)}`,
          { cache: "no-store" },
        );

        if (response.status === 404) {
          throw new Error("This event could not be found.");
        }

        if (!response.ok) {
          throw new Error("Could not load this event. Please try again later.");
        }

        const data = (await response.json()) as IEvent;
        if (!ignore) {
          setEvent(data);
          setEditValues(getEventFormValues(data));
        }
      } catch (error) {
        if (!ignore) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load this event. Please try again later.",
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadEvent();

    return () => {
      ignore = true;
    };
  }, [id]);

  useEffect(() => {
    if (!id || !currentUser?.email) {
      return;
    }

    let ignore = false;

    async function checkJoinedStatus() {
      try {
        const token = await getTokenFromClient();
        if (!token) return;

        const response = await fetch(`${BACKEND_URL}/joined-events`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (!response.ok) return;

        const joined = (await response.json()) as IJoinedEvent[];
        if (!ignore && Array.isArray(joined)) {
          setHasJoined(
            joined.some(
              (item) =>
                item.eventId === id ||
                String(item.event?._id ?? "") === String(id),
            ),
          );
        }
      } catch {
        // Joining status is a nice-to-have enhancement; ignore failures.
      }
    }

    checkJoinedStatus();

    return () => {
      ignore = true;
    };
  }, [id, currentUser?.email]);

  const updateEditField = (field: EventField, value: string) => {
    setEditValues((current) => ({ ...current, [field]: value }));
  };

  const startEditing = () => {
    if (!event) return;
    setEditValues(getEventFormValues(event));
    setNotice(null);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setNotice(null);
  };

  const handleUpdate = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();

    if (!validateEventInput(editValues)) {
      const invalidMessage =
        "Please complete every field and choose a future event date.";
      setNotice({ type: "error", message: invalidMessage });
      toast.error("Invalid event details", invalidMessage);
      return;
    }

    setIsUpdating(true);
    setNotice(null);

    try {
      const token = await getTokenFromClient();

      if (!token) {
        const sessionMessage =
          "Your session has expired. Please log in again.";
        toast.error("Session expired", sessionMessage);
        router.replace(`/login?next=/upcoming-events/${id}`);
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
        `${BACKEND_URL}/upcoming-events/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        let errorMessage = "Could not update this event. Please try again.";

        try {
          const data = await response.json();
          if (typeof data?.message === "string") {
            errorMessage = data.message;
          }
        } catch {
          // Keep the fallback message when the backend has no JSON body.
        }

        throw new Error(errorMessage);
      }

      setEvent((current) =>
        current ? { ...current, ...payload } : current,
      );
      setEditValues(payload);
      setIsEditing(false);
      setNotice({ type: "success", message: "Event updated successfully." });
      toast.success("Event updated", "Your changes have been saved.");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Could not update this event. Please try again.";
      setNotice({ type: "error", message: errorMessage });
      toast.error("Update failed", errorMessage);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setNotice(null);

    try {
      const token = await getTokenFromClient();

      if (!token) {
        setIsDeleting(false);
        toast.error("Session expired", "Please log in again to delete this event.");
        router.replace(`/login?next=/upcoming-events/${id}`);
        return;
      }

      const response = await fetch(
        `${BACKEND_URL}/upcoming-events/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!response.ok) {
        let errorMessage = "Could not delete this event. Please try again.";

        try {
          const data = await response.json();
          if (typeof data?.message === "string") {
            errorMessage = data.message;
          }
        } catch {
          // Keep the fallback message when the backend has no JSON body.
        }

        throw new Error(errorMessage);
      }

      toast.success("Event deleted", "The event has been removed.");
      router.push("/upcoming-events");
      router.refresh();
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Could not delete this event. Please try again.";
      setNotice({ type: "error", message: errorMessage });
      toast.error("Delete failed", errorMessage);
      setIsDeleting(false);
    }
  };

  const handleJoin = async () => {
    if (!currentUser?.email) {
      router.push(`/login?next=/upcoming-events/${id}`);
      return;
    }

    setIsJoining(true);
    setNotice(null);

    try {
      const token = await getTokenFromClient();

      if (!token) {
        toast.error(
          "Session expired",
          "Please log in again to join this event.",
        );
        router.replace(`/login?next=/upcoming-events/${id}`);
        return;
      }

      const response = await fetch(
        `${BACKEND_URL}/upcoming-events/${encodeURIComponent(id)}/join`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.status === 409) {
        setHasJoined(true);
        setNotice({
          type: "success",
          message: "You have already joined this event.",
        });
        toast.info(
          "Already joined",
          "You are already on the list for this event.",
        );
        return;
      }

      if (!response.ok) {
        let errorMessage = "Could not join this event. Please try again.";

        try {
          const data = await response.json();
          if (typeof data?.message === "string") {
            errorMessage = data.message;
          }
        } catch {
          // Keep the fallback message when the backend has no JSON body.
        }

        throw new Error(errorMessage);
      }

      setHasJoined(true);
      setNotice({
        type: "success",
        message: "You joined this event. Your spot has been saved.",
      });
      toast.success("You're in!", "Your spot has been saved.");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Could not join this event. Please try again.";
      setNotice({ type: "error", message: errorMessage });
      toast.error("Join failed", errorMessage);
    } finally {
      setIsJoining(false);
    }
  };

  const category = event ? getEventType(event) : "Other";
  const categoryStyle =
    CATEGORY_STYLES[category] ?? "bg-slate-100 text-slate-700";
  const thumbnail = event ? getEventThumbnail(event) : undefined;
  const dateValue = event ? getEventDateValue(event) : undefined;
  const backgroundImage = thumbnail
    ? `linear-gradient(135deg, rgba(5, 46, 22, 0.55), rgba(22, 163, 74, 0.15)), url("${thumbnail}")`
    : "linear-gradient(135deg, #14532d, #059669)";
  const eventTypeOptions = Array.from(
    new Set<string>([...EVENT_TYPES, category]),
  );
  const minDate = getTomorrowDateInputValue();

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

      <div className="relative mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <Link
          href="/upcoming-events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-800"
        >
          <ArrowLeft className="size-4" />
          Back to Upcoming Events
        </Link>

        {isLoading ? (
          <DetailsSkeleton />
        ) : loadError || !event ? (
          <div
            role="alert"
            className="mt-6 flex flex-col items-center rounded-3xl border border-red-100 bg-white px-6 py-14 text-center shadow-sm"
          >
            <div className="flex size-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertCircle className="size-6" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-slate-900">
              Event unavailable
            </h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
              {loadError}
            </p>
            <Link
              href="/upcoming-events"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
            >
              <ArrowLeft className="size-4" />
              Back to Upcoming Events
            </Link>
          </div>
        ) : (
          <>
            <NoticeBanner notice={notice} />

            <article className="mt-6 overflow-hidden rounded-3xl border border-green-100/80 bg-white shadow-xl shadow-green-900/5">
              <div
                role="img"
                aria-label={`${event.title} thumbnail`}
                className="relative h-72 bg-green-800 sm:h-96"
                style={{
                  backgroundImage,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent" />

                <span
                  className={`absolute top-5 left-5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-sm ${categoryStyle}`}
                >
                  {category}
                </span>

                <div className="absolute right-5 bottom-5 left-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold tracking-wider text-white/80 uppercase">
                      Community Event
                    </p>
                    <h1 className="mt-1 max-w-3xl text-3xl leading-tight font-bold tracking-tight text-white sm:text-4xl">
                      {event.title}
                    </h1>
                  </div>
                </div>
              </div>

              <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.5fr_1fr]">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    About this event
                  </h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
                    {event.description}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                      <Sprout className="size-3.5" />
                      {category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      <Users className="size-3.5" />
                      Open to everyone
                    </span>
                  </div>
                </div>

                <aside className="space-y-4">
                  {isSessionLoading ? (
                    <div className="rounded-2xl border border-green-200 bg-white p-6 text-center shadow-sm">
                      <Loader2 className="mx-auto size-6 animate-spin text-green-600" />
                      <p className="mt-2 text-sm text-slate-500">
                        Checking your session...
                      </p>
                    </div>
                  ) : !currentUser ? (
                    <div className="rounded-2xl border border-green-200 bg-white p-5 shadow-sm">
                      <h2 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
                        Join this event
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Log in to your Social Rise account to reserve your
                        spot.
                      </p>
                      <Link
                        href={`/login?next=/upcoming-events/${id}`}
                        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
                      >
                        <LogIn className="size-4" />
                        Log in to Join
                      </Link>
                      <p className="mt-3 text-center text-xs text-slate-500">
                        New to Social Rise?{" "}
                        <Link
                          href="/signup"
                          className="font-semibold text-green-700 hover:text-green-800"
                        >
                          Create an account
                        </Link>
                      </p>
                    </div>
                  ) : isJoined ? (
                    <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-center">
                      <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-green-600 text-white shadow-md shadow-green-600/20">
                        <CheckCircle2 className="size-6" />
                      </div>
                      <h2 className="mt-3 text-lg font-bold text-slate-900">
                        You are in!
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        Your spot has been saved. We cannot wait to see you
                        there.
                      </p>
                      <Link
                        href="/joined-events"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
                      >
                        <Users className="size-4" />
                        View Joined Events
                      </Link>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-green-200 bg-white p-5 shadow-sm">
                      <h2 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
                        Join this event
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        You are joining as{" "}
                        <span className="font-semibold text-slate-700">
                          {currentUser.name || currentUser.email}
                        </span>
                        .
                      </p>

                      <Button
                        type="button"
                        onClick={handleJoin}
                        disabled={isJoining}
                        className="mt-4 h-11 w-full rounded-xl bg-green-600 px-5 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {isJoining ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            Joining...
                          </>
                        ) : (
                          <>
                            <Users className="size-4" />
                            Join Event
                          </>
                        )}
                      </Button>
                    </div>
                  )}

                  <div className="rounded-2xl border border-green-100 bg-green-50/60 p-5">
                    <h2 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
                      Event information
                    </h2>

                    <dl className="mt-4 space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">
                          <CalendarDays className="size-5" />
                        </div>
                        <div>
                          <dt className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                            Date
                          </dt>
                          <dd className="mt-0.5 text-sm font-semibold text-slate-800">
                            {formatEventDate(dateValue)}
                          </dd>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">
                          <MapPin className="size-5" />
                        </div>
                        <div>
                          <dt className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                            Location
                          </dt>
                          <dd className="mt-0.5 text-sm font-semibold text-slate-800">
                            {event.location}
                          </dd>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">
                          <Tag className="size-5" />
                        </div>
                        <div>
                          <dt className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                            Event type
                          </dt>
                          <dd className="mt-0.5 text-sm font-semibold text-slate-800">
                            {category}
                          </dd>
                        </div>
                      </div>
                    </dl>

                    <Link
                      href="/upcoming-events"
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-800"
                    >
                      <ArrowLeft className="size-4" />
                      Back to all events
                    </Link>
                  </div>
                </aside>
              </div>
            </article>

            {isOwner && (
            <section className="mt-8 rounded-3xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start gap-3 border-b border-slate-100 pb-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <Pencil className="size-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Manage event
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Update the event information or remove it from the listing.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                    <div>
                      <p className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                        <Pencil className="size-4 text-green-600" />
                        Edit event details
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Change the title, description, date, or location.
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={isEditing ? cancelEditing : startEditing}
                      className={
                        isEditing
                          ? "h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                          : "h-9 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700"
                      }
                    >
                      {isEditing ? "Cancel" : "Edit Event"}
                    </Button>
                  </div>

                  {isEditing && (
                    <form
                      onSubmit={handleUpdate}
                      className="grid gap-5 border-t border-slate-100 p-5 sm:grid-cols-2"
                    >
                      <div className="sm:col-span-2">
                        <label htmlFor="title" className={labelClassName}>
                          Event Title <span className="text-green-600">*</span>
                        </label>
                        <input
                          id="title"
                          name="title"
                          type="text"
                          required
                          maxLength={120}
                          value={editValues.title}
                          onChange={(changeEvent) =>
                            updateEditField("title", changeEvent.target.value)
                          }
                          className={`${inputClassName} mt-2`}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="description"
                          className={labelClassName}
                        >
                          Description <span className="text-green-600">*</span>
                        </label>
                        <textarea
                          id="description"
                          name="description"
                          required
                          rows={4}
                          maxLength={1000}
                          value={editValues.description}
                          onChange={(changeEvent) =>
                            updateEditField(
                              "description",
                              changeEvent.target.value,
                            )
                          }
                          className={`${inputClassName} mt-2 resize-y`}
                        />
                      </div>

                      <div>
                        <label htmlFor="eventType" className={labelClassName}>
                          Event Type <span className="text-green-600">*</span>
                        </label>
                        <select
                          id="eventType"
                          name="eventType"
                          required
                          value={editValues.eventType}
                          onChange={(changeEvent) =>
                            updateEditField(
                              "eventType",
                              changeEvent.target.value,
                            )
                          }
                          className={`${inputClassName} mt-2 cursor-pointer`}
                        >
                          {eventTypeOptions.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="eventDate" className={labelClassName}>
                          Event Date <span className="text-green-600">*</span>
                        </label>
                        <input
                          id="eventDate"
                          name="eventDate"
                          type="date"
                          required
                          min={minDate}
                          value={editValues.eventDate}
                          onChange={(changeEvent) =>
                            updateEditField(
                              "eventDate",
                              changeEvent.target.value,
                            )
                          }
                          className={`${inputClassName} mt-2`}
                        />
                        <p className="mt-1.5 text-xs text-slate-500">
                          The date must be in the future.
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="thumbnailImageUrl"
                          className={labelClassName}
                        >
                          Thumbnail Image URL{" "}
                          <span className="text-green-600">*</span>
                        </label>
                        <input
                          id="thumbnailImageUrl"
                          name="thumbnailImageUrl"
                          type="url"
                          required
                          value={editValues.thumbnailImageUrl}
                          onChange={(changeEvent) =>
                            updateEditField(
                              "thumbnailImageUrl",
                              changeEvent.target.value,
                            )
                          }
                          className={`${inputClassName} mt-2`}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="location" className={labelClassName}>
                          Location <span className="text-green-600">*</span>
                        </label>
                        <input
                          id="location"
                          name="location"
                          type="text"
                          required
                          value={editValues.location}
                          onChange={(changeEvent) =>
                            updateEditField(
                              "location",
                              changeEvent.target.value,
                            )
                          }
                          className={`${inputClassName} mt-2`}
                        />
                      </div>

                      <div className="flex justify-end sm:col-span-2">
                        <Button
                          type="submit"
                          disabled={isUpdating}
                          className="h-11 rounded-xl bg-green-600 px-6 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {isUpdating ? (
                            <>
                              <Loader2 className="size-4 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Pencil className="size-4" />
                              Save Changes
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  )}
                </div>

                <div className="rounded-2xl border border-red-200 bg-red-50/40">
                  <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                    <div>
                      <p className="inline-flex items-center gap-2 text-sm font-semibold text-red-700">
                        <Trash2 className="size-4" />
                        Delete event
                      </p>
                      <p className="mt-1 text-xs text-red-500">
                        Permanently remove this event from the listing.
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={() =>
                        setShowDeleteConfirm((current) => !current)
                      }
                      className="h-9 rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      {showDeleteConfirm ? "Cancel" : "Delete Event"}
                    </Button>
                  </div>

                  {showDeleteConfirm && (
                    <div className="border-t border-red-100 px-5 py-4">
                      <p className="text-sm leading-relaxed text-red-700">
                        Deleting this event is permanent and cannot be undone.
                        The event will be removed from the upcoming events list.
                      </p>
                      <button
                        type="button"
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-md shadow-red-600/20 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {isDeleting ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            Deleting...
                          </>
                        ) : (
                          <>
                            <Trash2 className="size-4" />
                            Yes, delete this event
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function EventDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="relative flex-1 bg-[#f6fbf7] px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <DetailsSkeleton />
          </div>
        </main>
      }
    >
      <EventDetailsContent />
    </Suspense>
  );
}
