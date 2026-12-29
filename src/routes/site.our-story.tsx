import { createFileRoute } from "@tanstack/react-router";
import { SiteStory } from "@/site/Site";

export const Route = createFileRoute("/site/our-story")({ component: SiteStory });
