import { createFileRoute } from "@tanstack/react-router";
import { SiteAbout } from "@/site/Site";

export const Route = createFileRoute("/landing/about")({ component: SiteAbout });
