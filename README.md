# Web Component Library

A modern web component library built with TypeScript and Rollup, designed to be lightweight, reusable, and easy to integrate into any web project. Published to GitHub Packages for easy distribution and version management.

## 🚀 Features

- **Modern Web Components**: Built using native Custom Elements API
- **TypeScript Support**: Full TypeScript definitions included
- **Multiple Build Formats**: UMD, ES modules, and minified versions
- **GitHub Packages**: Published to GitHub Packages for easy distribution
- **Development Server**: Built-in development server for testing

## 📦 Installation

### Via GitHub Packages

First, configure npm to use GitHub Packages for this scope. Create or update your `.npmrc` file:

```
@colmkenna:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=YOUR_GITHUB_TOKEN
```

Then install the package:

```bash
npm install @colmkenna/ck-webcomponents
```

### Via CDN (if published to a CDN)

```html
<script src="https://unpkg.com/@colmkenna/ck-webcomponents@latest/dist/ck-flip-card/ck-flip-card.min.js"></script>
```

Then import in your JavaScript:

```javascript
import '@colmkenna/ck-webcomponents';
```

Or import specific components:

```javascript
import { CkFlipCard } from '@colmkenna/ck-webcomponents';
```

## 🧩 Components

### CK Flip Card Component

A flexible flip card component useful for showing two faces (front/back) with configurable orientation, size, and flip triggers. Supports custom buttons in action slots and declarative flip triggers.

#### Basic Usage

```html
<!-- Basic usage -->
<ck-flip-card></ck-flip-card>

<!-- With clickable surface -->
<ck-flip-card clickable></ck-flip-card>

<!-- With orientation -->
<ck-flip-card orientation="vertical"></ck-flip-card>
```

#### Custom Button Flip Functionality

The component supports custom buttons that can trigger the flip functionality in multiple ways:

##### 1. Buttons in Action Slots

Any button placed in the `front-actions` or `back-actions` slots will automatically trigger the flip when clicked:

```html
<ck-flip-card>
  <span slot="front-title">Custom Actions</span>
  <div slot="front">Front content</div>
  <span slot="back-title">Back Side</span>
  <div slot="back">Back content</div>
  
  <!-- Custom button in front-actions slot -->
  <div slot="front-actions">
    <button style="background: #007bff; color: white; padding: 8px 16px; border: none; border-radius: 4px;">
      Custom Flip
    </button>
  </div>
  
  <!-- Custom button in back-actions slot -->
  <div slot="back-actions">
    <button style="background: #28a745; color: white; padding: 8px 16px; border: none; border-radius: 4px;">
      Flip Back
    </button>
  </div>
</ck-flip-card>
```

##### 2. Data-Flip-Trigger Attribute

Use the `data-flip-trigger` attribute on any button to make it automatically trigger the nearest flip card:

```html
<!-- Button inside the component -->
<ck-flip-card id="my-card">
  <div slot="front">
    <p>Front content</p>
    <button data-flip-trigger>Flip to Back</button>
  </div>
  <div slot="back">
    <p>Back content</p>
    <button data-flip-trigger>Flip to Front</button>
  </div>
</ck-flip-card>

<!-- External button that controls the card -->
<div>
  <ck-flip-card id="controlled-card">
    <div slot="front">This card can be controlled externally</div>
    <div slot="back">External control works!</div>
  </ck-flip-card>
  
  <button data-flip-trigger>External Flip Button</button>
</div>
```

##### 3. Manual Event Handling

For more control, you can manually wire up custom buttons using JavaScript:

```html
<ck-flip-card id="manual-card">
  <div slot="front">Manual control example</div>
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

#### Event Propagation and Best Practices

- **Automatic Event Handling**: Buttons in action slots automatically prevent event bubbling to avoid double-triggering
- **Data-Flip-Trigger**: Buttons with `data-flip-trigger` automatically stop event propagation
- **Event Source Tracking**: All custom button flips dispatch `flip-card-change` events with `source: 'button'`
- **Graceful Fallback**: If no flip card is found for `data-flip-trigger` buttons, the click is ignored without errors

#### Multiple Custom Buttons

You can have multiple custom buttons in the same action slot:

```html
<ck-flip-card>
  <div slot="front">Multiple button example</div>
  <div slot="back">All buttons work!</div>
  
  <div slot="front-actions">
    <button style="margin-right: 8px;">Flip</button>
    <button style="margin-right: 8px;">Also Flips</button>
    <button>Me Too!</button>
  </div>
