// CK Flip Card Web Component (extracted)
// Using constructable stylesheet when supported for better style encapsulation reuse.

const CK_FLIP_CARD_STYLES = `
  :host {
    display: inline-block;
    width: var(--_width, 300px);
    height: var(--_height, 300px);
  }

  .container {
    width: 100%;
    height: 100%;
    perspective: var(--perspective, 1000px);
  }
  .card {
    width: 100%;
    height: 100%;
    position: relative;
    transform-style: preserve-3d;
    transition: transform var(--rotation-speed, var(--transition, 0.6s));
    will-change: transform;
  }
  :host([clickable]) .card { cursor: pointer; }

  :host([flipped][orientation="vertical"]) .card { transform: rotateX(180deg); }
  :host([flipped]:not([orientation])), :host([flipped][orientation="horizontal"]) .card { transform: rotateY(180deg); }

  .side {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    backface-visibility: hidden;
    background: var(--bg, #fff);
    /* ensure text inside the card follows the page text color when provided */
    color: var(--page-text, currentColor);
    border: 1px solid var(--border-color, #ccc);
    border-radius: var(--border-radius, 10px);
    box-shadow: var(--elevation, 0 4px 8px rgba(0,0,0,0.1));
    overflow: clip;
  }

  :host([orientation="vertical"]) .side.back { transform: rotateX(180deg); }
  :host(:not([orientation])), :host([orientation="horizontal"]) .side.back { transform: rotateY(180deg); }

  .header {
    display: grid;
    grid-template-areas: "title actions";
    grid-template-columns: auto 80px;
    align-items: center;
    height: var(--header-height, 40px);
    padding-inline: 10px;
    box-sizing: border-box;
  }
  .header .title-placeholder {
    grid-area: title;
    display: block;
  }
  .header .title-placeholder.hidden {
    display: none;
  }
  .header slot[name$="-title"] {
    grid-area: title;
  }
  .header slot[name$="-actions"] {
    grid-area: actions;
  }
  .header.has-title-content {
    border-bottom: 1px solid var(--border-color, #ccc);
  }
  .header ::slotted(*) { margin: 0; font: inherit; }

  button.toggle {
    font: inherit;
    padding: 6px 10px;
    background: transparent;
    border: 1px solid var(--border-color, #ccc);
    border-radius: 6px;
    color: inherit; /* use the card/page font color */
    cursor: pointer;
  }
  button.toggle:hover { background: #f0f0f0; }
  button.toggle:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }

  .content {
    padding: 10px;
    box-sizing: border-box;
    height: calc(100% - var(--header-height, 40px));
    overflow: auto;
  }

  :host([auto-height]) .card { height: fit-content; }
  :host([auto-height]) .side {
    height: fit-content;
    min-height: var(--card-height, auto);
  }
  :host([auto-height]) .content {
    height: calc(var(--card-height, auto) - var(--header-height, 40px));
  }
`;

const CK_FLIP_CARD_TEMPLATE_HTML = `
  <div class="container" part="container">
    <div class="card" part="card">
      <section class="side front" part="front">
        <header class="header" part="header">
          <div class="title-placeholder"></div>
          <slot name="front-title"></slot>
          <slot name="front-actions">
            <button type="button" class="toggle" part="toggle" aria-label="Flip card">Flip</button>
          </slot>
        </header>
        <div class="content" part="content">
          <slot name="front"></slot>
        </div>
      </section>

      <section class="side back" part="back">
        <header class="header" part="header">
          <div class="title-placeholder"></div>
          <slot name="back-title"></slot>
          <slot name="back-actions">
            <button type="button" class="toggle" part="toggle" aria-label="Flip card">Flip</button>
          </slot>
        </header>
        <div class="content" part="content">
          <slot name="back"></slot>
        </div>
      </section>
    </div>
  </div>
`;

const templateCache: WeakMap<Document, HTMLTemplateElement> | null =
  typeof WeakMap !== 'undefined' ? new WeakMap() : null;
