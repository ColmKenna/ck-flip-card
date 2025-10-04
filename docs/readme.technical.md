# Technical Implementation Details – CK Flip Card

## Architecture Overview
A single Custom Element `<ck-flip-card>` built with vanilla Web Components (ES Modules) providing a 3D flip animation. Encapsulation via Shadow DOM; theming externalized through CSS custom properties injected from host context.

## Key Decisions
- **Shadow DOM** for style and DOM encapsulation.
- **Inline `<style>`** element (current) to match original implementation. Could be migrated to Constructable Stylesheet for improved performance and sharing.
- **No internal theme tokens**; relies solely on externally supplied CSS custom properties with fallbacks.
- **Lazy Observers**: ResizeObserver only when `auto-height` is active.

## CSS / Theming
All color/elevation/border styling comes from variables with safe fallbacks:
- `--fc-bg`
- `--fc-border-color`
- `--fc-shadow`
- Dimensions via `--fc-width`, `--fc-height` which can be overridden per-instance or with explicit attributes `width` / `height`.
- Animation speed via `--rotation-speed` (set by `rotation-speed` attribute), with fallback cascade: `var(--rotation-speed, var(--transition, 0.6s))`

### CSS Grid Layout
Headers use CSS Grid with named areas for semantic layout:
```css
.header {
  display: grid;
  grid-template-areas: "title actions";
  grid-template-columns: auto 80px;
}
.header slot[name$="-title"] { grid-area: title; }
.header slot[name$="-actions"] { grid-area: actions; }
```

This provides:
- **Semantic targeting**: CSS can target `grid-area: title` or `grid-area: actions`
- **Consistent button spacing**: Fixed 80px width for actions ensures uniform button layout
- **Flexible title area**: Auto-sizing allows titles to take only needed space
- **Layout flexibility**: Easy to reverse with `grid-template-areas: "actions title"`
- **Maintainable selectors**: Clear intent with named areas vs. positional selectors
- **Future extensibility**: Additional grid areas can be added without breaking existing layouts

### Conditional Header Borders
Headers dynamically show/hide bottom borders based on title slot content:
```css
.header { /* No default border */ }
.header.has-title-content { border-bottom: 1px solid var(--border-color, #ccc); }
```

## Build outputs

When you run `npm run build` the project produces the compiled bundles under `dist/ck-flip-card/`:

- `ck-flip-card.esm.js` — ES module build suitable for modern ESM-capable browsers and module loaders. This is the recommended file for `<script type="module">` in examples and apps.
- `ck-flip-card.js` — UMD build (non-module) which can be used in legacy or non-module consumers. It exposes a global (see rollup config) and can be included with a normal `<script>` tag.
- `ck-flip-card.min.js` — Minified UMD build for production.

`package.json` maps the main/module fields to the dist outputs (`main: dist/ck-flip-card/ck-flip-card.js`, `module: dist/ck-flip-card/ck-flip-card.esm.js`). Update example pages to reference the ESM build with `<script type="module" src="/dist/ck-flip-card/ck-flip-card.esm.js"></script>`.
Implementation uses:
- **Slot change detection**: `slotchange` events monitor title slot content
- **CSS class management**: `.has-title-content` class applied when content present
- **Content filtering**: Empty text nodes and whitespace-only content ignored
- **Independent sides**: Front and back headers managed separately

### Title Placeholder System
Maintains proper grid structure when title slots are empty:
```html
<header class="header">
  <div class="title-placeholder"></div>  <!-- Hidden when title content present -->
  <slot name="front-title"></slot>
  <slot name="front-actions">...</slot>
</header>
```

```css
.header .title-placeholder {
  grid-area: title;
  display: block;
}
.header .title-placeholder.hidden {
  display: none;
}
```

Benefits:
- **Grid structure preservation**: Ensures consistent layout even with empty title slots
- **Dynamic visibility**: Automatically shows/hides based on slot content
- **Layout stability**: Prevents grid collapse when switching between titled/untitled states

Potential enhancement: convert to Constructable Stylesheet pattern:
```js
const sheet = new CSSStyleSheet();
sheet.replaceSync(cssText);
this.shadowRoot.adoptedStyleSheets = [sheet];
```
Fallback detection:
```js
const supportsConstructable = 'adoptedStyleSheets' in Document.prototype && 'replaceSync' in CSSStyleSheet.prototype;
```

