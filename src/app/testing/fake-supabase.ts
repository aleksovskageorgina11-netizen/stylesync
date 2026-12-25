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
  readonly deletedPhotos: string[] = [];
  /** Tests set this to act like database rules that refuse every change. */
  blocksChanges = false;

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
        eq: (_column: string, id: string) =>
          table === 'favorite_outfits'
            ? this.#deleteFavorite(id)
            : { select: async () => this.#changeRow(id, () => []) },
      }),
      update: (value: Record<string, unknown>) => ({
        eq: (_column: string, id: string) => ({
          select: async () => this.#changeRow(id, (old) => [{ ...old, ...value }]),
        }),
      }),
    }),
    storage: {
      from: () => ({
        remove: async (paths: string[]) => {
          this.deletedPhotos.push(...paths);
          return { error: null };
        },
      }),
    },
  } as unknown as SupabaseClient;

  async #deleteFavorite(id: string) {
    if (!this.error) this.favorites = this.favorites.filter((f) => f['id'] !== id);
    return { error: this.error };
  }

  /** Replaces one row, and answers with the ids of the rows that changed, like Supabase. */
  #changeRow(id: string, change: (old: Record<string, unknown>) => Record<string, unknown>[]) {
    if (this.error) return { data: null, error: this.error };
    if (this.blocksChanges) return { data: [], error: null };
    const changed = this.rows.filter((r) => r['id'] === id);
    this.rows = this.rows.flatMap((r) => (r['id'] === id ? change(r) : [r]));
    return { data: changed.map((r) => ({ id: r['id'] })), error: null };
  }
}
