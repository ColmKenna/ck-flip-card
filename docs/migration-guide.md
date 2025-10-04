# Migration Guide – CK Flip Card Component

## From Existing Ad-hoc Implementations
1. Replace legacy container markup with `<ck-flip-card>` element.
2. Move front content into elements with `slot="front"` and optional `slot="front-title"`.
3. Move back content similarly using `slot="back"` / `slot="back-title"`.
4. Remove old flip JS logic – call `el.rotate()` or toggle the `flipped` attribute instead.

## Replacing CSS-Based Flip Implementations
| Legacy Pattern | New Approach |
|----------------|-------------|
| `.card.is-flipped` class toggle | `flipped` attribute |
| Two containers stacked | Shadow DOM internal template |
| Manual height sync | `auto-height` attribute + built-in equalization |

## Handling Custom Action Buttons

### Automatic Button Handling (New Feature)
Custom buttons in action slots now automatically trigger flips without additional JavaScript:

```html
<ck-flip-card>
  <div slot="front-actions">
    <button>Custom Flip</button> <!-- Automatically works -->
  </div>
</ck-flip-card>
```

### Data-Flip-Trigger Attribute (New Feature)
Use the `data-flip-trigger` attribute for declarative flip buttons anywhere:

```html
<ck-flip-card id="my-card">
  <div slot="front">
    <button data-flip-trigger>Flip to Back</button>
  </div>
</ck-flip-card>

<!-- External button -->
<button data-flip-trigger>External Flip</button>
```

### Manual Event Handling (Legacy Support)
For complex scenarios, manually wire buttons:

```html
<button id="custom-btn">Custom Flip</button>
<script>
document.getElementById('custom-btn').addEventListener('click', () => {
  document.querySelector('ck-flip-card').rotate('button');
});
</script>
```

### Migration from Legacy Custom Buttons
Legacy approach:
```js
// Old way - manual event handling required
customButton.addEventListener('click', () => {
  card.classList.toggle('is-flipped');
});
```

New approach (choose one):
```html
<!-- Option 1: Automatic (place in action slot) -->
<div slot="front-actions">
  <button>Custom Flip</button>
</div>

<!-- Option 2: Declarative -->
<button data-flip-trigger>Custom Flip</button>

<!-- Option 3: Manual (for complex logic) -->
<script>
customButton.addEventListener('click', () => {
  card.rotate('button');
});
</script>
```

## Theming Migration
1. Remove hard-coded colors; define shared tokens at `:root`.
2. Map old variable names to new generic ones (e.g., `--card-bg` -> `--component-surface`).
3. Add dark/variant themes as classes applying alternate token values.

## Programmatic Control Migration
Legacy:
```js
card.classList.toggle('is-flipped');
```
New:
```js
card.rotate('migration');
```
Or explicit:
```js
card.flipped = true; // show back
```

## Browser Support Considerations
If supporting non-evergreen browsers, include Web Components polyfills prior to loading the module script.

## Checklist
- [ ] Replace markup
- [ ] Add slots
- [ ] Remove old CSS overrides (keep only tokens)
- [ ] Add external theme tokens
- [ ] Replace flipping JS with API calls

