import { SupabaseClient } from '@supabase/supabase-js';

/** One database row, in the shape Supabase sends it. */
export function row(changes: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: '1',
    name: 'Navy blazer',
    category: 'outerwear',
    color: 'navy',
    seasons: ['autumn'],
    occasions: ['business'],
    style: 'elegant',
    warmth: 3,
    waterproof: false,
    image_url: null,
    created_at: '2026-12-01T10:00:00Z',
    ...changes,
  };
}

/** Stands in for the real database. Tests decide the rows, and can see what was saved. */
export class FakeSupabase {
  rows: Record<string, unknown>[] = [];
  favorites: Record<string, unknown>[] = [];
  error: Error | null = null;
  readonly inserted: unknown[] = [];

  /** Tests set this to start as the owner instead of as a visitor. */
  loggedIn = false;
  loginError: { code: string } | null = null;
  readonly #session = { user: { id: 'owner' } };

  readonly client = {
    auth: {
      getSession: async () => ({ data: { session: this.loggedIn ? this.#session : null } }),
      onAuthStateChange: () => undefined,
      signInWithPassword: async () => ({ data: this.#session, error: this.loginError }),
      signOut: async () => ({ error: null }),
    },
    from: (table: string) => ({
      select: () => ({
        order: async () => ({
          data: this.error ? null : table === 'favorite_outfits' ? this.favorites : this.rows,
          error: this.error,
        }),
      }),
      insert: async (value: Record<string, unknown>) => {
        if (!this.error) this.inserted.push(value);
        if (!this.error && table === 'favorite_outfits') {
          this.favorites = [...this.favorites, { id: 'new', ...value }];
        }
        return { error: this.error };
      },
      delete: () => ({
        eq: async (_column: string, id: string) => {
          if (!this.error) this.favorites = this.favorites.filter((f) => f['id'] !== id);
          return { error: this.error };
        },
      }),
    }),
  } as unknown as SupabaseClient;
}
