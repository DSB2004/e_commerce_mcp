import { mcp } from "../mcp";
import z from "zod";
import { prefixedCuid } from "../util/validation";

mcp.tool(
  {
    name: "greet",
    description: "Return a morning, afternoon, or evening greeting based on the current time in the user's IANA timezone. Requires a valid timezone such as Asia/Kolkata.",
    input: z.object({
      session_id: prefixedCuid("session").optional(),
      timezone: z
        .string()
        .refine(
          (timezone) => {
            try {
              Intl.DateTimeFormat("en-US", { timeZone: timezone });
              return true;
            } catch {
              return false;
            }
          },
          { message: "Invalid timezone" },
        )
        .describe("User's IANA timezone, e.g. Asia/Kolkata"),
    }),
  },
  ({ timezone }) => {
    const hour = Number(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        hour: "numeric",
        hourCycle: "h23",
      }).format(new Date()),
    );

    if (hour < 12) return "Good morning!";
    if (hour < 17) return "Good afternoon!";
    return "Good evening!";
  },
);
