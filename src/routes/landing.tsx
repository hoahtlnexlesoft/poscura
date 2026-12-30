import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SiteShell } from "@/site/Site";

/* poscura.ca, rebuilt in the app's style: no app chrome, no sign-in needed */
export const Route = createFileRoute("/landing")({
  component: () => <SiteShell><Outlet /></SiteShell>,
});