const getCkFlipCardTemplate = (doc: Document): HTMLTemplateElement | null => {
  if (!doc || !('createElement' in doc)) return null;
  if (!templateCache) {
    const template = doc.createElement('template');
    template.innerHTML = CK_FLIP_CARD_TEMPLATE_HTML;
    return template;
  }
  let template = templateCache.get(doc);
  if (!template) {
    template = doc.createElement('template');
    template.innerHTML = CK_FLIP_CARD_TEMPLATE_HTML;
    templateCache.set(doc, template);
  }
  return template;
};

const supportsConstructableStylesheets =
  typeof CSSStyleSheet !== 'undefined' &&
  typeof ShadowRoot !== 'undefined' &&
  'adoptedStyleSheets' in ShadowRoot.prototype &&
  'replaceSync' in CSSStyleSheet.prototype;

let ckFlipCardStylesheet: CSSStyleSheet | undefined;

if (supportsConstructableStylesheets) {
  ckFlipCardStylesheet = new CSSStyleSheet();
  ckFlipCardStylesheet.replaceSync(CK_FLIP_CARD_STYLES);
}

// Add TypeScript type definitions and global augmentations for the flip event
interface FlipCardEventDetail {
  flipped: boolean;
  source: FlipSource;
}

declare global {
  interface HTMLElementTagNameMap {
    'ck-flip-card': CkFlipCard;
  }
  interface HTMLElementEventMap {
    'flip-card-change': CustomEvent<FlipCardEventDetail>;
  }
}

// Common exported union types used across the component
export type FlipSource = 'method' | 'button' | 'click' | 'keyboard';
export type Orientation = 'horizontal' | 'vertical';

export class CkFlipCard extends HTMLElement {
  static get observedAttributes() {
    return [
      'orientation',
      'auto-height',
      'flipped',
      'clickable',
      'width',
      'height',
      'rotation-speed',
    ];
  }

  #cleanup: (() => void)[] = [];
  #resizeObserver: ResizeObserver | null = null;
  #root: ShadowRoot;
  #card!: HTMLElement;
  #front!: HTMLElement;
  #back!: HTMLElement;
  #frontToggle: HTMLButtonElement | null = null;
  #backToggle: HTMLButtonElement | null = null;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    this.#root = root;
    const doc = this.ownerDocument || document;
    const template = getCkFlipCardTemplate(doc);
    if (template?.content) {
      const fragment = template.content.cloneNode(true);
      root.appendChild(fragment);
    } else {
      root.innerHTML = CK_FLIP_CARD_TEMPLATE_HTML;
    }

