import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-item-detail',
  imports: [RouterLink],
  templateUrl: './item-detail.html',
})
export class ItemDetail {
  // Filled in from the address: /wardrobe/42 gives id = '42' (withComponentInputBinding).
  readonly id = input.required<string>();
}
