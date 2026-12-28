import { z } from "zod";
import { contact } from "@/variables/data";

// The form posts straight to EmailJS, so these caps are the only bound on what a visitor can send through it.
// 254 is the longest address that SMTP delivers (RFC 5321).
export const FIELD_MAX = {
  name: 100,
  email: 254,
  company: 100,
  message: 5000,
} as const;

// Same rules as the prototype's required, type="email" and minlength="10" fields, plus the caps above.
export const ContactSchema = z.object({
  name: z.string().trim().min(1).max(FIELD_MAX.name),
  email: z.string().trim().email().max(FIELD_MAX.email),
  company: z.string().max(FIELD_MAX.company),
  topic: z.string().refine((topic) => contact.topics.includes(topic)),
  message: z.string().trim().min(10).max(FIELD_MAX.message),
});