## Lifecycle
1. `constructor` attaches Shadow DOM and static template.
2. `connectedCallback` sets defaults, wires listeners, sets up observers, performs initial equalization.
3. `attributeChangedCallback` maintains attribute validity and updates ARIA state.
4. `disconnectedCallback` cleans listeners/observers.

## Custom Button Flip Functionality

### Action Slot Event Delegation
The component automatically handles clicks from buttons within action slots:

```js
#setupActionSlotListeners(): void {
  const frontActionsSlot = this.#root.querySelector('slot[name="front-actions"]');
  const backActionsSlot = this.#root.querySelector('slot[name="back-actions"]');
  
  // Event delegation on slots handles any button clicks
  frontActionsSlot?.addEventListener('click', this.#handleActionSlotClick);
  backActionsSlot?.addEventListener('click', this.#handleActionSlotClick);
}

#handleActionSlotClick(event: Event): void {
  const target = event.target as Element;
  
  if (target.tagName === 'BUTTON') {
    event.stopPropagation(); // Prevent double-triggering
    this.rotate('button');
  }
}
```

### Global Data-Flip-Trigger Handler
A global event listener handles `data-flip-trigger` buttons:

```js
#setupGlobalFlipTriggerHandler(): void {
  const onGlobalClick = (event: Event) => {
    const target = event.target as Element;
    
    if (target.tagName === 'BUTTON' && target.hasAttribute('data-flip-trigger')) {
      // Find nearest ck-flip-card parent or sibling
      let flipCard = target.closest('ck-flip-card') || 
                     target.parentElement?.querySelector('ck-flip-card');
      
      if (flipCard) {
        event.stopPropagation();
        flipCard.rotate('button');
      }
    }
  };
  
  document.addEventListener('click', onGlobalClick);
}
```

### Event Propagation Control
- **Action slot buttons**: Automatically prevent event bubbling to avoid double-triggering with card click handlers
- **Data-flip-trigger buttons**: Stop propagation when flip card is found
- **Graceful handling**: No errors when flip card is not found for external buttons

## Events
`flip-card-change` is bubbled & composed enabling host-level delegation. Custom button flips dispatch events with `source: 'button'` for consistent tracking.

## Performance Optimizations
- Single reflow for height equalization.
- `will-change: transform` on flipping element.
- Conditional registration of `ResizeObserver`.
- No forced sync layout loops inside animation frames.

## Accessibility
- `tabindex` applied if absent for keyboard toggling.
- Toggle buttons manage `aria-pressed` reflecting `flipped` state.
- Keyboard triggers: Space / Enter flip the card.

## Security Considerations
- Does not inject unsanitized HTML; consumer content slotted directly (browser handles parsing).
- No external network requests.
- Compatible with strict CSP (no inline script modification after load beyond component template).

## Testing Strategy Summary
- Unit tests for lifecycle, attributes, events.
- Visual structure test placeholder.
- Performance heuristic (batch create) test.
- Accessibility test using axe-core (jsdom; partial coverage).

## Custom Button Implementation Details

### Button Detection Strategy
- **Type checking**: Only `BUTTON` elements are handled (ignores other elements with `data-flip-trigger`)
- **Event delegation**: Uses slot-level event listeners for better performance
- **Graceful fallback**: Missing flip cards don't cause errors

### Memory Management
- All custom button event listeners are properly cleaned up in `disconnectedCallback`
- Global document listener is removed when component is disconnected
- No memory leaks from dynamic button handling

### Performance Considerations
- **Single global listener**: One document-level listener handles all `data-flip-trigger` buttons
- **Event delegation**: Slot-level listeners avoid individual button listener management
- **Early exit**: Quick type checks prevent unnecessary processing

## Limitations / Future Enhancements
- Constructable Stylesheet adoption.
- Add optional reduced-motion handling (prefers-reduced-motion to reduce transition duration).
- Expose `flip-direction` for reverse animation.
- Provide optional programmatic focus management between sides.
- Consider adding `data-flip-target` attribute to specify which card to control for complex layouts.

## Extensibility Points
- Additional named slots (e.g., footer) could be introduced.
- Custom easing via `--fc-transition` variable.

