import { z } from 'zod';

/**
 * Response contracts for jsonplaceholder, expressed with Zod. Used as
 * response-schema validation in the API tests — a parse failure is a contract
 * breach, giving precise, field-level errors instead of scattered assertions.
 */
export const userSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  username: z.string().min(1),
  email: z.string().email(),
  address: z.object({
    street: z.string().min(1),
    suite: z.string().min(1),
    city: z.string().min(1),
    zipcode: z.string().min(1),
    geo: z.object({ lat: z.string(), lng: z.string() }),
  }),
  phone: z.string().min(1),
  website: z.string().min(1),
  company: z.object({
    name: z.string().min(1),
    catchPhrase: z.string().min(1),
    bs: z.string().min(1),
  }),
});

export const usersSchema = z.array(userSchema);

export const postSchema = z.object({
  userId: z.number().int().positive(),
  id: z.number().int().positive(),
  title: z.string().min(1),
  body: z.string().min(1),
});

export const postsSchema = z.array(postSchema);

export type User = z.infer<typeof userSchema>;
export type Post = z.infer<typeof postSchema>;
