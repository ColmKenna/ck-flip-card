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
If you previously used different toggle controls, provide your own in `front-actions` / `back-actions` slots and invoke `this.getRootNode().host.rotate('custom-button')` from within the slotted element's handler.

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

