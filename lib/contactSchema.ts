import { z } from 'zod'

export type FieldError = 'required' | 'email' | 'too_long'

// Every required-ish field gets an explicit required_error/invalid_type_error
// so a missing key or a wrong JSON type (e.g. a number instead of a string)
// maps to our 'required' code instead of zod's own English default
// ("Required" / "Expected string, received number"). Every .max() likewise
// gets an explicit 'too_long' code. Without these, zod's built-in messages
// leak straight to the client as untranslated English prose, which is the
// exact failure the code-based error design exists to prevent.
const requiredString = { required_error: 'required', invalid_type_error: 'required' } as const

export const contactSchema = z.object({
  name: z.string(requiredString).trim().min(1, 'required').max(120, 'too_long'),
  email: z.string(requiredString).trim().min(1, 'required').email('email').max(200, 'too_long'),
  company: z
    .string({ invalid_type_error: 'required' })
    .trim()
    .max(160, 'too_long')
    .optional()
    .default(''),
  message: z.string(requiredString).trim().min(1, 'required').max(4000, 'too_long'),
  // Honeypot. Real users never see this field, so anything in it is a bot.
  website: z
    .string({ invalid_type_error: 'required' })
    .max(200, 'too_long')
    .optional()
    .default(''),
})

export type ContactInput = z.infer<typeof contactSchema>
