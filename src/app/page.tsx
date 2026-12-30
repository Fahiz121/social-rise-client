import { Suspense } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  HeartHandshake,
  Leaf,
  Mail,
  MapPin,
  Megaphone,
  PlusCircle,
  Sparkles,
  Sprout,
  Users,
} from "lucide-react";
import { Banner } from "@/components/Banner";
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

const FEATURES = [
  {
    icon: Sparkles,
    title: "Discover meaningful events",
    description:
      "Browse upcoming cleanups, plantation drives, donation campaigns, and community meetups happening near you.",
  },
  {
    icon: Megaphone,
    title: "Host and manage easily",
    description:
      "Create an event in minutes, keep details up to date, and manage everything you host from one dashboard.",
  },
  {
    icon: HeartHandshake,
    title: "Join with one click",
    description:
      "Reserve your spot at any event and keep all of your joined causes organized and sorted by date.",
  },
  {
    icon: Users,
    title: "Grow together",
    description:
      "Meet neighbors and volunteers who care about the same causes. Small actions add up to real change.",
  },
];

const GALLERY = [
  {
    src: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=80",
    alt: "Volunteers standing together at a community event",
    caption: "Community cleanups",
  },
  {
    src: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=900&q=80",
    alt: "Hands planting a young tree in soil",
    caption: "Tree plantations",
  },
  {
    src: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=80",
    alt: "Donation boxes packed for families in need",
    caption: "Donation drives",
  },
  {
    src: "https://images.unsplash.com/photo-1497486751825-1233686d5d80?auto=format&fit=crop&w=900&q=80",
    alt: "Children learning together in a classroom",
    caption: "Education support",
  },
  {
    src: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=80",
    alt: "Group of volunteers working together outdoors",
    caption: "Volunteer teams",
  },
  {
    src: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80",
    alt: "Smiling child in a community program",
    caption: "Youth outreach",
  },
];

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

function HomeEventCard({ event }: { event: IEvent }) {
  const category = getEventType(event);
  const categoryStyle =
    CATEGORY_STYLES[category] ?? "bg-slate-100 text-slate-700";
  const thumbnail = getEventThumbnail(event);
  const dateValue = getEventDateValue(event);
  const { full: fullDate, short: shortDate } = formatEventDate(dateValue);

  const backgroundImage = thumbnail
    ? `linear-gradient(135deg, rgba(5, 46, 22, 0.55), rgba(22, 163, 74, 0.15)), url("${thumbnail}")`
    : "linear-gradient(135deg, #14532d, #059669)";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-green-100/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/10">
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
        <span className="absolute top-4 right-4 rounded-xl bg-white/95 px-3 py-2 text-center text-xs font-bold text-slate-900 shadow-sm backdrop-blur-sm">
          {shortDate}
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
            <span>{fullDate}</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-green-600" />
            <span>{event.location}</span>
          </div>
        </div>

        <div className="mt-auto pt-5">
          <Link
            href={`/upcoming-events/${event._id}`}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
          >
            <Sprout className="size-4" />
            View Event
          </Link>
        </div>
      </div>
    </article>
  );
}

