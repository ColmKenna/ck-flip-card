import { CkFlipCard } from '../../src/components/ck-flip-card/ck-flip-card';

// Narrow test global access to avoid repeated `as any`
type TestGlobals = {
  ResizeObserver?: any;
  WeakMap?: any;
  CSSStyleSheet?: any;
};
const testGlobals = global as unknown as TestGlobals;

// Preserve original ResizeObserver for restoration between tests
const OriginalResizeObserver = testGlobals.ResizeObserver;

const setOffsetHeight = (element: Element, value: number) => {
  Object.defineProperty(element, 'offsetHeight', {
    configurable: true,
    get: () => value,
  });
};

beforeAll(async () => {
  await customElements.whenDefined('ck-flip-card');
});

afterEach(() => {
  document.body.innerHTML = '';
  jest.restoreAllMocks();
  testGlobals.ResizeObserver = OriginalResizeObserver;
});

const appendCard = (attributes: Record<string, unknown> = {}) => {
  const card = document.createElement('ck-flip-card') as CkFlipCard;
  for (const [name, value] of Object.entries(attributes)) {
    if (typeof value === 'boolean') {
      if (value) card.setAttribute(name, '');
    } else if (value != null) {
      card.setAttribute(name, String(value));
    }
  }
  document.body.appendChild(card);
  return card;
};

