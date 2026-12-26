import { maxLength, required, schema, validate } from '@angular/forms/signals';
import {
  CATEGORIES,
  ClothingItem,
  COLORS,
  NewClothingItem,
  Occasion,
  OCCASIONS,
  oneOf,
  Season,
  SEASONS,
  STYLES,
} from './clothing-item';

/** What the form edits. A select gives text and each checkbox gives true or false. */
export interface ItemFormModel {
  readonly name: string;
  readonly category: string;
  readonly color: string;
  readonly style: string;
  readonly warmth: string;
  readonly waterproof: boolean;
  readonly seasons: Readonly<Record<Season, boolean>>;
  readonly occasions: Readonly<Record<Occasion, boolean>>;
}

export const emptyItem: ItemFormModel = {
  name: '',
  category: '',
  color: '',
  style: '',
  warmth: '',
  waterproof: false,
  seasons: { spring: false, summer: false, autumn: false, winter: false },
  occasions: { casual: false, formal: false, business: false, evening: false, sport: false },
};

export const itemSchema = schema<ItemFormModel>((p) => {
  required(p.name, { message: 'Give the item a name.' });
  maxLength(p.name, 80, { message: 'Use at most 80 characters.' });
  required(p.category, { message: 'Choose a category.' });
  required(p.color, { message: 'Choose a color.' });
  required(p.style, { message: 'Choose a style.' });
  required(p.warmth, { message: 'Choose how warm it is.' });
  validate(p.seasons, ({ value }) =>
    Object.values(value()).includes(true)
      ? null
      : { kind: 'none', message: 'Choose at least one season.' },
  );
  validate(p.occasions, ({ value }) =>
    Object.values(value()).includes(true)
      ? null
      : { kind: 'none', message: 'Choose at least one occasion.' },
  );
});

/** Turns a saved item into the values that the form edits. */
export function toFormModel(item: ClothingItem): ItemFormModel {
  const inSeason = (season: Season) => item.seasons.includes(season);
  const forOccasion = (occasion: Occasion) => item.occasions.includes(occasion);
  return {
    name: item.name,
    category: item.category,
    color: item.color,
    style: item.style,
    warmth: String(item.warmth),
    waterproof: item.waterproof,
    seasons: {
      spring: inSeason('spring'),
      summer: inSeason('summer'),
      autumn: inSeason('autumn'),
      winter: inSeason('winter'),
    },
    occasions: {
      casual: forOccasion('casual'),
      formal: forOccasion('formal'),
      business: forOccasion('business'),
      evening: forOccasion('evening'),
      sport: forOccasion('sport'),
    },
  };
}

/** Turns a valid form into the item to save. */
export function toNewItem(form: ItemFormModel): NewClothingItem {
  return {
    name: form.name.trim(),
    category: oneOf(CATEGORIES, form.category),
    color: oneOf(COLORS, form.color),
    style: oneOf(STYLES, form.style),
    warmth: Number(form.warmth),
    waterproof: form.waterproof,
    seasons: SEASONS.filter((season) => form.seasons[season]),
    occasions: OCCASIONS.filter((occasion) => form.occasions[occasion]),
  };
}
