import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import Image from "next/image";

export function Banner() {
  return (
    <section
      aria-label="Social Rise - Social Development Platform"
      className="relative w-full overflow-hidden bg-green-900"
    >
      {/* Background Image */}
      <Image
        src="/Banner.png"
        alt=""
        fill
        priority
        unoptimized
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Background Overlay */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Hero Content */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-20 text-center text-white sm:px-8">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider backdrop-blur-md sm:text-sm">
          <span className="size-2 rounded-full bg-green-400" />
          BUILDING A BETTER COMMUNITY
        </span>

        <h1 className="max-w-4xl text-4xl leading-tight font-bold tracking-tight sm:text-6xl lg:text-7xl">
          Connect. Participate.
          <span className="block text-green-300">Create Impact.</span>
        </h1>

        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-lg">
          Discover meaningful social events, connect with passionate people,
          volunteer for causes, and become a part of positive change.
        </p>

        {/* CTA Buttons */}
        <div className="mt-9 flex w-full flex-col justify-center gap-4 sm:w-auto sm:flex-row">
          <Link
            href="/upcoming-events"
            className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-green-600 px-7 py-4 text-sm font-semibold text-white shadow-lg transition hover:bg-green-700"
          >
            <CalendarDays size={19} />
            Explore Events
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            href="/signup"
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg border border-white/60 bg-white/10 px-7 py-4 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            <UsersIcon />
            Join Our Community
          </Link>
        </div>
      </div>
    </section>
  );
}

function UsersIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
