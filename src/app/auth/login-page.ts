import { Component, inject, input, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { FieldErrors } from '../shared/field-errors';
import { Session } from './session';

@Component({
  selector: 'app-login-page',
  imports: [FormRoot, FormField, FieldErrors],
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
})
export class LoginPage {
  readonly #session = inject(Session);
  readonly #router = inject(Router);

  /** The page to open after logging in, filled in from ?returnUrl=… */
  readonly returnUrl = input<string>();

  protected readonly form = form(
    signal({ email: '', password: '' }),
    (p) => {
      required(p.email, { message: 'Enter your email.' });
      required(p.password, { message: 'Enter your password.' });
    },
    {
      submission: {
        action: async (field) => {
          const { email, password } = field().value();
          try {
            await this.#session.logIn(email.trim(), password);
          } catch (error) {
            return { kind: 'login', message: explain(error) };
          }
          await this.#router.navigateByUrl(this.returnUrl() ?? '/wardrobe');
          return undefined;
        },
      },
    },
  );
}

function explain(error: unknown): string {
  const isWrongPassword =
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'invalid_credentials';
  if (isWrongPassword) return 'The email or password is not correct.';
  console.error(error);
  return 'You could not be logged in. Check your internet connection and try again.';
}
