"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";

const GoogleMap = dynamic(() => import("@/components/GoogleMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center text-lg text-gray-600">
      Loading map...
    </div>
  ),
});

export default function Home() {
  return (
    <main className="h-screen w-screen">
      <Suspense
        fallback={
          <div className="flex h-screen items-center justify-center text-lg text-gray-600">
            Loading map...
          </div>
        }
      >
        <GoogleMap />
      </Suspense>
    </main>
  );
}
