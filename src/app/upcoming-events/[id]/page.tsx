import { Suspense } from "react";
import {
  DetailsSkeleton,
  EventDetailsClient,
} from "./EventDetailsClient";

async function EventDetailsWithParams({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EventDetailsClient id={id} />;
}

// Cache Components requires dynamic routes to provide at least one static
// param so Next.js can build a fallback shell for unlisted event ids.
export function generateStaticParams() {
  return [{ id: "seed" }];
}

export default function EventDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
      <EventDetailsWithParams params={params} />
    </Suspense>
  );
}