function RecentEventsSkeleton() {
  return (
    <div className="mt-10 grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((item) => (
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

async function RecentUpcomingEvents() {
  let events: IEvent[] = [];
  let hasError = false;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000"}/recent-upcoming-events`,
      { cache: "no-store" },
    );

    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }

    const data = await res.json();
    events = Array.isArray(data) ? (data as IEvent[]) : [];
  } catch {
    hasError = true;
  }

  if (hasError) {
    return (
      <div
        role="alert"
        className="mt-8 flex flex-col items-center rounded-3xl border border-red-100 bg-white px-6 py-14 text-center shadow-sm"
      >
        <div className="flex size-14 items-center justify-center rounded-full bg-red-50 text-red-500">
          <AlertCircle className="size-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-900">
          Events are unavailable right now
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          Please try again in a moment or explore the full upcoming events
          page.
        </p>
        <Link
          href="/upcoming-events"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
        >
          <CalendarDays className="size-4" />
          View Upcoming Events
        </Link>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-green-200 bg-white px-6 py-14 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-green-50 text-green-600">
          <Sprout className="size-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-900">
          No upcoming events yet
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          Be the first to bring your community together by creating an event.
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
    <div className="mt-8 grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
      {events.slice(0, 6).map((event, index) => (
        <HomeEventCard
          key={event._id ?? event.id ?? `${event.title}-${index}`}
          event={event}
        />
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex-1 bg-[#f6fbf7]">
      <Banner />

      {/* Impact snapshot */}
      <section aria-label="Platform highlights" className="relative -mt-px">
        <div className="mx-auto grid max-w-7xl gap-px overflow-hidden bg-green-100 sm:grid-cols-3">
          {[
            { value: "Community first", label: "Built around people helping people" },
            { value: "Easy hosting", label: "Create and manage events in minutes" },
            { value: "Lasting impact", label: "Every small action adds up" },
          ].map((item) => (
            <div key={item.value} className="bg-white px-6 py-6 text-center">
              <p className="text-lg font-bold text-green-700">{item.value}</p>
              <p className="mt-1 text-sm text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-1.5 text-xs font-bold tracking-wider text-green-700 uppercase shadow-sm">
            <Leaf className="size-3.5" />
            Why Social Rise
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Everything you need to{" "}
            <span className="text-green-600">create impact</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            From discovering a cause to organizing your own event, Social Rise
            makes community participation simple and rewarding.
          </p>
        </div>

        <div className="mt-10 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="flex h-full flex-col rounded-3xl border border-green-100/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/10"
              >
                <div className="flex size-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                  <Icon className="size-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold tracking-tight text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recent upcoming events (6 from DB) */}
      <section className="border-y border-green-100 bg-white/70 py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-1.5 text-xs font-bold tracking-wider text-green-700 uppercase shadow-sm">
                <CalendarDays className="size-3.5" />
                Happening Soon
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Upcoming events near you
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
                Six of the soonest community events waiting for volunteers and
                supporters like you.
              </p>
            </div>

            <Link
              href="/upcoming-events"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-green-600 px-5 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
            >
              Explore All Events
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <Suspense fallback={<RecentEventsSkeleton />}>
            <RecentUpcomingEvents />
          </Suspense>
        </div>
      </section>

      {/* Static gallery */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-1.5 text-xs font-bold tracking-wider text-green-700 uppercase shadow-sm">
            <Users className="size-3.5" />
            Community Moments
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Together, we rise
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            A glimpse of the people, places, and causes that bring our
            communities closer every day.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {GALLERY.map((image, index) => (
            <figure
              key={image.src}
              className={`group relative overflow-hidden rounded-2xl bg-green-900 shadow-sm ${
                index === 0 || index === 5 ? "sm:row-span-2" : ""
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.src}
                alt={image.alt}
                loading="lazy"
                className="h-44 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-full sm:min-h-44"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-4 py-3 text-sm font-semibold text-white">
                {image.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Newsletter (design only) */}
      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-green-900 via-green-800 to-emerald-700 px-6 py-12 text-white shadow-xl shadow-green-900/15 sm:px-10 lg:px-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-lime-300/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-1/3 size-72 rounded-full bg-emerald-400/20 blur-3xl"
          />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wider uppercase backdrop-blur-sm">
                <Mail className="size-3.5" />
                Newsletter
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Stay in the loop
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
                Get occasional updates about new community events, volunteer
                opportunities, and stories of impact near you.
              </p>
              <ul className="mt-5 flex flex-wrap gap-3 text-sm text-white/90">
                <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                  <CheckCircle2 className="size-4 text-green-300" />
                  New event alerts
                </li>
                <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                  <CheckCircle2 className="size-4 text-green-300" />
                  Volunteer stories
                </li>
                <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                  <CheckCircle2 className="size-4 text-green-300" />
                  No spam, ever
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
              <label
                htmlFor="newsletter-email"
                className="text-sm font-semibold text-white"
              >
                Email address
              </label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <input
                  id="newsletter-email"
                  type="email"
                  placeholder="you@example.com"
                  className="min-h-12 flex-1 rounded-xl border border-white/25 bg-white/95 px-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-white focus:ring-4 focus:ring-white/20"
                />
                <button
                  type="button"
                  className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-green-700 shadow-lg transition hover:bg-green-50"
                >
                  Subscribe
                  <ArrowRight className="size-4" />
                </button>
              </div>
              <p className="mt-3 text-xs text-white/75">
                You can unsubscribe at any time. We only send community updates
                that matter.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
