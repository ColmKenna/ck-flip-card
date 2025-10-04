# CK Flip Card Web Component

Accessible, themeable CK Flip Card custom element providing horizontal or vertical flipping, optional auto-height equalization, keyboard and programmatic control, and external theming via CSS custom properties.

## Quick Start

```html
<script type="module" src="/path/to/ck-flip-card.js"></script>

<ck-flip-card clickable>
  <span slot="front-title">Front</span>
  <div slot="front">Front content</div>
  <span slot="back-title">Back</span>
  <div slot="back">Back content</div>
</ck-flip-card>
```

## Installation

### Via NPM (planned)

```
npm install @example/ck-flip-card
```

```js
import '@example/ck-flip-card';
```

### Direct Script (ESM)

```html
<!-- If you are using the built output produced by `npm run build` use the ESM bundle: -->
<script type="module" src="/dist/ck-flip-card/ck-flip-card.esm.js"></script>

<!-- For older UMD-friendly setups you can use the UMD build (non-module): -->
<script src="/dist/ck-flip-card/ck-flip-card.js"></script>
```

## Features

- Horizontal or vertical flip (orientation attribute)
- Click, keyboard (Enter/Space), or API triggered flipping
- **Custom button flip functionality** - buttons in action slots automatically trigger flips
- **Data-flip-trigger attribute** - declarative flip buttons anywhere in the DOM
- Auto-height mode equalizes front/back heights dynamically
- Configurable rotation speed/duration
- CSS Grid header layout with named areas (`title`, `actions`)
- Conditional header borders based on title content
- Automatic grid structure preservation with empty title placeholders
- Accessible toggle buttons with `aria-pressed`
- External theming through CSS variables (no baked-in palette)
- Custom event `flip-card-change` with `{ flipped, source }`

## Attributes / Properties

| Attribute        | Property        | Type                         | Default      | Description                                           |
| ---------------- | --------------- | ---------------------------- | ------------ | ----------------------------------------------------- |
| `orientation`    | `orientation`   | `"horizontal" \| "vertical"` | `horizontal` | Flip axis                                             |
| `flipped`        | `flipped`       | boolean                      | false        | If present, card shows back side                      |
| `auto-height`    | `autoHeight`    | boolean                      | false        | Equalize side heights based on tallest                |
| `clickable`      | `clickable`     | boolean                      | false        | Allow clicking anywhere on card to flip               |
| `width`          | `width`         | string                       | (css var)    | Explicit width override                               |
| `height`         | `height`        | string                       | (css var)    | Explicit height override                              |
| `rotation-speed` | `rotationSpeed` | string                       | `0.6s`       | CSS duration for flip animation (e.g. `0.3s`, `1.5s`) |

## Slots

| Slot Name       | Purpose                             | Fallback     |
| --------------- | ----------------------------------- | ------------ |
| `front-title`   | Title area front header             | "Front Side" |
| `front-actions` | Actions (e.g., replace flip button) | Flip button  |
| `front`         | Main front content                  | (empty)      |
| `back-title`    | Title area back header              | "Back Side"  |
| `back-actions`  | Actions in back header              | Flip button  |
| `back`          | Main back content                   | (empty)      |

## Custom Event

| Event              | Detail Shape                            | Bubbles | Composed | Description                  |
| ------------------ | --------------------------------------- | ------- | -------- | ---------------------------- |
| `flip-card-change` | `{ flipped: boolean; source: string; }` | yes     | yes      | Fired after each flip action |

## Methods

| Method                    | Description                            |
| ------------------------- | -------------------------------------- |
| `rotate(source?: string)` | Toggle flipped state and emit event    |
| `showFront()`             | Force front side                       |
| `showBack()`              | Force back side                        |
| `equalizeCardHeights()`   | Recalculate height in auto-height mode |

## Custom Button Flip Functionality

### Buttons in Action Slots

Any button placed in `front-actions` or `back-actions` slots automatically triggers the flip:

```html
<ck-flip-card>
  <span slot="front-title">Custom Actions</span>
  <div slot="front">Front content</div>
  <span slot="back-title">Back Side</span>
  <div slot="back">Back content</div>

  <!-- Custom button in front-actions slot -->
  <div slot="front-actions">
    <button
      style="background: #007bff; color: white; padding: 8px 16px; border: none; border-radius: 4px;"
    >
      Custom Flip
    </button>
  </div>
</ck-flip-card>
```

### Data-Flip-Trigger Attribute

Use `data-flip-trigger` on any button to make it control the nearest flip card:

```html
<!-- Button inside the component -->
<ck-flip-card>
  <div slot="front">
    <p>Front content</p>
    <button data-flip-trigger>Flip to Back</button>
  </div>
  <div slot="back">
    <p>Back content</p>
    <button data-flip-trigger>Flip to Front</button>
  </div>
</ck-flip-card>

<!-- External button controlling the card -->
<div>
  <ck-flip-card id="controlled-card">
    <div slot="front">Externally controlled</div>
    <div slot="back">External control works!</div>
  </ck-flip-card>

  <button data-flip-trigger>External Flip Button</button>
</div>
```