    if (ckFlipCardStylesheet && 'adoptedStyleSheets' in root) {
      root.adoptedStyleSheets = [
        ...root.adoptedStyleSheets,
        ckFlipCardStylesheet,
      ];
    } else {
      const style =
        doc?.createElement?.('style') ?? document.createElement('style');
      style.textContent = CK_FLIP_CARD_STYLES;
      root.prepend(style);
    }
  }

  connectedCallback() {
    if (!this.hasAttribute('orientation'))
      this.setAttribute('orientation', 'horizontal');

    this.#card = this.#root.querySelector('.card') as HTMLElement;
    this.#front = this.#root.querySelector('.side.front') as HTMLElement;
    this.#back = this.#root.querySelector('.side.back') as HTMLElement;
    this.#frontToggle = this.#root.querySelector('.front .toggle');
    this.#backToggle = this.#root.querySelector('.back .toggle');

    const onFrontToggle = (e: MouseEvent) => {
      e.stopPropagation();
      this.rotate('button');
    };
    const onBackToggle = (e: MouseEvent) => {
      e.stopPropagation();
      this.rotate('button');
    };
    this.#frontToggle?.addEventListener('click', onFrontToggle);
    this.#backToggle?.addEventListener('click', onBackToggle);
    this.#cleanup.push(() =>
      this.#frontToggle?.removeEventListener('click', onFrontToggle)
    );
    this.#cleanup.push(() =>
      this.#backToggle?.removeEventListener('click', onBackToggle)
    );

    const onCardClick = (e: MouseEvent) => {
      if (!this.clickable) return;
      const isButton =
        e.target instanceof Element && e.target.closest('button');
      if (isButton) return;
      this.rotate('click');
    };
    this.#card.addEventListener('click', onCardClick);
    this.#cleanup.push(() =>
      this.#card.removeEventListener('click', onCardClick)
    );

    this.#setupAutoHeight();

    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this.rotate('keyboard');
      }
    };
    this.addEventListener('keydown', onKeydown);
    this.#cleanup.push(() => this.removeEventListener('keydown', onKeydown));

    this.#syncDimensionAttributes();
    this.equalizeCardHeights();

    // Set up slot observers for dynamic header border management
    this.#setupSlotObservers();

    // Set up action slot event listeners for custom buttons
    this.#setupActionSlotListeners();

    // Set up global data-flip-trigger handler
    this.#setupGlobalFlipTriggerHandler();

    // Initialize header border states
    this.#updateHeaderBorderState('front');
    this.#updateHeaderBorderState('back');
  }

  disconnectedCallback(): void {
    this.#cleanup.splice(0).forEach(fn => fn());
    if (this.#resizeObserver) {
      this.#resizeObserver.disconnect();
      this.#resizeObserver = null;
    }
  }

  #syncDimensionAttributes(): void {
    const width = this.getAttribute('width');
    if (width) {
      this.style.setProperty('--width', width);
    } else {
      this.style.removeProperty('--width');
    }

    const height = this.getAttribute('height');
    if (height) {
      this.style.setProperty('--height', height);
    } else {
      this.style.removeProperty('--height');
    }
  }

  attributeChangedCallback(name: string): void {
    if (name === 'orientation') {
      const val = this.getAttribute('orientation');
      if (val !== 'horizontal' && val !== 'vertical') {
        this.setAttribute('orientation', 'horizontal');
      }
    }
    if (name === 'auto-height') {
      this.#setupAutoHeight();
      this.equalizeCardHeights();
    }
    if (name === 'width' || name === 'height') {
      this.#syncDimensionAttributes();
      this.equalizeCardHeights();
    }
    if (name === 'flipped') {
      const is = this.flipped;
      this.#frontToggle?.setAttribute('aria-pressed', String(is));
      this.#backToggle?.setAttribute('aria-pressed', String(is));
    }
    if (name === 'rotation-speed') {
      const speed = this.getAttribute('rotation-speed');
      if (speed) {
        this.style.setProperty('--rotation-speed', speed);
      } else {
        this.style.removeProperty('--rotation-speed');
      }
    }
  }

  get orientation(): Orientation {
    const val = this.getAttribute('orientation');
    return val === 'vertical' ? 'vertical' : 'horizontal';
  }
  set orientation(v: Orientation) {
    this.setAttribute(
      'orientation',
      v === 'vertical' ? 'vertical' : 'horizontal'
    );
  }

  get flipped(): boolean {
    return this.hasAttribute('flipped');
  }
  set flipped(v: boolean) {
    if (v) {
      this.setAttribute('flipped', '');
    } else {
      this.removeAttribute('flipped');
    }
  }

  get autoHeight(): boolean {
    return this.hasAttribute('auto-height');
  }
  set autoHeight(v: boolean) {
    if (v) {
      this.setAttribute('auto-height', '');
    } else {
      this.removeAttribute('auto-height');
    }
  }

  get clickable(): boolean {
    return this.hasAttribute('clickable');
  }
  set clickable(v: boolean) {
    if (v) {
      this.setAttribute('clickable', '');
    } else {
      this.removeAttribute('clickable');
    }
  }

  get width(): string {
    return this.getAttribute('width') || '';
  }
  set width(v: string | null) {
    if (v == null) {
      this.removeAttribute('width');
    } else {
      this.setAttribute('width', v);
    }
  }
  get height(): string {
    return this.getAttribute('height') || '';
  }
  set height(v: string | null) {
    if (v == null) {
      this.removeAttribute('height');
    } else {
      this.setAttribute('height', v);
    }
  }

  get rotationSpeed(): string {
    return this.getAttribute('rotation-speed') || '';
  }
  set rotationSpeed(v: string | null) {
    if (v == null) {
      this.removeAttribute('rotation-speed');
    } else {
      this.setAttribute('rotation-speed', v);
    }
  }

  rotate(source: FlipSource = 'method'): void {
    this.flipped = !this.flipped;
    this.dispatchEvent(
      new CustomEvent('flip-card-change', {
        detail: { flipped: this.flipped, source },
        bubbles: true,
        composed: true,
      })
    );
  }
  showFront(): void {
    this.flipped = false;
    this.dispatchEvent(
      new CustomEvent('flip-card-change', {
        detail: { flipped: this.flipped, source: 'method' },
        bubbles: true,
        composed: true,
      })
    );
  }
  showBack(): void {
    this.flipped = true;
    this.dispatchEvent(
      new CustomEvent('flip-card-change', {
        detail: { flipped: this.flipped, source: 'method' },
        bubbles: true,
        composed: true,
      })
    );
  }

  equalizeCardHeights(): void {
    if (!this.autoHeight) return;

    this.style.setProperty('--card-height', 'auto');

    const prevFront = this.#front.style.height;
    const prevBack = this.#back.style.height;
    this.#front.style.height = 'fit-content';
    this.#back.style.height = 'fit-content';

    const frontHeight = this.#front.offsetHeight;
    const backHeight = this.#back.offsetHeight;

    const maxHeight = Math.max(frontHeight, backHeight);
    if (Number.isFinite(maxHeight) && maxHeight > 0) {
      this.style.setProperty('--card-height', `${maxHeight}px`);
    }

    this.#front.style.height = prevFront;
    this.#back.style.height = prevBack;
  }

  #setupAutoHeight(): void {
    if (this.#resizeObserver) {
      this.#resizeObserver.disconnect();
      this.#resizeObserver = null;
    }
    this.#cleanup = this.#cleanup.filter(Boolean);

    if (!this.autoHeight) return;

    this.#resizeObserver = new ResizeObserver(() => this.equalizeCardHeights());
    this.#resizeObserver.observe(this.#front);
    this.#resizeObserver.observe(this.#back);

    const onWindowResize = () => this.equalizeCardHeights();
    window.addEventListener('resize', onWindowResize, { passive: true });
    this.#cleanup.push(() =>
      window.removeEventListener('resize', onWindowResize)
    );
  }

  /**
   * Checks if a slot has meaningful content (non-empty text or element nodes)
   * @param {string} slotName - The name of the slot to check
   * @returns {boolean} True if the slot has meaningful content, false otherwise
   */
  #hasSlotContent(slotName: string): boolean {
    const slot = this.#root.querySelector(`slot[name="${slotName}"]`);
    if (!slot || !(slot instanceof HTMLSlotElement)) return false;

    const assignedNodes = slot.assignedNodes();

    return assignedNodes.some(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        // Check if text node has non-whitespace content
        const txt = node.textContent || '';
        return txt.trim().length > 0;
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        // Element nodes are considered meaningful content
        return true;
      }
      // Ignore other node types (comments, etc.)
      return false;
    });
  }

  /**
   * Updates the header border state for a specific side based on title slot content
   * @param {string} side - Either 'front' or 'back'
   */
  #updateHeaderBorderState(side: 'front' | 'back' | string): void {
    if (side !== 'front' && side !== 'back') {
      window?.console?.warn(
        `Invalid side parameter: ${side}. Expected 'front' or 'back'.`
      );
      return;
    }

    const header = this.#root.querySelector(`.side.${side} .header`);
    if (!header) return;

    const titleSlotName = `${side}-title`;
    const hasContent = this.#hasSlotContent(titleSlotName);

    if (hasContent) {
      header.classList.add('has-title-content');
    } else {
      header.classList.remove('has-title-content');
    }

    // Manage title placeholder visibility
    this.#updateTitlePlaceholder(side, hasContent);
  }

  /**
   * Updates the visibility of the title placeholder div
   * @param {string} side - Either 'front' or 'back'
   * @param {boolean} hasContent - Whether the title slot has content
   */
  #updateTitlePlaceholder(
    side: 'front' | 'back' | string,
    hasContent: boolean
  ): void {
    const header = this.#root.querySelector(`.side.${side} .header`);
    if (!header) return;

    const placeholder = header.querySelector('.title-placeholder');
    if (!placeholder) return;

    if (hasContent) {
      placeholder.classList.add('hidden');
    } else {
      placeholder.classList.remove('hidden');
    }
  }

  /**
   * Sets up event listeners for slot changes on title slots
   */
  #setupSlotObservers(): void {
    const frontTitleSlot = this.#root.querySelector('slot[name="front-title"]');
    const backTitleSlot = this.#root.querySelector('slot[name="back-title"]');

    if (frontTitleSlot) {
      const onFrontSlotChange = () => this.#updateHeaderBorderState('front');
      frontTitleSlot.addEventListener('slotchange', onFrontSlotChange);
      this.#cleanup.push(() =>
        frontTitleSlot.removeEventListener('slotchange', onFrontSlotChange)
      );
    }

    if (backTitleSlot) {
      const onBackSlotChange = () => this.#updateHeaderBorderState('back');
      backTitleSlot.addEventListener('slotchange', onBackSlotChange);
      this.#cleanup.push(() =>
        backTitleSlot.removeEventListener('slotchange', onBackSlotChange)
      );
    }
  }

  /**
   * Sets up event listeners on action slots to handle clicks from custom buttons
   */
  #setupActionSlotListeners(): void {
    const frontActionsSlot = this.#root.querySelector(
      'slot[name="front-actions"]'
    );
    const backActionsSlot = this.#root.querySelector(
      'slot[name="back-actions"]'
    );

    if (frontActionsSlot) {
      const onFrontActionClick = (e: Event) => this.#handleActionSlotClick(e);
      frontActionsSlot.addEventListener('click', onFrontActionClick);
      this.#cleanup.push(() =>
        frontActionsSlot.removeEventListener('click', onFrontActionClick)
      );
    }

    if (backActionsSlot) {
      const onBackActionClick = (e: Event) => this.#handleActionSlotClick(e);
      backActionsSlot.addEventListener('click', onBackActionClick);
      this.#cleanup.push(() =>
        backActionsSlot.removeEventListener('click', onBackActionClick)
      );
    }
  }

  /**
   * Handles click events from buttons within action slots
   * @param {Event} event - The click event
   */
  #handleActionSlotClick(event: Event): void {
    const target = event.target as Element;

    // Only handle button elements (ignore other elements even with data-flip-trigger)
    const isButton = target.tagName === 'BUTTON';

    if (isButton) {
      // Stop propagation to prevent double-triggering with existing card click handlers
      event.stopPropagation();

      // Trigger the flip with 'button' source to match existing behavior
      this.rotate('button');
    }
  }

  /**
   * Sets up global event listener for data-flip-trigger buttons outside the component
   */
  #setupGlobalFlipTriggerHandler(): void {
    const onGlobalClick = (event: Event) => {
      const target = event.target as Element;

      // Only handle button elements with data-flip-trigger attribute
      if (
        target.tagName === 'BUTTON' &&
        target.hasAttribute('data-flip-trigger')
      ) {
        // First try to find the nearest ck-flip-card parent
        let flipCard = target.closest('ck-flip-card') as CkFlipCard;

        // If no parent found, look for sibling ck-flip-card elements
        if (!flipCard && target.parentElement) {
          flipCard = target.parentElement.querySelector(
            'ck-flip-card'
          ) as CkFlipCard;
        }

        if (flipCard) {
          // Stop propagation to prevent double-triggering
          event.stopPropagation();

          // Trigger the flip on the found card
          flipCard.rotate('button');
        }
        // If no card found, do nothing (graceful handling)
      }
    };

    document.addEventListener('click', onGlobalClick);
    this.#cleanup.push(() =>
      document.removeEventListener('click', onGlobalClick)
    );
  }
}

if (!customElements.get('ck-flip-card')) {
  customElements.define('ck-flip-card', CkFlipCard);
}
