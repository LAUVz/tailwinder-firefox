# Tailwinder - Tailwind CSS Inspector for Firefox

Firefox browser extension that converts any web page element into Tailwind CSS classes. Inspect, analyze, and extract Tailwind components from any website with ease.

## Features

- **Live Element Inspection** - Hover over any element to see its Tailwind CSS classes in real-time
- **Pin Mode** - Click or press Space to pin an element for detailed inspection
- **Copy to Clipboard** - One-click copy of all Tailwind classes
- **Component Export** - Export elements as ready-to-use JSX/HTML components
- **Tailwind v3 & v4 Support** - Full support for the latest Tailwind CSS versions
- **Smart Detection** - Automatically detects Tailwind configuration on the page
- **Comprehensive Mapping** - Converts colors, spacing, typography, flexbox, grid, borders, shadows, and more
- **Keyboard Shortcuts** - Efficient workflow with keyboard controls
- **Visual Overlay** - Clear visual indication of the inspected element
- **Auto-Activate Option** - Optionally start inspector automatically on page load

## Installation

### From Source (Development)

1. Clone this repository:
   ```bash
   git clone https://github.com/LAUVz/tailwinder-firefox.git
   cd tailwinder-firefox
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the extension:
   ```bash
   npm run build
   ```

4. Load in Firefox:
   - Open Firefox and navigate to `about:debugging#/runtime/this-firefox`
   - Click "Load Temporary Add-on"
   - Select the `manifest.json` file from the `dist/` directory

### For Development with Auto-Reload

```bash
npm run dev
```

This will start Firefox with the extension loaded and automatically reload it when you make changes.

## Usage

### Basic Workflow

1. **Activate Inspector**
   - Click the Tailwinder icon in your browser toolbar
   - Or click "Start Inspector" in the popup

2. **Inspect Elements**
   - Hover over any element on the page
   - The element will be highlighted with a blue overlay
   - A tooltip will show the element info and Tailwind classes

3. **Pin an Element**
   - Click on an element or press `Space` to pin it
   - Pinned elements show additional options:
     - Copy Classes button
     - Export Component button

4. **Copy Classes**
   - Click "Copy Classes" in the pinned tooltip
   - Or press `Ctrl+C` (or `Cmd+C` on Mac) while an element is pinned
   - Classes are copied to your clipboard

5. **Export Component**
   - Click "Export Component" to copy the element as JSX/HTML
   - Includes all Tailwind classes and inner content

6. **Exit Inspector**
   - Press `Escape` to exit inspector mode
   - Or click the Tailwinder icon again

### Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Toggle Inspector | Click toolbar icon |
| Pin Element | `Click` or `Space` |
| Unpin Element | `Click` again or `Escape` |
| Copy Classes | `Ctrl+C` / `Cmd+C` (when pinned) |
| Exit Inspector | `Escape` |

### Settings

Access settings from the popup:

- **Auto-activate on page load** - Automatically start inspector when you visit a new page
- **Show notifications** - Display toast notifications for actions

## Supported CSS Properties

Tailwinder maps a comprehensive range of CSS properties to Tailwind classes:

### Layout
- Display (`flex`, `grid`, `block`, `inline`, etc.)
- Position (`relative`, `absolute`, `fixed`, etc.)
- Overflow (`overflow-hidden`, `overflow-auto`, etc.)
- Z-index

### Flexbox & Grid
- Flex direction, wrap, justify, align
- Grid columns and gap
- Gap spacing

### Spacing
- Margin (all sides)
- Padding (all sides)
- Supports Tailwind spacing scale and arbitrary values

### Sizing
- Width and height
- Max width
- Percentage-based sizing
- Fixed sizing

### Typography
- Font size
- Font weight
- Font family
- Text align
- Text decoration
- Text transform
- Line height
- Letter spacing

### Colors
- Text color
- Background color
- Border color
- Matches Tailwind's default color palette

### Borders
- Border width
- Border style
- Border radius

### Effects
- Box shadow
- Opacity
- Transform (translate, scale, rotate)

## Development

### Build Commands

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Build and watch for changes
npm run watch

# Run in Firefox with auto-reload
npm run dev

# Package for distribution
npm run package

# Lint the extension
npm run lint
```

### Adding New Tailwind Mappings

To add support for additional CSS properties:

1. Open `src/utils/tailwind-mapper.js`
2. Add your mapping function (e.g., `mapNewProperty()`)
3. Call it from the main `convertStyles()` method
4. Update the relevant lookup tables

Example:
```javascript
mapNewProperty(styles) {
  const propertyMap = {
    'value1': 'tailwind-class-1',
    'value2': 'tailwind-class-2',
  };
  return propertyMap[styles.newProperty] || null;
}
```

## Browser Compatibility

- **Firefox**: Version 109 or higher (Manifest V3)
- Uses standard WebExtension APIs
- Fully compatible with Firefox's extension architecture

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Test thoroughly
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## Roadmap

- [ ] Support for responsive variants (sm:, md:, lg:, etc.)
- [ ] Detection of hover and focus states
- [ ] Custom Tailwind config import
- [ ] Export to different frameworks (React, Vue, Svelte)
- [ ] History of inspected elements
- [ ] Side-by-side comparison mode
- [ ] Dark/light theme toggle
- [ ] Localization support

## Works on ANY Website!

**Tailwinder works on ALL websites**, not just those using Tailwind CSS. Here's what happens:

### On Tailwind Sites
- Detects Tailwind version (v3/v4)
- Maps computed styles to exact Tailwind classes
- Shows which Tailwind classes create the design

### On Non-Tailwind Sites
- Still analyzes all elements!
- Converts computed CSS styles to equivalent Tailwind classes
- Shows you what Tailwind classes would recreate that design
- Perfect for learning how to rebuild any design with Tailwind

**Example Use Cases:**
- **Learn**: Hover over any website to learn Tailwind equivalents
- **Redesign**: See how to recreate a design using Tailwind
- **Reverse Engineer**: Convert any site's styles to Tailwind
- **Study**: Understand how CSS properties map to Tailwind

Try it on:
- ✅ https://tailwindcss.com (has Tailwind)
- ✅ https://github.com (no Tailwind - still works!)
- ✅ https://google.com (no Tailwind - still works!)
- ✅ **ANY website on the internet**

## Known Limitations

- Pseudo-states (`:hover`, `:focus`) are not yet detected
- Responsive breakpoints require manual checking
- Some complex CSS properties may use arbitrary values
- Custom Tailwind plugins may not be recognized
- Cannot inject on Firefox internal pages (`about:*`, `moz-extension:*`)

## License

MIT License - see LICENSE file for details

## Credits

Built with:
- [esbuild](https://esbuild.github.io/) - Fast bundler
- [web-ext](https://github.com/mozilla/web-ext) - Firefox extension tooling

## Support

- **Issues**: [GitHub Issues](https://github.com/LAUVz/tailwinder-firefox/issues)
- **Discussions**: [GitHub Discussions](https://github.com/LAUVz/tailwinder-firefox/discussions)

---

Made with ❤️ for the Tailwind CSS community