</ck-flip-card>
```

#### Mixed Default and Custom Buttons

Custom buttons work alongside the default toggle buttons:

```html
<ck-flip-card>
  <div slot="front">Mixed button example</div>
  <div slot="back">Both default and custom buttons work</div>
  
  <!-- This slot will show both default toggle button AND custom button -->
  <div slot="front-actions">
    <button style="background: #dc3545; color: white; padding: 4px 8px; border: none; border-radius: 4px;">
      Custom
    </button>
  </div>
  <!-- Back side will show only the default toggle button -->
</ck-flip-card>
```

### CK Flip Card API Reference

#### Attributes

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `orientation` | `"horizontal"` \| `"vertical"` | `"horizontal"` | Flip axis direction |
| `flipped` | `boolean` | `false` | Current flip state |
| `clickable` | `boolean` | `false` | Makes the entire card surface clickable |
| `auto-height` | `boolean` | `false` | Automatically adjusts height to fit content |
| `width` | `string` | `"300px"` | Card width (CSS value) |
| `height` | `string` | `"300px"` | Card height (CSS value) |
| `rotation-speed` | `string` | `"0.6s"` | Animation duration for flip transition |

#### Properties

All attributes are also available as JavaScript properties:

```javascript
const card = document.querySelector('ck-flip-card');

// Getters and setters
card.orientation = 'vertical';
card.flipped = true;
card.clickable = true;
card.autoHeight = true;
card.width = '400px';
card.height = '250px';
card.rotationSpeed = '0.3s';

console.log(card.flipped); // true
```

#### Methods

| Method | Parameters | Description |
|--------|------------|-------------|
| `rotate(source?)` | `source?: FlipSource` | Toggles the flip state. Source can be `'method'`, `'button'`, `'click'`, or `'keyboard'` |
| `showFront()` | - | Shows the front side (sets `flipped = false`) |
| `showBack()` | - | Shows the back side (sets `flipped = true`) |
| `equalizeCardHeights()` | - | Recalculates and equalizes heights when `auto-height` is enabled |

```javascript
const card = document.querySelector('ck-flip-card');

// Flip the card programmatically
card.rotate('method');

// Show specific sides
card.showFront();
card.showBack();

// Recalculate heights (useful after dynamic content changes)
card.equalizeCardHeights();
```

#### Events

| Event | Detail Type | Description |
|-------|-------------|-------------|
| `flip-card-change` | `FlipCardEventDetail` | Fired whenever the card flips |

```typescript
interface FlipCardEventDetail {
  flipped: boolean;    // New flip state
  source: FlipSource;  // What triggered the flip
}

type FlipSource = 'method' | 'button' | 'click' | 'keyboard';
```

```javascript
card.addEventListener('flip-card-change', (event) => {
  console.log('Card flipped:', event.detail.flipped);
  console.log('Triggered by:', event.detail.source);
});
```

#### Slots

| Slot Name | Description |
|-----------|-------------|
| `front` | Main content for the front side |
| `back` | Main content for the back side |
| `front-title` | Title area for the front side |
| `back-title` | Title area for the back side |
| `front-actions` | Action buttons for the front side (default: flip button) |
| `back-actions` | Action buttons for the back side (default: flip button) |

#### CSS Custom Properties

| Property | Default | Description |
|----------|---------|-------------|
| `--bg` | `#fff` | Card background color |
| `--border-color` | `#ccc` | Border color |
| `--border-radius` | `10px` | Border radius |
| `--elevation` | `0 4px 8px rgba(0,0,0,0.1)` | Box shadow |
| `--header-height` | `40px` | Height of the header area |
| `--perspective` | `1000px` | 3D perspective for flip animation |
| `--rotation-speed` | `0.6s` | Animation duration (can also use `rotation-speed` attribute) |
| `--page-text` | `currentColor` | Text color inside the card |

```css
ck-flip-card {
  --bg: #f8f9fa;
  --border-color: #dee2e6;
  --border-radius: 12px;
  --elevation: 0 8px 16px rgba(0,0,0,0.15);
  --header-height: 48px;
  --rotation-speed: 0.4s;
}
```

#### Accessibility and Best Practices

##### Keyboard Navigation
- The flip card is focusable and supports keyboard navigation
- Press `Space` or `Enter` to flip the card when focused
- Custom buttons should include appropriate `aria-label` attributes

```html
<ck-flip-card>
  <div slot="front-actions">
    <button aria-label="Flip to back side">
      Custom Flip
    </button>
  </div>
</ck-flip-card>
```

##### Screen Reader Support
- Use semantic HTML in your slot content
- Provide meaningful titles and content
- Consider adding `aria-live` regions for dynamic content

