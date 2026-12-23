import { computed, inject, resource, Service } from '@angular/core';
import { SUPABASE } from '../shared/supabase';
import { ClothingItem, NewClothingItem, parseItem } from './clothing-item';

/** The only place that reads and writes clothes. Every page shares this one list. */
@Service()
export class WardrobeStore {
  readonly #supabase = inject(SUPABASE);

  readonly #clothes = resource({
    loader: async (): Promise<ClothingItem[]> => {
      const { data, error } = await this.#supabase
        .from('clothing_items')
        .select('*')
        .order('created_at', { ascending: false });
      // Supabase reports problems in `error` instead of throwing.
      if (error) throw error;
      return data.map(parseItem);
    },
  });

  // Reading value() after a failed load throws, so check hasValue() first.
  readonly items = computed<readonly ClothingItem[]>(() =>
    this.#clothes.hasValue() ? this.#clothes.value() : [],
  );
  readonly isLoading = this.#clothes.isLoading;
  readonly failed = computed(() => this.#clothes.error() !== undefined);

  reload(): void {
    this.#clothes.reload();
  }

  async add(item: NewClothingItem, photo: Blob | null): Promise<void> {
    const imageUrl = photo === null ? null : await this.#uploadPhoto(photo);
    const { error } = await this.#supabase
      .from('clothing_items')
      .insert({ ...item, image_url: imageUrl });
    if (error) throw error;
    this.reload();
  }

  async #uploadPhoto(photo: Blob): Promise<string> {
    const folder = this.#supabase.storage.from('clothes');
    const path = `${crypto.randomUUID()}.jpg`;
    const { error } = await folder.upload(path, photo, { contentType: 'image/jpeg' });
    if (error) throw error;
    return folder.getPublicUrl(path).data.publicUrl;
  }
}
