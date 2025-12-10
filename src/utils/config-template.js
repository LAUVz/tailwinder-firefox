/**
 * Custom Tailwind Configuration Template
 * Users can modify this to match their project's tailwind.config.js
 *
 * To use:
 * 1. Copy your project's tailwind.config.js theme section
 * 2. Paste it into the customTheme object below
 * 3. The extension will use these values for more accurate class detection
 */

export const customTheme = {
  // Example: Add your custom colors
  colors: {
    // 'primary': '#your-color',
    // 'secondary': '#your-color',
    // 'brand': {
    //   50: '#...',
    //   100: '#...',
    //   // ... etc
    // }
  },

  // Example: Custom spacing scale
  spacing: {
    // '128': '32rem',
    // '144': '36rem',
  },

  // Example: Custom font sizes
  fontSize: {
    // '2xs': '0.625rem',
    // '3xs': '0.5rem',
  },

  // Example: Custom breakpoints
  screens: {
    // 'xs': '475px',
    // '3xl': '1920px',
  },

  // Example: Custom border radius
  borderRadius: {
    // '4xl': '2rem',
    // '5xl': '2.5rem',
  },

  // Example: Custom shadows
  boxShadow: {
    // 'custom': '0 10px 40px rgba(0, 0, 0, 0.15)',
  },
};

/**
 * Future: This will be integrated with the extension
 * allowing users to:
 * 1. Import from a URL
 * 2. Paste config directly
 * 3. Detect from page's tailwind.config.js
 */

export default customTheme;