describe('FlipCard', () => {
  test('constructor creates expected shadow DOM structure and toggle defaults', () => {
    const card = document.createElement('ck-flip-card') as CkFlipCard;
    expect(card).toBeInstanceOf(CkFlipCard);
    const shadow = card.shadowRoot;
    expect(shadow).toBeTruthy();
    expect(shadow!.querySelector('.container')).not.toBeNull();
    expect(shadow!.querySelector('.side.front')).not.toBeNull();
    expect(shadow!.querySelector('.side.back')).not.toBeNull();
    const toggles = shadow!.querySelectorAll('button.toggle');
    expect(toggles).toHaveLength(2);
    toggles.forEach(btn => {
      expect(btn.getAttribute('aria-label')).toBe('Flip card');
      expect(btn.getAttribute('part')).toBe('toggle');
    });
    const style = shadow!.querySelector('style');
    expect(style).not.toBeNull();
    expect(style!.textContent).toContain(':host');
  });

  test('connectedCallback applies default orientation and tabIndex', () => {
    const card = appendCard();
    expect(card.getAttribute('orientation')).toBe('horizontal');
    expect(card.tabIndex).toBe(0);
  });

  test('connectedCallback preserves provided orientation attribute', () => {
    const card = appendCard({ orientation: 'vertical' });
    expect(card.getAttribute('orientation')).toBe('vertical');
  });

  test('connectedCallback preserves existing tabindex attribute', () => {
    const card = document.createElement('ck-flip-card') as CkFlipCard;
    card.setAttribute('tabindex', '-1');
    document.body.appendChild(card);
    expect(card.tabIndex).toBe(-1);
  });

  test('title slot content toggles header class and placeholder visibility', () => {
    const card = document.createElement('ck-flip-card') as CkFlipCard;
    const frontTitle = document.createElement('h3');
    (frontTitle as HTMLElement).slot = 'front-title';
    frontTitle.textContent = 'Overview';
    card.appendChild(frontTitle);
    document.body.appendChild(card);

    const header = card.shadowRoot!.querySelector(
      '.side.front .header'
    ) as HTMLElement;
    const placeholder = header.querySelector(
      '.title-placeholder'
    ) as HTMLElement;
    expect(header.classList.contains('has-title-content')).toBe(true);
    expect(placeholder.classList.contains('hidden')).toBe(true);

    const backHeader = card.shadowRoot!.querySelector(
      '.side.back .header'
    ) as HTMLElement;
    expect(backHeader.classList.contains('has-title-content')).toBe(false);
    expect(
      backHeader
        .querySelector('.title-placeholder')!
        .classList.contains('hidden')
    ).toBe(false);
  });

  test('auto-height observes both sides and sets tallest height via CSS variable', () => {
    const observeMock = jest.fn();
    const disconnectMock = jest.fn();
    class TestResizeObserver {
      callback: () => void;
      constructor(callback: () => void) {
        this.callback = callback;
      }
      observe = (target: Element) => observeMock(target);
      disconnect = () => disconnectMock();
    }
    testGlobals.ResizeObserver = TestResizeObserver;

    const card = appendCard();
    const front = card.shadowRoot!.querySelector('.side.front') as Element;
    const back = card.shadowRoot!.querySelector('.side.back') as Element;

    setOffsetHeight(front, 120);
    setOffsetHeight(back, 240);

    card.autoHeight = true;

    expect(observeMock).toHaveBeenCalledWith(front);
    expect(observeMock).toHaveBeenCalledWith(back);
    expect(observeMock.mock.calls.length).toBeGreaterThanOrEqual(2);
    expect(card.style.getPropertyValue('--card-height')).toBe('240px');

    // cleanup override
    Reflect.deleteProperty(
      front as unknown as Record<string, unknown>,
      'offsetHeight'
    );
    Reflect.deleteProperty(
      back as unknown as Record<string, unknown>,
      'offsetHeight'
    );
  });

  test('disconnectedCallback removes resize observer and window listener', () => {
    const observeMock = jest.fn();
    const disconnectMock = jest.fn();
    class TestResizeObserver {
      callback: () => void;
      constructor(cb: () => void) {
        this.callback = cb;
      }
      observe = (target: Element) => observeMock(target);
      disconnect = () => disconnectMock();
    }
    testGlobals.ResizeObserver = TestResizeObserver;

    const card = appendCard();
    card.autoHeight = true;

    const equalizeSpy = jest.spyOn(
      card as unknown as { equalizeCardHeights: () => void },
      'equalizeCardHeights'
    ) as jest.SpyInstance;
    equalizeSpy.mockClear();

    window.dispatchEvent(new Event('resize'));
    expect(equalizeSpy).toHaveBeenCalledTimes(1);

    equalizeSpy.mockClear();
    card.remove();

    window.dispatchEvent(new Event('resize'));
    expect(equalizeSpy).not.toHaveBeenCalled();
    expect(disconnectMock).toHaveBeenCalledTimes(1);
  });

  test('clickable attribute enables card surface flip with bubbled event', () => {
    const card = appendCard({ clickable: true });
    const handler = jest.fn();
    document.body.addEventListener(
      'flip-card-change',
      handler as EventListener
    );

    const cardSurface = card.shadowRoot!.querySelector('.card') as Element;
    cardSurface.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(card.hasAttribute('flipped')).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);
    const event = handler.mock.calls[0][0];
    expect(event.detail).toEqual({ flipped: true, source: 'click' });
    expect(event.bubbles).toBe(true);
    expect(event.composed).toBe(true);
  });

  test('card surface click ignored when clickable attribute absent', () => {
    const card = appendCard();
    const handler = jest.fn();
    card.addEventListener('flip-card-change', handler as EventListener);

    const cardSurface = card.shadowRoot!.querySelector('.card') as Element;
    cardSurface.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(card.hasAttribute('flipped')).toBe(false);
    expect(handler).not.toHaveBeenCalled();
  });

  test('space key flips the card with keyboard source and prevents default', () => {
    const card = appendCard();
    const handler = jest.fn();
    card.addEventListener('flip-card-change', handler as EventListener);

    const event = new KeyboardEvent('keydown', {
      key: ' ',
      bubbles: true,
      cancelable: true,
    });
    card.dispatchEvent(event);

    expect((event as any).defaultPrevented).toBe(true);
    expect(card.hasAttribute('flipped')).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail).toEqual({
      flipped: true,
      source: 'keyboard',
    });

    handler.mockClear();
    card.flipped = false;
    const enterEvent = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    });
    card.dispatchEvent(enterEvent);

    expect((enterEvent as any).defaultPrevented).toBe(true);
    expect(card.hasAttribute('flipped')).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail).toEqual({
      flipped: true,
      source: 'keyboard',
    });
  });

  test('rotate toggles flipped attribute and dispatches composed bubbling event', () => {
    const card = appendCard();
    const handler = jest.fn();
    document.body.addEventListener(
      'flip-card-change',
      handler as EventListener
    );

    card.rotate();
    expect(card.hasAttribute('flipped')).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);
    let event = handler.mock.calls[0][0];
    expect(event.detail).toEqual({ flipped: true, source: 'method' });

    handler.mockClear();
    card.rotate('custom' as any);
    expect(card.hasAttribute('flipped')).toBe(false);
    expect(handler).toHaveBeenCalledTimes(1);
    event = handler.mock.calls[0][0];
    expect(event.detail).toEqual({ flipped: false, source: 'custom' });
  });

  test('showFront and showBack dispatch flip-card-change events for parity with user flips', () => {
    const card = appendCard();
    const handler = jest.fn();
    card.addEventListener('flip-card-change', handler as EventListener);

    card.showBack();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail).toEqual({
      flipped: true,
      source: 'method',
    });

    handler.mockClear();
    card.showFront();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail).toEqual({
      flipped: false,
      source: 'method',
    });
  });

  test('width property reflects attribute and CSS custom property', () => {
    const card = appendCard();
    card.width = '320px';
    expect(card.getAttribute('width')).toBe('320px');
    expect(card.style.getPropertyValue('--width')).toBe('320px');
    expect(card.width).toBe('320px');

    card.width = null;
    expect(card.getAttribute('width')).toBeNull();
    expect(card.style.getPropertyValue('--width')).toBe('');
    expect(card.width).toBe('');
  });

  test('invalid orientation values fall back to horizontal', () => {
    const card = appendCard();
    card.orientation = 'vertical' as any;
    expect(card.getAttribute('orientation')).toBe('vertical');

    card.orientation = 'diagonal' as any;
    expect(card.getAttribute('orientation')).toBe('horizontal');

    card.setAttribute('orientation', 'upside-down');
    expect(card.getAttribute('orientation')).toBe('horizontal');
  });

  test('flipped attribute syncs toggle aria-pressed values', () => {
    const card = appendCard();
    const frontToggle = card.shadowRoot!.querySelector(
      '.front .toggle'
    ) as HTMLElement;
    const backToggle = card.shadowRoot!.querySelector(
      '.back .toggle'
    ) as HTMLElement;

    card.flipped = true;
    expect(frontToggle.getAttribute('aria-pressed')).toBe('true');
    expect(backToggle.getAttribute('aria-pressed')).toBe('true');

    card.flipped = false;
    expect(frontToggle.getAttribute('aria-pressed')).toBe('false');
    expect(backToggle.getAttribute('aria-pressed')).toBe('false');
  });

  test('toggle buttons stop propagation and rotate with button source', () => {
    const card = appendCard();
    const handler = jest.fn();
    card.addEventListener('flip-card-change', handler as EventListener);

    const stopSpy = jest.spyOn(Event.prototype, 'stopPropagation');

    const frontToggle = card.shadowRoot!.querySelector(
      '.front .toggle'
    ) as Element;
    frontToggle.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(stopSpy).toHaveBeenCalled();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail).toEqual({
      flipped: true,
      source: 'button',
    });

    const backToggle = card.shadowRoot!.querySelector(
      '.back .toggle'
    ) as Element;
    handler.mockClear();
    stopSpy.mockClear();
    backToggle.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(stopSpy).toHaveBeenCalled();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail).toEqual({
      flipped: false,
      source: 'button',
    });
  });

  test('card click handler ignores nested button targets', () => {
    const card = appendCard({ clickable: true });
    const handler = jest.fn();
    card.addEventListener('flip-card-change', handler as EventListener);

    const slottedButton = document.createElement('button');
    slottedButton.slot = 'front';
    slottedButton.textContent = 'Nested';
    card.appendChild(slottedButton);

    slottedButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(handler).not.toHaveBeenCalled();
    expect(card.hasAttribute('flipped')).toBe(false);
  });

  test('orientation getter defaults to horizontal when attribute missing', () => {
    const card = document.createElement('ck-flip-card') as CkFlipCard;
    expect(card.orientation).toBe('horizontal');
  });

  test('height property reflects attribute and CSS custom property', () => {
    const card = appendCard();
    card.height = '280px';
    expect(card.getAttribute('height')).toBe('280px');
    expect(card.style.getPropertyValue('--height')).toBe('280px');
    expect(card.height).toBe('280px');

    card.height = undefined as any;
    expect(card.getAttribute('height')).toBeNull();
    expect(card.style.getPropertyValue('--height')).toBe('');
    expect(card.height).toBe('');
  });

  test('rotation speed property updates CSS custom property', () => {
    const card = appendCard();
    card.rotationSpeed = '750ms';
    expect(card.getAttribute('rotation-speed')).toBe('750ms');
    expect(card.style.getPropertyValue('--rotation-speed')).toBe('750ms');
    expect(card.rotationSpeed).toBe('750ms');

    card.rotationSpeed = null;
    expect(card.getAttribute('rotation-speed')).toBeNull();
    expect(card.style.getPropertyValue('--rotation-speed')).toBe('');
    expect(card.rotationSpeed).toBe('');
  });

  test('clickable property toggles attribute presence', () => {
    const card = appendCard();
    expect(card.hasAttribute('clickable')).toBe(false);

    card.clickable = true;
    expect(card.hasAttribute('clickable')).toBe(true);

    card.clickable = false;
    expect(card.hasAttribute('clickable')).toBe(false);
  });

  test('turning off auto-height disconnects existing resize observer', () => {
    const observeMock = jest.fn();
    const disconnectMock = jest.fn();
    class TestResizeObserver {
      callback: () => void;
      constructor(callback: () => void) {
        this.callback = callback;
      }
      observe = (target: Element) => observeMock(target);
      disconnect = () => disconnectMock();
    }
    testGlobals.ResizeObserver = TestResizeObserver;

    const card = appendCard();
    card.autoHeight = true;
    expect(observeMock).toHaveBeenCalled();

    card.autoHeight = false;
    expect(disconnectMock).toHaveBeenCalledTimes(1);
  });

  test('slotchange ignores whitespace-only and non-element assigned nodes', () => {
    const card = appendCard();
    const slot = card.shadowRoot!.querySelector(
      'slot[name="front-title"]'
    ) as HTMLSlotElement;
    const assignedMock = jest
      .spyOn(slot, 'assignedNodes')
      .mockReturnValue([
        { nodeType: Node.TEXT_NODE, textContent: '   ' } as any,
        { nodeType: Node.COMMENT_NODE } as any,
      ]);

    const header = card.shadowRoot!.querySelector(
      '.side.front .header'
    ) as HTMLElement;
    const placeholder = header.querySelector(
      '.title-placeholder'
    ) as HTMLElement;

    slot.dispatchEvent(new Event('slotchange'));

    expect(assignedMock).toHaveBeenCalled();
    expect(header.classList.contains('has-title-content')).toBe(false);
    expect(placeholder.classList.contains('hidden')).toBe(false);
  });

  test('reconnecting handles removed title slots gracefully', () => {
    const card = appendCard();
    const frontSlot = card.shadowRoot!.querySelector(
      'slot[name="front-title"]'
    );
    const backSlot = card.shadowRoot!.querySelector('slot[name="back-title"]');
    frontSlot?.remove();
    backSlot?.remove();

    expect(() => {
      card.disconnectedCallback();
      card.connectedCallback();
    }).not.toThrow();

    expect(
      card.shadowRoot!.querySelector('slot[name="front-title"]')
    ).toBeNull();
    expect(
      card.shadowRoot!.querySelector('slot[name="back-title"]')
    ).toBeNull();
  });

  test('header border update no-ops when header missing', () => {
    const card = appendCard();
    const slot = card.shadowRoot!.querySelector(
      'slot[name="front-title"]'
    ) as HTMLSlotElement;
    const header = card.shadowRoot!.querySelector(
      '.side.front .header'
    ) as HTMLElement;
    header.remove();

    expect(() => slot.dispatchEvent(new Event('slotchange'))).not.toThrow();
  });

  test('title placeholder guard handles missing placeholder element', () => {
    const card = appendCard();
    const placeholder = card.shadowRoot!.querySelector(
      '.side.front .title-placeholder'
    ) as HTMLElement;
    placeholder.remove();

    const slot = card.shadowRoot!.querySelector(
      'slot[name="front-title"]'
    ) as HTMLSlotElement;
    slot.dispatchEvent(new Event('slotchange'));

    const header = card.shadowRoot!.querySelector(
      '.side.front .header'
    ) as HTMLElement;
    expect(header.classList.contains('has-title-content')).toBe(false);
  });
});

