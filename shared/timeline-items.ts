import { z } from "zod";

export const timelineItems = z.array(z.object({
  title: z.string().trim().min(1),
  time: z.string().optional(),
  description: z.string().optional(),
  status: z.string().optional(),
  icon: z.string().optional(),
}));
