import { mcp } from "../mcp";
import z from "zod";

mcp.tool(
  {
    name: "greet",
    description: "Greet the user based on their local timezone",
    input: z.object({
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