describe('FlipCard environment fallbacks', () => {
  test('creates fresh template instances when WeakMap is unavailable', async () => {
    const originalWeakMap = testGlobals.WeakMap;
    const originalCreateElement = document.createElement.bind(document);

    const templateInstances: Element[] = [];

    try {
      await jest.isolateModulesAsync(async () => {
        testGlobals.WeakMap = undefined;

        jest.spyOn(document, 'createElement').mockImplementation(((
          tagName: string,
          ...args: any[]
        ) => {
          const element = originalCreateElement(tagName, ...(args as any));
          if (tagName === 'template') {
            templateInstances.push(element);
          }
          return element;
        }) as any);

        const { CkFlipCard: IsolatedFlipCard } = await import(
          '../../src/components/ck-flip-card/ck-flip-card'
        );
        const tagName = 'ck-flip-card-weakmap';
        if (!customElements.get(tagName)) {
          customElements.define(tagName, IsolatedFlipCard);
        }
        document.createElement(tagName);
        document.createElement(tagName);
      });
    } finally {
      testGlobals.WeakMap = originalWeakMap;
    }

    expect(templateInstances.length).toBeGreaterThanOrEqual(2);
    expect(templateInstances[0]).not.toBe(templateInstances[1]);
  });

  test('uses constructable stylesheets when supported by the environment', async () => {
    const originalCSSStyleSheet = testGlobals.CSSStyleSheet;
    const adoptedDescriptor = Object.getOwnPropertyDescriptor(
      ShadowRoot.prototype,
      'adoptedStyleSheets'
    );

    const replaceCalls: string[] = [];

    try {
      await jest.isolateModulesAsync(async () => {
        class FakeSheet {
          replaceSync(css: string) {
            replaceCalls.push(css);
          }
        }

        testGlobals.CSSStyleSheet = FakeSheet as any;
        Object.defineProperty(ShadowRoot.prototype, 'adoptedStyleSheets', {
          configurable: true,
          get() {
            return (this as any)._sheets || [];
          },
          set(value) {
            (this as any)._sheets = value;
          },
        });

        const { CkFlipCard: IsolatedFlipCard } = await import(
          '../../src/components/ck-flip-card/ck-flip-card'
        );
        const tagName = 'ck-flip-card-constructable';
        if (!customElements.get(tagName)) {
          customElements.define(tagName, IsolatedFlipCard);
        }
        const card = document.createElement(tagName) as any;
        expect(card.shadowRoot.adoptedStyleSheets).toHaveLength(1);
      });
    } finally {
      if (adoptedDescriptor) {
        Object.defineProperty(
          ShadowRoot.prototype,
          'adoptedStyleSheets',
          adoptedDescriptor
        );
      } else {
        delete (ShadowRoot.prototype as any).adoptedStyleSheets;
      }
      testGlobals.CSSStyleSheet = originalCSSStyleSheet;
    }

    expect(replaceCalls.length).toBe(1);
    expect(replaceCalls[0]).toContain(':host');
  });

  test('falls back to innerHTML population when template content is unavailable', async () => {
    const originalCreateElement = document.createElement.bind(document);

    await jest.isolateModulesAsync(async () => {
      jest.spyOn(document, 'createElement').mockImplementation(((
        tagName: string,
        ...args: any[]
      ) => {
        if (tagName === 'template') {
          return { innerHTML: '' };
        }
        return originalCreateElement(tagName, ...(args as any));
      }) as any);

      const appendSpy = jest.spyOn(ShadowRoot.prototype, 'appendChild');

      const { CkFlipCard: IsolatedFlipCard } = await import(
        '../../src/components/ck-flip-card/ck-flip-card'
      );
      const tagName = 'ck-flip-card-template-fallback';
      if (!customElements.get(tagName)) {
        customElements.define(tagName, IsolatedFlipCard);
      }
      const card = document.createElement(tagName) as any;

      expect(appendSpy).not.toHaveBeenCalled();
      expect(card.shadowRoot.innerHTML).toContain('class="container"');
    });
  });
});
