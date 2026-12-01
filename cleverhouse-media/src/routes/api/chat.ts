import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      // Imported lazily so the server code and the site-knowledge text stay out of
      // the browser bundle (route files ship to the client).
      POST: async ({ request }) => {
        const { handleChat } = await import("../../server/chat.server");
        return handleChat(request);
      },
    },
  },
});
