"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  Loader2,
  MapPin,
  PlusCircle,
  Sprout,
  Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import getTokenFromClient from "@/lib/getTokenFromClient";
import { useToast } from "@/components/ui/toast";
import type { IEvent, IJoinedEvent } from "@/lib/types";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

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

function getEventType(event?: IEvent) {
  return event?.eventType ?? event?.category ?? event?.event_type ?? "Other";
}

function getEventThumbnail(event?: IEvent) {
  return (
    event?.thumbnailImageUrl ??
    event?.thumbnailImage ??
    event?.thumbnail_image_url ??
    event?.image
  );
}

function getEventDateValue(event?: IEvent) {
  return event?.eventDate ?? event?.date ?? event?.event_date;
}

function formatDateTime(value?: string) {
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

function getTimestamp(value?: string) {
  if (!value) return Number.POSITIVE_INFINITY;
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = isDateOnly ? new Date(`${value}T00:00:00`) : new Date(value);
  const time = date.getTime();
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time;
}

function JoinRequestSkeleton() {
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

function JoinedEventCard({ joined }: { joined: IJoinedEvent }) {
  const event = joined.event;
  const category = getEventType(event);
  const categoryStyle =
    CATEGORY_STYLES[category] ?? "bg-slate-100 text-slate-700";
  const thumbnail = getEventThumbnail(event);
  const eventDate = getEventDateValue(event);
  const eventId = joined.eventId || event?._id;
  const backgroundImage = thumbnail
    ? `linear-gradient(135deg, rgba(5, 46, 22, 0.55), rgba(22, 163, 74, 0.15)), url("${thumbnail}")`
    : "linear-gradient(135deg, #14532d, #059669)";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-green-100/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/10">
      <div
        role="img"
        aria-label={`${event?.title ?? "Event"} thumbnail`}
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
        <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-bold text-green-700 shadow-sm backdrop-blur-sm">
          <CalendarCheck className="size-3.5" />
          Joined
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          {event?.title ?? "Event details unavailable"}
        </h2>

        {event?.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {event.description}
          </p>
        ) : null}

        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <div className="flex items-start gap-2">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-green-600" />
            <span>{formatDateTime(eventDate)}</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-green-600" />
            <span>{event?.location ?? "Location to be announced"}</span>
          </div>
          {joined.joinedAt ? (
            <div className="flex items-start gap-2">
              <Users className="mt-0.5 size-4 shrink-0 text-green-600" />
              <span>Joined on {formatDateTime(joined.joinedAt)}</span>
            </div>
          ) : null}
        </div>

        <div className="mt-auto pt-5">
          {eventId ? (
            <Link
              href={`/upcoming-events/${eventId}`}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
            >
              <Sprout className="size-4" />
              View Event
            </Link>
          ) : (
            <span className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-100 px-4 text-sm font-semibold text-slate-500">
              Event unavailable
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default function JoinedEventsPage() {
  const router = useRouter();
  const toast = useToast();
  const { data: session, isPending: isSessionLoading } =
    authClient.useSession();

  const [joinedEvents, setJoinedEvents] = useState<IJoinedEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadJoinedEvents = useCallback(async () => {
    try {
      const token = await getTokenFromClient();

      if (!token) {
        setErrorMessage("Your session has expired. Please log in again.");
        router.replace("/login?next=/joined-events");
        return;
      }

      const response = await fetch(`${BACKEND_URL}/joined-events`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      if (response.status === 401) {
        setErrorMessage("Your session has expired. Please log in again.");
        router.replace("/login?next=/joined-events");
        return;
      }

      if (!response.ok) {
        let message = "Could not load your joined events. Please try again.";
        try {
          const data = await response.json();
          if (typeof data?.message === "string") message = data.message;
        } catch {
          // Keep the fallback message when the backend has no JSON body.
        }
        throw new Error(message);
      }

      const data = (await response.json()) as IJoinedEvent[];
      const sorted = [...(Array.isArray(data) ? data : [])].sort(
        (a, b) =>
          getTimestamp(getEventDateValue(a.event)) -
          getTimestamp(getEventDateValue(b.event)),
      );

      setJoinedEvents(sorted);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not load your joined events. Please try again.";
      setErrorMessage(message);
      toast.error("Could not load joined events", message);
    } finally {
      setIsLoading(false);
    }
  }, [router, toast]);

  useEffect(() => {
    if (isSessionLoading) return;

    if (!session?.user) {
      router.replace("/login?next=/joined-events");
      return;
    }

    async function load() {
      await loadJoinedEvents();
    }

    load();
  }, [isSessionLoading, session, router, loadJoinedEvents]);

  const retryLoad = () => {
    setIsLoading(true);
    setErrorMessage("");
    void loadJoinedEvents();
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
        <Link
          href="/upcoming-events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-800"
        >
          <ArrowLeft className="size-4" />
          Explore more events
        </Link>

        <section className="mt-5 overflow-hidden rounded-3xl bg-gradient-to-br from-green-900 via-green-800 to-emerald-700 px-6 py-10 text-white shadow-xl shadow-green-900/15 sm:px-10 sm:py-12">
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wider uppercase backdrop-blur-sm">
              <CalendarCheck className="size-3.5" />
              Your Events
            </span>
            <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
              Events you have joined
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              Stay on top of the causes you signed up for. Events are sorted by
              their upcoming date so your next opportunity to help is always
              first.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm font-medium text-white/90 backdrop-blur-sm">
              <Users className="size-4 text-green-300" />
              Joined as {session.user.name || session.user.email}
            </p>
          </div>
        </section>

        <section aria-label="Joined events list" className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                My joined events
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {isLoading
                  ? "Loading your events..."
                  : `${joinedEvents.length} ${joinedEvents.length === 1 ? "event" : "events"} joined`}
              </p>
            </div>
            <Link
              href="/upcoming-events"
              className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
            >
              <PlusCircle className="size-4" />
              Find Events
            </Link>
          </div>

          {isLoading ? (
            <JoinRequestSkeleton />
          ) : errorMessage ? (
            <div
              role="alert"
              className="mt-6 flex flex-col items-center rounded-3xl border border-red-100 bg-white px-6 py-14 text-center shadow-sm"
            >
              <div className="flex size-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                <AlertCircle className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Could not load joined events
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
          ) : joinedEvents.length === 0 ? (
            <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-green-200 bg-white px-6 py-14 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-green-50 text-green-600">
                <CalendarCheck className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                You haven&apos;t joined any events yet
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                Browse upcoming community events and join a cause that matters
                to you.
              </p>
              <Link
                href="/upcoming-events"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
              >
                <Sprout className="size-4" />
                Browse Upcoming Events
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
              {joinedEvents.map((joined, index) => (
                <JoinedEventCard
                  key={joined._id ?? joined.eventId ?? index}
                  joined={joined}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
