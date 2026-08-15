import { z } from 'zod'

export type FieldError = 'required' | 'email'

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'required').max(120),
  email: z.string().trim().min(1, 'required').email('email').max(200),
  company: z.string().trim().max(160).optional().default(''),
  message: z.string().trim().min(1, 'required').max(4000),
  // Honeypot. Real users never see this field, so anything in it is a bot.
  website: z.string().max(200).optional().default(''),
})

export type ContactInput = z.infer<typeof contactSchema>
