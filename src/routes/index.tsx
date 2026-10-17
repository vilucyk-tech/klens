import { createFileRoute } from "@tanstack/react-router";
import { FrontPage } from "@/components/front-page";

export const Route = createFileRoute("/")({
  component: FrontPage,
  head: () => ({
    meta: [
      { title: "Наступ у ФРН — Червоний шторм" },
      {
        name: "description",
        content:
          "Наступ Радянської армії у ФРН за романом «Червоний шторм піднімається»: Гамбург, Холле, Альфельд, Лайне, Везер.",
      },
    ],
  }),
});
