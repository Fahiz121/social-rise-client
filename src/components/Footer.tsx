import Link from "next/link";
import { CalendarDays, Heart, Mail, MapPin, Sprout } from "lucide-react";

function XLogo({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      className={className}
    >
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-green-900/30 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-green-600 text-white">
              <Sprout className="size-6" />
            </span>
            <span>
              <span className="block text-lg font-bold text-white">
                Social <span className="text-green-400">Rise</span>
              </span>
              <span className="block text-xs text-slate-400">
                Together for a better tomorrow
              </span>
            </span>
          </Link>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
            Social Rise connects volunteers, organizers, and communities around
            events that create lasting social impact. Discover a cause, join
            in, and help your community rise.
          </p>

          <div className="mt-5 flex items-center gap-3">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Social Rise on X"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-green-700 hover:text-green-400"
            >
              <XLogo className="size-4" />
            </a>
            <a
              href="mailto:hello@socialrise.org"
              aria-label="Email Social Rise"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-green-700 hover:text-green-400"
            >
              <Mail className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold tracking-wider text-white uppercase">
            Explore
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <Link
                href="/upcoming-events"
                className="inline-flex items-center gap-2 text-slate-400 transition hover:text-green-400"
              >
                <CalendarDays className="size-4" />
                Upcoming Events
              </Link>
            </li>
            <li>
              <Link
                href="/create-event"
                className="text-slate-400 transition hover:text-green-400"
              >
                Create an Event
              </Link>
            </li>
            <li>
              <Link
                href="/manage-events"
                className="text-slate-400 transition hover:text-green-400"
              >
                Manage Events
              </Link>
            </li>
            <li>
              <Link
                href="/joined-events"
                className="text-slate-400 transition hover:text-green-400"
              >
                Joined Events
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold tracking-wider text-white uppercase">
            Get Involved
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-green-400" />
              Community events happening near you
            </li>
            <li className="flex items-start gap-2">
              <Heart className="mt-0.5 size-4 shrink-0 text-green-400" />
              Volunteer, donate, and share your skills
            </li>
            <li>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 font-semibold text-green-400 transition hover:text-green-300"
              >
                Become a member
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© Social Rise. All rights reserved.</p>
          <p>Built for communities that care.</p>
        </div>
      </div>
    </footer>
  );
}
