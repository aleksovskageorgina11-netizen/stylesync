You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

## Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`
- Use `computed()` for derived state
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized
- Prefer inline templates for small components
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- Do NOT import `CommonModule`, import only the directives and pipes the template uses, such as `AsyncPipe` or `DatePipe`
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)
- Use the `inject()` function instead of constructor injection

## StyleSync project rules

If these disagree with the rules above, follow these.

### The project

StyleSync is a smart wardrobe and outfit planner. It stores the user's real clothes and recommends outfits from the weather, the occasion and colour compatibility. It is a university project: the author must be able to explain and change every line.

Stack: Angular 22, TypeScript (strict), signals in services, Supabase (database and images), Open-Meteo (weather), plain CSS, Vitest, Netlify.

### Must-have features

1. Wardrobe: items with image, category, colour, seasons, occasions and style
2. Filtering and sorting by category, colour, season and occasion
3. Item detail page at `/wardrobe/:id`
4. Outfit generator based on weather, occasion and available items
5. Current weather for a selected location
6. Favourite outfits: save, view, manage
7. Dashboard with weather and recommended outfits

Do not build these unless asked: weekly calendar, packing list, usage statistics, drag-and-drop builder.

### Routes

| Path | Page |
|---|---|
| `/` | redirect to `/dashboard` (`pathMatch: 'full'`) |
| `/dashboard` | weather and recommended outfits |
| `/wardrobe` | item grid, filters in the query string |
| `/wardrobe/new` | add an item (must come before `/wardrobe/:id`) |
| `/wardrobe/:id` | item details |
| `/outfits` | outfit generator |
| `/favorites` | saved outfits |
| `**` | not found (always last) |

Lazy-load pages with `loadComponent`. Give every route a `title`. Turn on `withComponentInputBinding()` and read parameters as inputs.

### How to work

- Make one small change at a time. Do not touch files unrelated to the request.
- Ask before adding an npm package.
- Before writing code, say in one or two sentences what you will do and why.
- After each change, say how to check it in the browser and suggest a commit message.
- Never invent DEVLOG entries, test results or commit dates.
- Explain code that a beginner would not recognise.

### Angular

- Put templates in their own `.html` files, not inline.
- Use `@if`, `@for` with `track item.id`, and `@switch`. Never `*ngIf`, `*ngFor`, `ngClass`, `ngStyle` or `CommonModule`.
- Use `input()`, `output()`, `model()` and `inject()`. No decorator inputs, no constructor injection, no NgModules.
- Create services with `@Service()`.
- Use Signal Forms (`@angular/forms/signals`), not `FormGroup`.
- Use `computed` for derived values. Use `effect` only for work outside signals. Never copy one signal into another with `effect`.
- Update arrays and objects immutably. Copy before sorting: `[...items].sort(...)`. `toSorted` does not compile here.
- No `any`. No `subscribe()` in components.

### State and data

- Shared state lives in services: a private writable signal, a read-only public view, and methods that change it.
- Only services talk to Supabase and Open-Meteo.
- Load Open-Meteo with `httpResource` and Supabase with `resource`.
- Supabase calls return `{ data, error }` and do not throw by default. Always check `error`, and throw it inside a resource loader.
- Treat data from outside as `unknown`. Check it and map it to the app's own types in one place.
- Check `error()` or `hasValue()` before reading a resource's `value()`.
- Only the Supabase URL and its public (publishable or anon) key may be in the code. Never the secret or service_role key.

### Outfit algorithm

- Keep it in plain TypeScript functions in `src/app/outfits/engine/`, with no Angular imports.
- Separate the steps: filter by weather and season, build combinations, score colours, score weather, score occasion, rank.
- Pass in everything the functions need, including the date and the weather. No hidden inputs.
- Return the reasons for each score so the page can explain a recommendation.
- When the wardrobe has too few suitable items, return which category is missing, not just an empty list.

### Every page

- Show loading, error, empty and loaded states. Put a clear sentence on the page and technical details in the console.
- Use a real `<label>` for each field and a real `<button>` for each action. Everything must work by keyboard.
- Announce loading with `role="status"` and errors with `role="alert"`.
- Never show information by colour alone. Write the colour's name next to its swatch.
- Text contrast must be at least 4.5:1. The layout must work at 360px wide.

### Tests

- Test behaviour, with expected values worked out by hand.
- Cover edge cases: empty wardrobe, missing shoes, tied scores, temperatures exactly on a limit.
- `toBeTruthy()` or `toBeDefined()` alone is not a test.
- A test must fail when the code is broken. Break the code once to prove it.
