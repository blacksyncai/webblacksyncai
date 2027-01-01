import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

import posthog from "posthog-js";
import { PostHogProvider } from "@posthog/react";

// Read the project token without a fallback value. When it is missing, leave
// the client uninitialized and skip PostHogProvider rather than initializing
// the SDK with a placeholder key -- see VITE_PUBLIC_POSTHOG_PROJECT_TOKEN in
// .env.example.
const posthogToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();

if (posthogToken) {
  posthog.init(posthogToken, {
    api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
    defaults: "2026-08-30",
  });
} else if (import.meta.env.DEV) {
  console.error(
    "VITE_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
  );
}

const root = document.getElementById("root")!;
const app = <App />;

createRoot(root).render(posthogToken ? <PostHogProvider client={posthog}>{app}</PostHogProvider> : app);
