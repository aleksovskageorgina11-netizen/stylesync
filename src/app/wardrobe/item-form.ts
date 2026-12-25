import {
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { apply, form, FormField, FormRoot } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { FieldErrors } from '../shared/field-errors';
import { CATEGORIES, COLORS, OCCASIONS, SEASONS, STYLES, WARMTH_LABELS } from './clothing-item';
import { ItemMissing } from './item-missing';
import { emptyItem, itemSchema, toFormModel, toNewItem } from './item-schema';
import { resizePhoto } from './resize-photo';
import { WardrobeStore } from './wardrobe-store';

/** Adds a new item, or edits an existing one when the address has an id. */
@Component({
  selector: 'app-item-form',
  imports: [RouterLink, FormRoot, FormField, FieldErrors, ItemMissing],
  templateUrl: './item-form.html',
  styleUrl: './item-form.css',
})
export class ItemForm {
  readonly #store = inject(WardrobeStore);
  readonly #router = inject(Router);

  // Filled in from /wardrobe/42/edit. Stays empty at /wardrobe/new.
  readonly id = input<string>();
  protected readonly item = computed(() => this.#store.find(this.id()));
  protected readonly backLink = computed(() => {
    const id = this.id();
    return id === undefined ? ['/wardrobe'] : ['/wardrobe', id];
  });

  protected readonly seasons = SEASONS;
  protected readonly occasions = OCCASIONS;
  protected readonly warmthLabels = WARMTH_LABELS;
  protected readonly selects = [
    { name: 'category', label: 'Category', options: CATEGORIES },
    { name: 'color', label: 'Main color', options: COLORS },
    { name: 'style', label: 'Style', options: STYLES },
  ] as const;

  // Starts with the saved values, which may still be loading after a refresh.
  readonly #model = linkedSignal(() => {
    const item = this.item();
    return item === undefined ? emptyItem : toFormModel(item);
  });

  protected readonly form = form(this.#model, (p) => apply(p, itemSchema), {
    // Runs on submit, but only when every rule passes.
    submission: {
      action: async (field) => {
        try {
          const item = this.item();
          const values = toNewItem(field().value());
          if (item === undefined) await this.#store.add(values, this.photo());
          else await this.#store.update(item, values, this.photo());
          await this.#router.navigate(this.backLink());
          return undefined;
        } catch (error) {
          console.error(error);
          return { kind: 'server', message: 'The item could not be saved. Please try again.' };
        }
      },
    },
  });

  protected readonly photo = signal<Blob | null>(null);
  protected readonly preview = signal<string | null>(null);
  protected readonly photoError = signal('');

  constructor() {
    inject(DestroyRef).onDestroy(() => this.#clearPhoto());
  }

  protected async choosePhoto(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    this.#clearPhoto();
    if (!file) return;
    try {
      const photo = await resizePhoto(file);
      this.photo.set(photo);
      this.preview.set(URL.createObjectURL(photo));
    } catch (error) {
      console.error(error);
      input.value = '';
      this.photoError.set('This photo cannot be opened. Use a JPG, PNG or WebP file.');
    }
  }

  #clearPhoto(): void {
    const url = this.preview();
    // The browser keeps the preview in memory until it is told to let go.
    if (url) URL.revokeObjectURL(url);
    this.preview.set(null);
    this.photo.set(null);
    this.photoError.set('');
  }
}
