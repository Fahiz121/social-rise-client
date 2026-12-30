import { Suspense } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  MapPin,
  PlusCircle,
  Sprout,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { IEvent } from "@/lib/types";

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

function formatEventDate(value?: string) {
  if (!value) {
    return { full: "Date to be announced", short: "TBA" };
  }

  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = isDateOnly ? new Date(`${value}T00:00:00`) : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { full: value, short: value.slice(0, 10) };
  }

  const fullOptions: Intl.DateTimeFormatOptions = {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  };

  if (!isDateOnly) {
    fullOptions.hour = "numeric";
    fullOptions.minute = "2-digit";
  }

  const full = new Intl.DateTimeFormat("en-US", fullOptions).format(date);

  const short = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);

  return { full, short };
}

function EventCard({ event }: { event: IEvent }) {
  const category =
    event.eventType ?? event.category ?? event.event_type ?? "Other";
  const categoryStyle =
    CATEGORY_STYLES[category] ?? "bg-slate-100 text-slate-700";
  const thumbnail =
    event.thumbnailImageUrl ??
    event.thumbnailImage ??
    event.thumbnail_image_url ??
    event.image;
  const dateValue = event.eventDate ?? event.date ?? event.event_date;
  const { full: fullDate, short: shortDate } = formatEventDate(dateValue);

  const backgroundImage = thumbnail
    ? `linear-gradient(135deg, rgba(5, 46, 22, 0.55), rgba(22, 163, 74, 0.15)), url("${thumbnail}")`
    : "linear-gradient(135deg, #14532d, #059669)";

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-green-100/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/10">
      <div
        role="img"
        aria-label={`${event.title} thumbnail`}
        className="relative h-52 overflow-hidden bg-green-800"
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

        <span className="absolute top-4 right-4 rounded-xl bg-white/95 px-3 py-2 text-center text-xs font-bold text-slate-900 shadow-sm backdrop-blur-sm">
          {shortDate}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold tracking-tight text-slate-900">
          {event.title}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {event.description}
        </p>

        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <div className="flex items-start gap-2">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-green-600" />
            <span>{fullDate}</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-green-600" />
            <span>{event.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="size-4 shrink-0 text-green-600" />
            <span>Open to everyone</span>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="text-xs font-semibold tracking-wide text-green-700 uppercase">
            Community Event
          </span>
          <Link href={`/upcoming-events/${event._id}`}>
            <Button className="h-10 gap-2 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-green-700 hover:shadow-md active:translate-y-0">
              <Sprout className="size-4" />
              View Event
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}

function EventsSkeleton() {
  return (
    <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-3xl border border-green-100/80 bg-white shadow-sm"
        >
          <div className="h-52 animate-pulse bg-green-100/70" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-2/3 animate-pulse rounded-full bg-slate-200" />
            <div className="h-4 w-full animate-pulse rounded-full bg-slate-100" />
            <div className="h-4 w-5/6 animate-pulse rounded-full bg-slate-100" />
            <div className="mt-4 h-4 w-1/2 animate-pulse rounded-full bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function UpcomingEventsList() {
  let data: IEvent[] = [];
  let errorMessage = "";

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/upcoming-events`, {
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }

    data = (await res.json()) as IEvent[];
  } catch {
    errorMessage = "Could not load upcoming events. Please try again later.";
  }

  if (errorMessage) {
    return (
      <div
        role="alert"
        className="mt-6 flex flex-col items-center rounded-3xl border border-red-100 bg-white px-6 py-14 text-center shadow-sm"
      >
        <div className="flex size-14 items-center justify-center rounded-full bg-red-50 text-red-500">
          <AlertCircle className="size-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-900">
          Events are unavailable
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          {errorMessage}
        </p>
      </div>
    );
  }

  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-green-200 bg-white px-6 py-14 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-green-50 text-green-600">
          <Sprout className="size-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-900">
          No upcoming events yet
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          Be the first to bring people together by creating a community event.
        </p>
        <Link
          href="/create-event"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
        >
          <PlusCircle className="size-4" />
          Create an Event
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Explore events
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {data.length} upcoming {data.length === 1 ? "event" : "events"}{" "}
            ready for you to join
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((event, index) => (
          <EventCard
            key={event.id ?? event._id ?? `${event.title}-${index}`}
            event={event}
          />
        ))}
      </div>
    </>
  );
}

export default function UpcomingEventsPage() {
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
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-900 via-green-800 to-emerald-700 px-6 py-10 text-white shadow-xl shadow-green-900/15 sm:px-10 sm:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-lime-300/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-1/3 size-72 rounded-full bg-emerald-400/20 blur-3xl"
          />

          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wider uppercase backdrop-blur-sm">
              <Sprout className="size-3.5" />
              Upcoming Events
            </span>

            <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              Find your next chance to{" "}
              <span className="text-green-300">make an impact.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              Explore cleanups, plantation drives, donation campaigns, and
              community gatherings happening near you. Every small action adds
              up.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 font-medium text-white/90 backdrop-blur-sm">
                <CalendarDays className="size-4 text-green-300" />
                Always something ahead
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 font-medium text-white/90 backdrop-blur-sm">
                <Users className="size-4 text-green-300" />
                Open to everyone
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 font-medium text-white/90 backdrop-blur-sm">
                <MapPin className="size-4 text-green-300" />
                Local & nearby
              </span>
            </div>
          </div>
        </section>

        <section aria-label="Upcoming events list">
          <Suspense fallback={<EventsSkeleton />}>
            <UpcomingEventsList />
          </Suspense>
        </section>

        <section className="mt-12 overflow-hidden rounded-3xl bg-green-600 px-6 py-9 text-white shadow-xl shadow-green-600/20 sm:px-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Have an idea for your community?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                Organize your own cleanup, plantation, donation drive, or
                community meetup and invite others to join.
              </p>
            </div>

            <Link
              href="/create-event"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-green-700 shadow-lg transition hover:bg-green-50"
            >
              <PlusCircle className="size-4" />
              Create an Event
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
