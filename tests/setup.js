// Mock constructable stylesheets for Jest/jsdom
if (typeof CSSStyleSheet === 'undefined' || !CSSStyleSheet.prototype.replaceSync) {
  global.CSSStyleSheet = class CSSStyleSheet {
    constructor() {
      this._css = '';
    }
    
    replaceSync(css) {
      this._css = css;
    }
    
    replace(css) {
      this._css = css;
      return Promise.resolve(this);
    }
  };
}

// Mock adoptedStyleSheets on ShadowRoot
if (typeof ShadowRoot !== 'undefined') {
  Object.defineProperty(ShadowRoot.prototype, 'adoptedStyleSheets', {
    get() {
      return this._adoptedStyleSheets || [];
    },
    set(sheets) {
      this._adoptedStyleSheets = sheets;
    },
    configurable: true
  });
}