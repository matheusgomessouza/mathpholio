import { z } from "zod";
import { contact } from "@/variables/data";

// Same rules as the prototype's required, type="email" and minlength="10" fields.
export const ContactSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  company: z.string(),
  topic: z.string().refine((topic) => contact.topics.includes(topic)),
  message: z.string().trim().min(10),
});
