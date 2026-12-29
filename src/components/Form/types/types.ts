// zod/mini, not the classic "zod" API: classic zod 4 adds 17 kB to the home page bundle.
import * as z from "zod/mini";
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
  name: z.string().check(z.trim(), z.minLength(1), z.maxLength(FIELD_MAX.name)),
  email: z.string().check(z.trim(), z.email(), z.maxLength(FIELD_MAX.email)),
  company: z.string().check(z.maxLength(FIELD_MAX.company)),
  topic: z.string().check(z.refine((topic) => contact.topics.includes(topic))),
  message: z
    .string()
    .check(z.trim(), z.minLength(10), z.maxLength(FIELD_MAX.message)),
});
