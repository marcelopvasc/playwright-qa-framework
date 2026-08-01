import type { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * Thin typed client for jsonplaceholder. Wraps Playwright's APIRequestContext
 * so tests call intent-named methods (`getUser`, `getPosts`) instead of raw
 * paths, and the base URL comes from the project config.
 */
export class JsonPlaceholderClient {
  constructor(private readonly request: APIRequestContext) {}

  getUsers(): Promise<APIResponse> {
    return this.request.get('/users');
  }

  getUser(id: number): Promise<APIResponse> {
    return this.request.get(`/users/${id}`);
  }

  getPostsByUser(userId: number): Promise<APIResponse> {
    return this.request.get('/posts', { params: { userId } });
  }
}
