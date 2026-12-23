import { Component, input } from '@angular/core';
import { FieldState } from '@angular/forms/signals';

/** Shows a field's errors, but only after the user has visited it or tried to save. */
@Component({
  selector: 'app-field-errors',
  templateUrl: './field-errors.html',
})
export class FieldErrors {
  readonly field = input.required<FieldState<unknown>>();
  /** The input points to this id with aria-describedby, so screen readers read the error. */
  readonly errorId = input.required<string>();
}
