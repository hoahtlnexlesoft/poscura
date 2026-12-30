import { createFileRoute } from "@tanstack/react-router";
import { SiteLegal } from "@/site/Site";
import { PRIVACY } from "@/site/content";

export const Route = createFileRoute("/landing/privacy-policy")({ component: () => <SiteLegal doc={PRIVACY} /> });
