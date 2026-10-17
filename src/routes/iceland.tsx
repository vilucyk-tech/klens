import { createFileRoute } from "@tanstack/react-router";
import { IcelandPage } from "@/components/iceland-page";

export const Route = createFileRoute("/iceland")({
  component: IcelandPage,
  head: () => ({
    meta: [{ title: "Маршрут Едвардса — Червоний шторм" }],
  }),
});
