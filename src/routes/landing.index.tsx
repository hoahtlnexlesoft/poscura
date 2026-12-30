import { createFileRoute } from "@tanstack/react-router";
import { SiteHome } from "@/site/Site";

export const Route = createFileRoute("/landing/")({
  validateSearch: (s: Record<string, unknown>) => ({ s: s.s === undefined ? undefined : String(s.s) }),
  component: function Home() {
    const { s } = Route.useSearch();
    return <SiteHome section={s} />;
  },
});
