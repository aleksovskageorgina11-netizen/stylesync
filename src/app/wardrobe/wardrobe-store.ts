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

  find(id: string | undefined): ClothingItem | undefined {
    return this.items().find((item) => item.id === id);
  }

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

  /** Saves the changes. Without a new photo, the item keeps the one it has. */
  async update(item: ClothingItem, changes: NewClothingItem, photo: Blob | null): Promise<void> {
    const imageUrl = photo === null ? item.imageUrl : await this.#uploadPhoto(photo);
    const { data, error } = await this.#supabase
      .from('clothing_items')
      .update({ ...changes, image_url: imageUrl })
      .eq('id', item.id)
      .select('id');
    if (error) throw error;
    // When the database rules block a change, there is no error, only an empty answer.
    if (data.length === 0) throw new Error('The database did not change the item');
    if (imageUrl !== item.imageUrl) await this.#deletePhoto(item.imageUrl);
    this.reload();
  }

  async remove(item: ClothingItem): Promise<void> {
    const { data, error } = await this.#supabase
      .from('clothing_items')
      .delete()
      .eq('id', item.id)
      .select('id');
    if (error) throw error;
    if (data.length === 0) throw new Error('The database did not delete the item');
    await this.#deletePhoto(item.imageUrl);
    this.reload();
  }

  async #uploadPhoto(photo: Blob): Promise<string> {
    const folder = this.#supabase.storage.from('clothes');
    const path = `${crypto.randomUUID()}.jpg`;
    const { error } = await folder.upload(path, photo, { contentType: 'image/jpeg' });
    if (error) throw error;
    return folder.getPublicUrl(path).data.publicUrl;
  }

  async #deletePhoto(url: string | null): Promise<void> {
    if (url === null) return;
    const path = url.slice(url.lastIndexOf('/') + 1);
    const { error } = await this.#supabase.storage.from('clothes').remove([path]);
    // The item itself is already saved or deleted, so a leftover photo is not a reason to fail.
    if (error) console.error(error);
  }
}
