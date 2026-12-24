import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { TripApp } from "@/components/trip-app";
import { useTripStore } from "@/lib/trip-store";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  useEffect(() => {
    void useTripStore.persist.rehydrate();
  }, []);

  return <TripApp />;
}
