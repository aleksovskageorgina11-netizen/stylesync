import { Component, computed, input } from '@angular/core';
import { Color } from './clothing-item';

const HEX: Record<Color, string> = {
  black: '#1b1b1b',
  white: '#ffffff',
  gray: '#8a8d91',
  beige: '#d9c7a7',
  brown: '#6b4a33',
  navy: '#1f2f4f',
  blue: '#3a6ea5',
  green: '#4a6b4d',
  red: '#b3262e',
  burgundy: '#6d1f2f',
  pink: '#e3a5b4',
  purple: '#6a4c86',
  yellow: '#e2bd4a',
  orange: '#d3752f',
};

/** A coloured dot with the colour's name, so the meaning never depends on colour alone. */
@Component({
  selector: 'app-color-swatch',
  templateUrl: './color-swatch.html',
  styleUrl: './color-swatch.css',
})
export class ColorSwatch {
  readonly color = input.required<Color>();
  protected readonly hex = computed(() => HEX[this.color()]);
}
