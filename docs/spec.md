# Specification – CK Flip Card Web Component

## 1. Purpose
Provide an accessible, themeable, animated ck flip card container that reveals alternate content on the reverse side with horizontal or vertical rotation.

## 2. Functional Requirements
| ID | Requirement |
|----|-------------|
| FR-1 | Component SHALL display a front side by default. |
| FR-2 | Component SHALL display the back side when `flipped` attribute is present. |
| FR-3 | Component SHALL flip on `rotate()` method call or when user clicks (if `clickable`). |
| FR-4 | Component SHALL dispatch `flip-card-change` on each flip with detail `{ flipped, source }`. |
| FR-5 | Component SHALL support `orientation` = `horizontal` or `vertical`. |
| FR-6 | Component SHALL equalize heights in `auto-height` mode using tallest side. |
| FR-7 | Component SHALL expose slots for titles, actions, and content for each side. |
| FR-8 | Component SHALL allow rotation speed control via `rotation-speed` attribute. |
| FR-9 | Component SHALL use CSS Grid with named areas (`title`, `actions`) for header layout. |
| FR-10 | Component SHALL use fixed-width actions area (80px) for consistent button spacing. |
| FR-11 | Component SHALL maintain grid structure with placeholder divs when title slots are empty. |
| FR-12 | Component SHALL automatically trigger flip when buttons in action slots are clicked. |
| FR-13 | Component SHALL trigger flip when buttons with `data-flip-trigger` attribute are clicked. |
| FR-14 | Component SHALL prevent event bubbling for custom button clicks to avoid double-triggering. |
| FR-15 | Component SHALL dispatch `flip-card-change` events with `source: 'button'` for custom button flips. |
| FR-16 | Component SHALL gracefully handle `data-flip-trigger` buttons when no flip card is found. |

## 3. Non-Functional Requirements
| ID | Requirement |
|----|-------------|
| NFR-1 | Flip animation SHALL complete within default 0.6s (overridable via `rotation-speed`). |
| NFR-2 | Component SHOULD initialize in < 5ms (jsdom heuristic) per instance. |
| NFR-3 | No memory leaks after removal (listeners cleaned). |
| NFR-4 | Works in evergreen browsers supporting Web Components natively. |

## 4. API
Attributes & properties mirror (boolean attributes reflect presence). Invalid `orientation` MUST revert to `horizontal`.

## 5. Accessibility
- Keyboard flip with Space/Enter.
- `aria-pressed` state synced on toggle buttons.
- Focus ring visible with default outline.

## 6. Events
`flip-card-change`: CustomEvent, bubbles & composed.

## 7. Theming
External CSS custom properties consumed, internal fallbacks ensure readability.

## 8. Performance
- Single-pass equalization.
- Observer only in auto-height mode.

## 9. Security
No dynamic HTML mutation from untrusted sources.

## 10. Custom Button Flip Functionality
| Feature | Specification |
|---------|---------------|
| Action Slot Buttons | Any `<button>` element in `front-actions` or `back-actions` slots SHALL automatically trigger flip |
| Data-Flip-Trigger | Buttons with `data-flip-trigger` attribute SHALL trigger flip on nearest `ck-flip-card` |
| Event Propagation | Custom button clicks SHALL stop event propagation to prevent double-triggering |
| Event Source | Custom button flips SHALL dispatch events with `source: 'button'` |
| Error Handling | Missing flip card for `data-flip-trigger` buttons SHALL be ignored without errors |
| Multiple Buttons | Multiple custom buttons in same action slot SHALL all function independently |
| Mixed Buttons | Custom buttons SHALL work alongside default toggle buttons |

## 11. Error Handling
Invalid orientation auto-corrected; other attributes silently ignored if invalid. Custom button functionality gracefully handles missing flip cards and invalid button configurations.

## 12. Out of Scope
- Nested flip sequencing animations.
- Built-in theming palettes.
- Complex button targeting (e.g., `data-flip-target` for specific card selection).
- Custom button styling or theming beyond CSS custom properties.

