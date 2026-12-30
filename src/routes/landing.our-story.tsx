import { createFileRoute } from "@tanstack/react-router";
import { SiteStory } from "@/site/Site";

export const Route = createFileRoute("/landing/our-story")({ component: SiteStory });
