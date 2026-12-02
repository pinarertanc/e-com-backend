
import {z} from 'zod';

export const createUserV1Schema = z.object({
  username: z
  .string({error: 'User name required.'})
  .trim()
  .min(1, 'User name should filled.'),

  email: z
  .string({error: 'email is required.'})
  .trim()
  .pipe(z.email('Valid email address must be entered'))
})

export const createUserV2Schema = z.object({
  name: z
  .string({error: " name is required." })
  .trim()
  .min(1, 'Name should filled.'),

  surname: z
  .string({error:'Surname is required.'})
  .trim()
  .min(1, 'surname must be entered.'),

  email: z
  .string({error: 'Email is required.'})
  .trim()
  .pipe(z.email('Valid email address must be entered.'))
})

export type CreateUserV1Input = z.infer<typeof createUserV1Schema>
export type CreateUserV2Input = z.infer<typeof createUserV2Schema>