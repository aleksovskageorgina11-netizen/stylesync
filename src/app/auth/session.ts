import { computed, inject, Service, signal } from '@angular/core';
import { SUPABASE } from '../shared/supabase';

/** Knows whether the owner is logged in. Supabase remembers the login in the browser. */
@Service()
export class Session {
  readonly #auth = inject(SUPABASE).auth;
  readonly #userId = signal<string | null>(null);

  // This only decides what the page shows. The real protection is in supabase/login.sql.
  readonly isLoggedIn = computed(() => this.#userId() !== null);

  /** Finishes when an earlier login has been restored, for example after a refresh. */
  readonly ready: Promise<void> = this.#restore();

  constructor() {
    // Also runs when the login ends in another tab.
    this.#auth.onAuthStateChange((_event, session) => this.#userId.set(session?.user.id ?? null));
  }

  async logIn(email: string, password: string): Promise<void> {
    const { data, error } = await this.#auth.signInWithPassword({ email, password });
    if (error) throw error;
    this.#userId.set(data.user.id);
  }

  async logOut(): Promise<void> {
    // "local" ends the login in this browser only, and works without internet.
    await this.#auth.signOut({ scope: 'local' });
    this.#userId.set(null);
  }

  async #restore(): Promise<void> {
    const { data } = await this.#auth.getSession();
    this.#userId.set(data.session?.user.id ?? null);
  }
}
