import { z } from "zod";
import { messages } from "./schema";

export const api = {
  chat: {
    history: {
      method: "GET" as const,
      path: "/api/chat",
      responses: {
        200: z.array(z.custom<typeof messages.$inferSelect>()),
      },
    },
    send: {
      method: "POST" as const,
      path: "/api/chat",
      input: z.object({
        content: z.string().min(1, "Message cannot be empty"),
      }),
      responses: {
        200: z.custom<typeof messages.$inferSelect>(),
      },
    },
  },
};
