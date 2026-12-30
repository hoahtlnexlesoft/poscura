import { createFileRoute } from "@tanstack/react-router";
import { SiteLegal } from "@/site/Site";
import { DELETION } from "@/site/content";

export const Route = createFileRoute("/landing/data-deletion")({ component: () => <SiteLegal doc={DELETION} /> });
