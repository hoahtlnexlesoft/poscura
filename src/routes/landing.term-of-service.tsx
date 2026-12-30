import { createFileRoute } from "@tanstack/react-router";
import { SiteLegal } from "@/site/Site";
import { TERMS } from "@/site/content";

export const Route = createFileRoute("/landing/term-of-service")({ component: () => <SiteLegal doc={TERMS} /> });
