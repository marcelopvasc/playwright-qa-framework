import { test, expect } from '../../src/fixtures/test.fixtures';
import { usersSchema, postsSchema } from '../../src/schemas/jsonplaceholder.schema';

/**
 * API: GET resources from jsonplaceholder and assert the response contract.
 * The `api` client is injected (DI); the contract is enforced with Zod schemas
 * (response-schema validation) so a shape/empty-field regression fails loudly
 * with a precise path.
 */
test.describe('jsonplaceholder API', () => {
  test('GET /users returns 200 and every user matches the contract @smoke', async ({ api }) => {
    const response = await api.getUsers();

    expect(response.status()).toBe(200);

    // Schema parse validates status-independent shape AND that key string
    // fields are non-empty (see .min(1) in the schema) for every array element.
    const users = usersSchema.parse(await response.json());
    expect(users.length).toBeGreaterThan(0);
  });

  test('GET /posts?userId=1 returns 200 and posts belong to that user', async ({ api }) => {
    const response = await api.getPostsByUser(1);

    expect(response.status()).toBe(200);

    const posts = postsSchema.parse(await response.json());
    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((post) => post.userId === 1)).toBeTruthy();
  });
});
