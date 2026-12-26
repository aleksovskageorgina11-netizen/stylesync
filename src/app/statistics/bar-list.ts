import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Count } from './count-items';

/** A list of counts with bars. Each name opens the wardrobe with only those items. */
@Component({
  selector: 'app-bar-list',
  imports: [RouterLink],
  templateUrl: './bar-list.html',
  styleUrl: './bar-list.css',
})
export class BarList {
  readonly title = input.required<string>();
  /** The wardrobe filter that the links use: category, color, season or occasion */
  readonly filter = input.required<string>();
  readonly counts = input.required<readonly Count[]>();

  protected readonly bars = computed(() => {
    const highest = Math.max(...this.counts().map(({ count }) => count));
    return this.counts().map(({ name, count }) => ({
      name,
      count,
      width: (count / highest) * 100, // the longest bar fills the whole width
      query: { [this.filter()]: name },
    }));
  });
}
