import { computed, inject, resource, Service } from '@angular/core';
import { SUPABASE } from '../shared/supabase';
import { ClothingItem, Occasion } from '../wardrobe/clothing-item';
import { FavoriteOutfit, nameOutfit, parseFavorite, sameItems } from './favorite-outfit';

/** The only place that reads and writes favorite outfits. */
@Service()
export class FavoritesStore {
  readonly #supabase = inject(SUPABASE);

  readonly #outfits = resource({
    loader: async (): Promise<FavoriteOutfit[]> => {
      const { data, error } = await this.#supabase
        .from('favorite_outfits')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data.map(parseFavorite);
    },
  });

  readonly outfits = computed<readonly FavoriteOutfit[]>(() =>
    this.#outfits.hasValue() ? this.#outfits.value() : [],
  );
  readonly isLoading = this.#outfits.isLoading;
  readonly failed = computed(() => this.#outfits.error() !== undefined);

  reload(): void {
    this.#outfits.reload();
  }

  isSaved(items: readonly ClothingItem[]): boolean {
    const ids = items.map((item) => item.id);
    return this.outfits().some((outfit) => sameItems(outfit.itemIds, ids));
  }

  async add(items: readonly ClothingItem[], occasion: Occasion): Promise<void> {
    const { error } = await this.#supabase.from('favorite_outfits').insert({
      name: nameOutfit(items),
      occasion,
      item_ids: items.map((item) => item.id),
    });
    if (error) throw error;
    this.reload();
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.#supabase.from('favorite_outfits').delete().eq('id', id);
    if (error) throw error;
    this.reload();
  }
}