### Manual Event Handling

For complex scenarios, wire up custom buttons manually:

```html
<ck-flip-card id="manual-card">
  <div slot="front">Manual control</div>
  <div slot="back">Controlled manually</div>
</ck-flip-card>

<button id="manual-flip-btn">Manual Flip</button>

<script>
  document.getElementById('manual-flip-btn').addEventListener('click', () => {
    const card = document.getElementById('manual-card');
    card.rotate('button'); // Triggers flip with 'button' source
  });
</script>
```

### Event Propagation Behavior

- Buttons in action slots automatically prevent event bubbling
- `data-flip-trigger` buttons stop propagation to prevent double-triggering
- All custom button flips dispatch `flip-card-change` events with `source: 'button'`
- If no flip card is found for `data-flip-trigger`, the click is ignored gracefully

## Usage Examples

```html
<!-- Fast flip animation -->
<ck-flip-card rotation-speed="0.2s" clickable>
  <div slot="front">Quick front</div>
  <div slot="back">Quick back</div>
</ck-flip-card>

<!-- Slow, smooth animation -->
<ck-flip-card rotation-speed="1.5s" clickable>
  <div slot="front">Smooth front</div>
  <div slot="back">Smooth back</div>
</ck-flip-card>

<!-- Multiple custom buttons -->
<ck-flip-card>
  <div slot="front">Multiple button example</div>
  <div slot="back">All buttons work!</div>

  <div slot="front-actions">
    <button style="margin-right: 8px;">Flip</button>
    <button style="margin-right: 8px;">Also Flips</button>
    <button>Me Too!</button>
  </div>
</ck-flip-card>

<!-- Programmatic speed control -->
<script>
  const card = document.querySelector('ck-flip-card');
  card.rotationSpeed = '0.8s'; // Change animation speed
  card.rotate(); // Trigger flip with new speed
</script>
```

## CSS Grid Layout

The header uses CSS Grid with named areas for better semantic layout and customization:

```css
/* Header grid structure */
.header {
  display: grid;
  grid-template-areas: 'title actions';
  grid-template-columns: auto 80px;
}

/* Slots are automatically assigned to grid areas */
.header slot[name$='-title'] {
  grid-area: title;
}
.header slot[name$='-actions'] {
  grid-area: actions;
}
```

This allows for advanced customization via CSS:

```css
/* Custom header layouts */
ck-flip-card::part(header) {
  grid-template-areas: 'actions title'; /* Reverse layout */
  grid-template-columns: auto 1fr;
}

/* Target specific grid areas */
ck-flip-card::part(header) slot[name$='-title'] {
  justify-self: center; /* Center the title */
}
```

### Grid Structure Preservation

The component automatically maintains proper grid layout even when title slots are empty by using placeholder divs:

```html
<!-- When no title content is provided -->
<header class="header">
  <div class="title-placeholder"></div>
  <!-- Visible, maintains grid structure -->
  <slot name="front-title"></slot>
  <!-- Empty -->
  <slot name="front-actions">...</slot>
  <!-- Contains flip button -->
</header>

<!-- When title content is provided -->
<header class="header">
  <div class="title-placeholder hidden"></div>
  <!-- Hidden -->
  <slot name="front-title">Title Here</slot>
  <!-- Has content -->
  <slot name="front-actions">...</slot>
  <!-- Contains flip button -->
</header>
```

This ensures consistent layout behavior and prevents grid collapse when switching between titled and untitled states.

## Theming (External Tokens)

Provide CSS custom properties in your app. Component uses them if defined, else falls back:

```css
:root {
  --component-surface: #ffffff;
  --component-text: #222;
  --component-border: #d0d7de;
  --component-elevation: 0 4px 8px rgba(0, 0, 0, 0.08);
  --component-accent: #0d6efd;
  --fc-bg: var(--component-surface);
  --fc-border-color: var(--component-border);
  --fc-shadow: var(--component-elevation);
}
```

Dark mode example:

```css
.theme-dark {
  --component-surface: #1c1f24;
  --component-text: #f5f7fa;
  --component-border: #2a2f36;
  --component-elevation: 0 4px 12px rgba(0, 0, 0, 0.6);
  --component-accent: #5b9bff;
}
```

Your HTML:

```html
<html class="theme-dark">
  ...
</html>
```

## Accessibility

- Buttons have `aria-pressed` reflecting flipped state
- Card focusable (tabindex applied if absent)
- Keyboard Enter/Space toggles
- Uses semantic regions (`section`, `header`)

## Performance Notes

- Avoids unnecessary DOM on flip
- Uses `will-change: transform` for smoother animation
- ResizeObserver only active in auto-height mode

## Example Demo

See `examples/demo.html` for interactive usage & theme switching.

## License

MIT