```html
<ck-flip-card>
  <h3 slot="front-title">Product Information</h3>
  <div slot="front">
    <p>Product details and description</p>
  </div>
  
  <h3 slot="back-title">Specifications</h3>
  <div slot="back" aria-live="polite">
    <p>Technical specifications</p>
  </div>
</ck-flip-card>
```

##### Performance Considerations
- Use `auto-height` sparingly as it triggers layout recalculations
- Call `equalizeCardHeights()` after dynamic content changes
- Consider using CSS `will-change: transform` for better animation performance (already included)

##### Event Handling Best Practices
- Custom buttons in action slots automatically prevent event bubbling
- Use `data-flip-trigger` for simple declarative flip buttons
- For complex interactions, use manual event handling with the `rotate()` method
- Always check for the component's existence before calling methods

```javascript
// Good: Check if element exists and has the method
const card = document.getElementById('my-card');
if (card && typeof card.rotate === 'function') {
  card.rotate('button');
}

// Better: Use optional chaining (modern browsers)
card?.rotate?.('button');
```

## 🛠️ Development

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Setup

1. Clone the repository:
```bash
git clone https://github.com/ColmKenna/ckWebComponents.git
cd ckWebComponents
```

2. Install dependencies:
```bash
npm install
```

3. Start development mode:
```bash
npm run dev
```

4. Serve the demo page:
```bash
npm run serve
```

### Available Scripts

- `npm run build` - Build the library for production
- `npm run dev` - Build in watch mode for development
- `npm run serve` - Serve the dist folder on localhost:8080
- `npm run clean` - Clean the dist folder

### Project Structure

```
webcomponent-library/
├── src/
│   ├── components/
│   │   └── hello-world/
│   │       └── hello.world.ts
│   └── index.ts
├── dist/
│   ├── index.html (demo page)
│   ├── hello-world/
│   │   ├── hello-world.js (UMD build)
│   │   ├── hello-world.esm.js (ES module build)
│   │   └── hello-world.min.js (minified UMD build)
│   └── index.d.ts (TypeScript definitions)
├── package.json
├── rollup.config.js
├── tsconfig.json
└── README.md
```

## 📖 Creating New Components

1. Create a new component file in `src/components/`:

```typescript
export class MyComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  private render() {
    this.shadowRoot!.innerHTML = `
      <style>
        /* Component styles */
      </style>
      <div>
        <!-- Component template -->
      </div>
    `;
  }
}

// Register the component
if (!customElements.get('my-component')) {
  customElements.define('my-component', MyComponent);
}
```

2. Export the component in `src/index.ts`:

```typescript
export { MyComponent } from './components/my-component/my-component.component';
import './components/my-component/my-component.component';
```

## 🧪 Development & Testing

This project includes comprehensive testing, linting, and formatting setup.

### Available Scripts

- `npm run build` - Build the project for production
- `npm run dev` - Start development mode with watch
- `npm run serve` - Serve the built files for testing
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Run ESLint with auto-fix
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

### Testing

Tests are written using Jest with jsdom environment for DOM testing. Test files are located in `__tests__` directories next to the components they test.

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode during development
npm run test:watch
```

### Code Quality

The project uses ESLint for code linting and Prettier for code formatting:

```bash
# Check for linting issues
npm run lint

# Auto-fix linting issues
npm run lint:fix

# Format code
npm run format

# Check if code is properly formatted
npm run format:check
```

### Adding New Components

1. Create a new directory under `src/components/`
2. Add your component TypeScript file
3. Create a corresponding test directory under `tests/` (e.g., `tests/my-component/`)
4. Add test files in the test directory
5. Export your component from `src/index.ts`
6. Run tests to ensure everything works

Example component structure:
```
src/components/my-component/
├── my-component.ts
tests/my-component/
└── my-component.test.ts
```

## 🚀 Publishing
 to GitHub Packages

### Automatic Publishing

The project is configured to automatically publish to GitHub Packages when you create a new release:

1. Update the version in `package.json`:
```bash
npm version patch  # or minor, major
```

2. Push the tag to GitHub:
```bash
git push origin --tags
```

3. The GitHub Action will automatically build and publish the package.

### Manual Publishing

You can also publish manually:

1. Build the project:
```bash
npm run build
```

2. Make sure you're authenticated with GitHub Packages:
```bash
npm login --scope=@colmkenna --registry=https://npm.pkg.github.com
```

3. Publish:
```bash
npm publish
```

## 📖 Using the Package

After installing, you can use the components in your HTML:

```html
<!DOCTYPE html>
<html>
<head>
    <script type="module">
      import '@colmkenna/ck-webcomponents';
    </script>
</head>
<body>
  <ck-flip-card></ck-flip-card>
</body>
</html>
```

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For questions and support, please open an issue on GitHub.
