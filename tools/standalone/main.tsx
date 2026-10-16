/**
 * Offline single-file build of both campaign maps (no server, no SSR).
 * Hash history so it works when opened straight from disk (file://).
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { FrontPage } from "@/components/front-page";
import { IcelandPage } from "@/components/iceland-page";
import "@/styles.css";

const rootRoute = createRootRoute({ component: Outlet });
const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: "/", component: FrontPage }),
  createRoute({ getParentRoute: () => rootRoute, path: "/iceland", component: IcelandPage }),
]);
const router = createRouter({ routeTree, history: createHashHistory() });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
