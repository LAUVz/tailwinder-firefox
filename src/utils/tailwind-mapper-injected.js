/**
 * Tailwind Mapper - Injected Version
 * This version is injected into pages and works in the DevTools context
 * Standalone version without ES6 imports
 */

(function() {
  'use strict';

  window.TailwindMapperInjected = class TailwindMapperInjected {
    constructor(customConfig = null) {
      this.customConfig = customConfig;
      this.initializeMappers();
    }

    initializeMappers() {
      // Tailwind color palette
      this.tailwindColors = {
        'rgb(248, 250, 252)': 'slate-50',
        'rgb(241, 245, 249)': 'slate-100',
        'rgb(226, 232, 240)': 'slate-200',
        'rgb(203, 213, 225)': 'slate-300',
        'rgb(148, 163, 184)': 'slate-400',
        'rgb(100, 116, 139)': 'slate-500',
        'rgb(71, 85, 105)': 'slate-600',
        'rgb(51, 65, 85)': 'slate-700',
        'rgb(30, 41, 59)': 'slate-800',
        'rgb(15, 23, 42)': 'slate-900',
        'rgb(2, 6, 23)': 'slate-950',
        'rgb(249, 250, 251)': 'gray-50',
        'rgb(243, 244, 246)': 'gray-100',
        'rgb(229, 231, 235)': 'gray-200',
        'rgb(209, 213, 219)': 'gray-300',
        'rgb(156, 163, 175)': 'gray-400',
        'rgb(107, 114, 128)': 'gray-500',
        'rgb(75, 85, 99)': 'gray-600',
        'rgb(55, 65, 81)': 'gray-700',
        'rgb(31, 41, 55)': 'gray-800',
        'rgb(17, 24, 39)': 'gray-900',
        'rgb(3, 7, 18)': 'gray-950',
        'rgb(255, 255, 255)': 'white',
        'rgb(0, 0, 0)': 'black',
        'rgba(0, 0, 0, 0)': 'transparent',
        'transparent': 'transparent',
      };

      // Spacing scale
      this.spacingScale = {
        '0px': '0',
        '1px': 'px',
        '0.125rem': '0.5',
        '0.25rem': '1',
        '0.375rem': '1.5',
        '0.5rem': '2',
        '0.625rem': '2.5',
        '0.75rem': '3',
        '0.875rem': '3.5',
        '1rem': '4',
        '1.25rem': '5',
        '1.5rem': '6',
        '1.75rem': '7',
        '2rem': '8',
        '2.5rem': '10',
        '3rem': '12',
        '4rem': '16',
        '5rem': '20',
        '6rem': '24',
        '8rem': '32',
        '10rem': '40',
        '12rem': '48',
        '16rem': '64',
      };

      // Font sizes
      this.fontSizes = {
        '0.75rem': 'text-xs',
        '0.875rem': 'text-sm',
        '1rem': 'text-base',
        '1.125rem': 'text-lg',
        '1.25rem': 'text-xl',
        '1.5rem': 'text-2xl',
        '1.875rem': 'text-3xl',
        '2.25rem': 'text-4xl',
        '3rem': 'text-5xl',
        '3.75rem': 'text-6xl',
        '4.5rem': 'text-7xl',
        '6rem': 'text-8xl',
        '8rem': 'text-9xl',
      };

      // Font weights
      this.fontWeights = {
        '100': 'font-thin',
        '200': 'font-extralight',
        '300': 'font-light',
        '400': 'font-normal',
        '500': 'font-medium',
        '600': 'font-semibold',
        '700': 'font-bold',
        '800': 'font-extrabold',
        '900': 'font-black',
      };

      // Border radius
      this.borderRadius = {
        '0px': 'rounded-none',
        '0.125rem': 'rounded-sm',
        '0.25rem': 'rounded',
        '0.375rem': 'rounded-md',
        '0.5rem': 'rounded-lg',
        '0.75rem': 'rounded-xl',
        '1rem': 'rounded-2xl',
        '1.5rem': 'rounded-3xl',
        '9999px': 'rounded-full',
      };
    }

    convertSVGStyles(computedStyles, element) {
      // For SVG elements, only extract layout/positioning classes
      // SVG colors and shapes are handled via attributes (fill, stroke, d, etc.)
      const classes = [];
      const styles = computedStyles;

      // Position (relative, absolute, etc.)
      const position = this.mapPosition(styles.position);
      if (position) classes.push(position);

      // Positioning coordinates (top, right, bottom, left)
      const positioning = this.mapPositioning(styles);
      if (positioning.length) classes.push(...positioning);

      // Width/Height - important for SVG sizing in containers
      const sizing = this.mapSizing(styles);
      if (sizing.length) classes.push(...sizing);

      // Margins - SVG elements can have margins in layout
      const margins = this.mapMargins(styles);
      if (margins.length) classes.push(...margins);

      // Paddings - SVG elements might have padding in layout
      const paddings = this.mapPaddings(styles);
      if (paddings.length) classes.push(...paddings);

      return [...new Set(classes)].filter(c => c);
    }

    mapMargins(styles) {
      const classes = [];
      const margins = {
        marginTop: 'mt',
        marginRight: 'mr',
        marginBottom: 'mb',
        marginLeft: 'ml',
      };

      for (const [prop, prefix] of Object.entries(margins)) {
        const rawValue = styles[prop];
        if (!rawValue || rawValue === '0px') continue;

        const value = this.parseUnit(rawValue);
        const scale = this.spacingScale[value];

        if (scale) {
          classes.push(`${prefix}-${scale}`);
        } else if (value === 'auto') {
          classes.push(`${prefix}-auto`);
        } else {
          classes.push(`${prefix}-[${rawValue}]`);
        }
      }
      return classes;
    }

    mapPaddings(styles) {
      const classes = [];
      const paddings = {
        paddingTop: 'pt',
        paddingRight: 'pr',
        paddingBottom: 'pb',
        paddingLeft: 'pl',
      };

      for (const [prop, prefix] of Object.entries(paddings)) {
        const rawValue = styles[prop];
        if (!rawValue || rawValue === '0px') continue;

        const value = this.parseUnit(rawValue);
        const scale = this.spacingScale[value];

        if (scale) {
          classes.push(`${prefix}-${scale}`);
        } else {
          classes.push(`${prefix}-[${rawValue}]`);
        }
      }
      return classes;
    }

    convertStyles(computedStyles, element) {
      const classes = [];
      const styles = computedStyles;

      // Check if element is screen-reader only (visually hidden but accessible)
      if (this.isScreenReaderOnly(styles, element)) {
        return ['sr-only'];
      }

      // Display
      const display = this.mapDisplay(styles.display);
      if (display && display.length > 0) classes.push(...display);

      // Position
      const position = this.mapPosition(styles.position);
      if (position) classes.push(position);

      // Positioning coordinates (top, right, bottom, left)
      const positioning = this.mapPositioning(styles);
      if (positioning.length) classes.push(...positioning);

      // Flexbox/Grid
      if (styles.display === 'flex') {
        classes.push(...this.mapFlex(styles));
      } else if (styles.display === 'grid') {
        classes.push(...this.mapGrid(styles));
      }

      // Spacing
      classes.push(...this.mapSpacing(styles));

      // Sizing
      classes.push(...this.mapSizing(styles));

      // Typography
      classes.push(...this.mapTypography(styles));

      // Colors
      classes.push(...this.mapColors(styles));

      // Borders
      classes.push(...this.mapBorders(styles));

      // Border Radius
      const borderRadius = this.mapBorderRadius(styles);
      if (borderRadius) classes.push(borderRadius);

      // Box Shadow
      const shadow = this.mapBoxShadow(styles.boxShadow);
      if (shadow) classes.push(shadow);

      // Opacity
      const opacity = this.mapOpacity(styles.opacity);
      if (opacity) classes.push(opacity);

      // Overflow
      const overflow = this.mapOverflow(styles);
      if (overflow.length) classes.push(...overflow);

      // Z-index
      const zIndex = this.mapZIndex(styles.zIndex);
      if (zIndex) classes.push(zIndex);

      // Cursor
      const cursor = this.mapCursor(styles.cursor);
      if (cursor) classes.push(cursor);

      // Pointer Events
      const pointerEvents = this.mapPointerEvents(styles.pointerEvents);
      if (pointerEvents) classes.push(pointerEvents);

      // Transitions
      const transition = this.mapTransition(styles);
      if (transition) classes.push(transition);

      // Hover states
      if (styles.hover && Object.keys(styles.hover).length > 0) {
        const hoverClasses = this.mapHoverStyles(styles.hover);
        classes.push(...hoverClasses);
      }

      return [...new Set(classes)].filter(c => c); // Remove duplicates and empty
    }

    mapHoverStyles(hoverStyles) {
      const classes = [];

      // Background color on hover
      const bgColor = hoverStyles.backgroundColor || hoverStyles['background-color'] || hoverStyles.background;
      if (bgColor) {
        const closestColor = this.findClosestColor(bgColor);
        if (closestColor) {
          classes.push(`hover:bg-${closestColor}`);
        } else {
          const hexColor = this.rgbToHex(bgColor);
          if (hexColor) classes.push(`hover:bg-[${hexColor}]`);
        }
      }

      // Text color on hover
      if (hoverStyles.color) {
        const textColor = this.findClosestColor(hoverStyles.color);
        if (textColor) {
          classes.push(`hover:text-${textColor}`);
        } else {
          const hexColor = this.rgbToHex(hoverStyles.color);
          if (hexColor) classes.push(`hover:text-[${hexColor}]`);
        }
      }

      // Opacity on hover
      if (hoverStyles.opacity) {
        const opacity = this.mapOpacity(hoverStyles.opacity);
        if (opacity) {
          classes.push(`hover:${opacity}`);
        }
      }

      // Transform on hover (scale, etc.)
      if (hoverStyles.transform) {
        if (hoverStyles.transform.includes('scale')) {
          const match = hoverStyles.transform.match(/scale\(([\d.]+)\)/);
          if (match) {
            const scale = parseFloat(match[1]);
            if (scale === 1.05) classes.push('hover:scale-105');
            else if (scale === 1.1) classes.push('hover:scale-110');
            else if (scale === 0.95) classes.push('hover:scale-95');
          }
        }
      }

      return classes;
    }

    mapDisplay(display) {
      const displayMap = {
        'block': ['block'],
        'inline-block': ['inline-block'],
        'inline': ['inline'],
        'flex': ['flex'],
        'inline-flex': ['inline-flex'],
        'grid': ['grid'],
        'inline-grid': ['inline-grid'],
        'none': ['hidden'],
        'contents': ['contents'],
      };
      return displayMap[display] || [];
    }

    mapPosition(position) {
      const positionMap = {
        'static': 'static',
        'fixed': 'fixed',
        'absolute': 'absolute',
        'relative': 'relative',
        'sticky': 'sticky',
      };
      return positionMap[position] || null;
    }

    mapFlex(styles) {
      const classes = [];

      const directionMap = {
        'row': 'flex-row',
        'row-reverse': 'flex-row-reverse',
        'column': 'flex-col',
        'column-reverse': 'flex-col-reverse',
      };
      if (directionMap[styles.flexDirection]) {
        classes.push(directionMap[styles.flexDirection]);
      }

      const wrapMap = {
        'wrap': 'flex-wrap',
        'nowrap': 'flex-nowrap',
      };
      if (wrapMap[styles.flexWrap]) {
        classes.push(wrapMap[styles.flexWrap]);
      }

      const justifyMap = {
        'flex-start': 'justify-start',
        'flex-end': 'justify-end',
        'center': 'justify-center',
        'space-between': 'justify-between',
        'space-around': 'justify-around',
        'space-evenly': 'justify-evenly',
      };
      if (justifyMap[styles.justifyContent]) {
        classes.push(justifyMap[styles.justifyContent]);
      }

      const alignMap = {
        'flex-start': 'items-start',
        'flex-end': 'items-end',
        'center': 'items-center',
        'baseline': 'items-baseline',
        'stretch': 'items-stretch',
      };
      if (alignMap[styles.alignItems]) {
        classes.push(alignMap[styles.alignItems]);
      }

      const gap = this.parseUnit(styles.gap);
      const gapClass = this.spacingScale[gap];
      if (gapClass) classes.push(`gap-${gapClass}`);

      return classes;
    }

    mapGrid(styles) {
      const classes = [];

      if (styles.gridTemplateColumns && styles.gridTemplateColumns !== 'none') {
        const cols = styles.gridTemplateColumns.split(' ').length;
        if (cols <= 12) {
          classes.push(`grid-cols-${cols}`);
        }
      }

      const gap = this.parseUnit(styles.gap);
      const gapClass = this.spacingScale[gap];
      if (gapClass) classes.push(`gap-${gapClass}`);

      return classes;
    }

    mapSpacing(styles) {
      const classes = [];

      const margins = {
        marginTop: 'mt',
        marginRight: 'mr',
        marginBottom: 'mb',
        marginLeft: 'ml',
      };

      for (const [prop, prefix] of Object.entries(margins)) {
        const rawValue = styles[prop];
        if (!rawValue || rawValue === '0px') continue;

        const value = this.parseUnit(rawValue);
        const scale = this.spacingScale[value];

        if (scale) {
          classes.push(`${prefix}-${scale}`);
        } else if (value === 'auto') {
          classes.push(`${prefix}-auto`);
        } else if (rawValue !== '0px') {
          // Use arbitrary value for non-standard margins
          classes.push(`${prefix}-[${rawValue}]`);
        }
      }

      const paddings = {
        paddingTop: 'pt',
        paddingRight: 'pr',
        paddingBottom: 'pb',
        paddingLeft: 'pl',
      };

      for (const [prop, prefix] of Object.entries(paddings)) {
        const rawValue = styles[prop];
        if (!rawValue || rawValue === '0px') continue;

        const value = this.parseUnit(rawValue);
        const scale = this.spacingScale[value];

        if (scale) {
          classes.push(`${prefix}-${scale}`);
        } else if (rawValue !== '0px') {
          // Use arbitrary value for non-standard paddings
          classes.push(`${prefix}-[${rawValue}]`);
        }
      }

      return classes;
    }

    mapSizing(styles) {
      const classes = [];

      // Width
      const width = styles.width;
      if (width && width !== 'auto') {
        if (width.endsWith('%')) {
          const percent = parseFloat(width);
          if (percent === 100) classes.push('w-full');
          else if (percent === 50) classes.push('w-1/2');
          else if (Math.abs(percent - 33.33) < 0.1) classes.push('w-1/3');
          else if (Math.abs(percent - 66.67) < 0.1) classes.push('w-2/3');
          else if (percent === 25) classes.push('w-1/4');
          else if (percent === 75) classes.push('w-3/4');
          else {
            // Use arbitrary percentage value
            classes.push(`w-[${width}]`);
          }
        } else {
          const parsedWidth = this.parseUnit(width);
          const scale = this.spacingScale[parsedWidth];
          if (scale) {
            classes.push(`w-${scale}`);
          } else {
            // Use arbitrary value for non-standard sizes
            classes.push(`w-[${width}]`);
          }
        }
      }

      // Height
      const height = styles.height;
      if (height && height !== 'auto') {
        if (height.endsWith('%')) {
          const percent = parseFloat(height);
          if (percent === 100) classes.push('h-full');
          else if (percent === 50) classes.push('h-1/2');
          else {
            // Use arbitrary percentage value
            classes.push(`h-[${height}]`);
          }
        } else {
          const parsedHeight = this.parseUnit(height);
          const scale = this.spacingScale[parsedHeight];
          if (scale) {
            classes.push(`h-${scale}`);
          } else {
            // Use arbitrary value for non-standard sizes
            classes.push(`h-[${height}]`);
          }
        }
      }

      // Min-width
      const minWidth = styles.minWidth;
      if (minWidth && minWidth !== 'none' && minWidth !== 'auto' && minWidth !== '0px') {
        const parsedMin = this.parseUnit(minWidth);
        const scale = this.spacingScale[parsedMin];
        if (scale) {
          classes.push(`min-w-${scale}`);
        } else if (minWidth.endsWith('%') && parseFloat(minWidth) === 100) {
          classes.push('min-w-full');
        } else {
          classes.push(`min-w-[${minWidth}]`);
        }
      }

      // Max-width
      const maxWidth = styles.maxWidth;
      if (maxWidth && maxWidth !== 'none' && maxWidth !== 'auto') {
        const parsedMax = this.parseUnit(maxWidth);
        const scale = this.spacingScale[parsedMax];
        if (scale) {
          classes.push(`max-w-${scale}`);
        } else if (maxWidth.endsWith('%') && parseFloat(maxWidth) === 100) {
          classes.push('max-w-full');
        } else {
          classes.push(`max-w-[${maxWidth}]`);
        }
      }

      // Min-height
      const minHeight = styles.minHeight;
      if (minHeight && minHeight !== 'none' && minHeight !== 'auto' && minHeight !== '0px') {
        const parsedMin = this.parseUnit(minHeight);
        const scale = this.spacingScale[parsedMin];
        if (scale) {
          classes.push(`min-h-${scale}`);
        } else if (minHeight.endsWith('%') && parseFloat(minHeight) === 100) {
          classes.push('min-h-full');
        } else {
          classes.push(`min-h-[${minHeight}]`);
        }
      }

      // Max-height
      const maxHeight = styles.maxHeight;
      if (maxHeight && maxHeight !== 'none' && maxHeight !== 'auto') {
        const parsedMax = this.parseUnit(maxHeight);
        const scale = this.spacingScale[parsedMax];
        if (scale) {
          classes.push(`max-h-${scale}`);
        } else if (maxHeight.endsWith('%') && parseFloat(maxHeight) === 100) {
          classes.push('max-h-full');
        } else {
          classes.push(`max-h-[${maxHeight}]`);
        }
      }

      return classes;
    }

    mapTypography(styles) {
      const classes = [];

      const fontSize = this.parseUnit(styles.fontSize);
      if (this.fontSizes[fontSize]) {
        classes.push(this.fontSizes[fontSize]);
      }

      if (this.fontWeights[styles.fontWeight]) {
        classes.push(this.fontWeights[styles.fontWeight]);
      }

      const alignMap = {
        'left': 'text-left',
        'center': 'text-center',
        'right': 'text-right',
        'justify': 'text-justify',
      };
      if (alignMap[styles.textAlign]) {
        classes.push(alignMap[styles.textAlign]);
      }

      if (styles.textDecoration && styles.textDecoration.includes('underline')) {
        classes.push('underline');
      } else if (styles.textDecoration && styles.textDecoration.includes('line-through')) {
        classes.push('line-through');
      }

      const transformMap = {
        'uppercase': 'uppercase',
        'lowercase': 'lowercase',
        'capitalize': 'capitalize',
      };
      if (transformMap[styles.textTransform]) {
        classes.push(transformMap[styles.textTransform]);
      }

      return classes;
    }

    mapColors(styles) {
      const classes = [];

      if (styles.color) {
        const textColor = this.findClosestColor(styles.color);
        if (textColor) {
          classes.push(`text-${textColor}`);
        } else {
          // Use arbitrary value for custom colors
          const hexColor = this.rgbToHex(styles.color);
          if (hexColor) classes.push(`text-[${hexColor}]`);
        }
      }

      if (styles.backgroundColor && styles.backgroundColor !== 'rgba(0, 0, 0, 0)' && styles.backgroundColor !== 'transparent') {
        const bgColor = this.findClosestColor(styles.backgroundColor);
        if (bgColor) {
          classes.push(`bg-${bgColor}`);
        } else {
          // Use arbitrary value for custom colors
          const hexColor = this.rgbToHex(styles.backgroundColor);
          if (hexColor) {
            classes.push(`bg-[${hexColor}]`);
          }
        }
      }
      return classes;
    }

    mapBorders(styles) {
      const classes = [];

      const borderWidth = this.parseUnit(styles.borderWidth || styles.borderTopWidth);
      if (borderWidth === '1px') {
        classes.push('border');
      } else if (borderWidth === '2px') {
        classes.push('border-2');
      } else if (borderWidth === '4px') {
        classes.push('border-4');
      } else if (borderWidth === '8px') {
        classes.push('border-8');
      }

      if (styles.borderColor) {
        const borderColor = this.findClosestColor(styles.borderColor);
        if (borderColor) {
          classes.push(`border-${borderColor}`);
        } else {
          // Use arbitrary value for custom border colors
          const hexColor = this.rgbToHex(styles.borderColor);
          if (hexColor) classes.push(`border-[${hexColor}]`);
        }
      }

      return classes;
    }

    mapBorderRadius(styles) {
      const radius = this.parseUnit(styles.borderRadius);
      if (this.borderRadius[radius]) {
        return this.borderRadius[radius];
      } else if (radius && radius !== '0px') {
        // Use arbitrary value for custom border radius
        return `rounded-[${styles.borderRadius}]`;
      }
      return null;
    }

    mapBoxShadow(boxShadow) {
      if (!boxShadow || boxShadow === 'none') return null;

      if (boxShadow.includes('0px 1px 2px')) return 'shadow-sm';
      if (boxShadow.includes('0px 1px 3px')) return 'shadow';
      if (boxShadow.includes('0px 4px 6px')) return 'shadow-md';
      if (boxShadow.includes('0px 10px 15px')) return 'shadow-lg';
      if (boxShadow.includes('0px 20px 25px')) return 'shadow-xl';
      if (boxShadow.includes('0px 25px 50px')) return 'shadow-2xl';

      return 'shadow';
    }

    mapOpacity(opacity) {
      if (opacity === '1') return null;

      const opacityValue = Math.round(parseFloat(opacity) * 100);
      const opacityMap = {
        0: 'opacity-0',
        25: 'opacity-25',
        50: 'opacity-50',
        75: 'opacity-75',
        100: 'opacity-100',
      };

      return opacityMap[opacityValue] || null;
    }

    mapOverflow(styles) {
      const classes = [];

      const overflowMap = {
        'auto': 'overflow-auto',
        'hidden': 'overflow-hidden',
        'visible': 'overflow-visible',
        'scroll': 'overflow-scroll',
      };

      if (styles.overflow && overflowMap[styles.overflow]) {
        classes.push(overflowMap[styles.overflow]);
      }

      return classes;
    }

    mapZIndex(zIndex) {
      if (!zIndex || zIndex === 'auto') return null;

      const zIndexMap = {
        '0': 'z-0',
        '10': 'z-10',
        '20': 'z-20',
        '30': 'z-30',
        '40': 'z-40',
        '50': 'z-50',
      };

      return zIndexMap[zIndex] || null;
    }

    findClosestColor(cssColor) {
      const normalized = this.normalizeColor(cssColor);
      if (this.tailwindColors[normalized]) {
        return this.tailwindColors[normalized];
      }
      return null;
    }

    normalizeColor(color) {
      if (!color) return '';
      if (color.startsWith('rgb')) return color;
      if (color.startsWith('#')) return this.hexToRgb(color);
      return color;
    }

    hexToRgb(hex) {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result
        ? `rgb(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)})`
        : null;
    }

    rgbToHex(rgb) {
      if (!rgb) return null;

      // Handle hex colors (already in hex format)
      if (rgb.startsWith('#')) return rgb;

      // Parse rgb() or rgba()
      const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!match) return null;

      const r = parseInt(match[1]);
      const g = parseInt(match[2]);
      const b = parseInt(match[3]);

      // Convert to hex
      const toHex = (n) => {
        const hex = n.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
      };

      return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    parseUnit(value) {
      if (!value) return '0px';
      if (value === 'auto') return 'auto';

      if (value.endsWith('px')) {
        const px = parseFloat(value);
        if (px === 0) return '0px';

        const rem = px / 16;
        const remValue = `${rem}rem`;

        if (this.spacingScale[remValue]) {
          return remValue;
        }

        return value;
      }

      return value;
    }

    mapPositioning(styles) {
      const classes = [];
      const positions = {
        top: 'top',
        right: 'right',
        bottom: 'bottom',
        left: 'left',
      };

      // If element is positioned, check if coordinates look like CSS values
      // Skip if they're large computed viewport values (likely not from CSS)
      const isAbsoluteOrFixed = styles.position === 'absolute' || styles.position === 'fixed';

      for (const [prop, prefix] of Object.entries(positions)) {
        const rawValue = styles[prop];
        if (!rawValue || rawValue === 'auto') continue;

        // Skip large computed values for absolutely positioned elements
        // These are likely browser-computed viewport positions, not CSS values
        if (isAbsoluteOrFixed && rawValue.endsWith('px')) {
          const px = parseFloat(rawValue);
          // If value is > 100px OR negative with decimals, it's probably computed, skip it
          if (Math.abs(px) > 100 || (px < 0 && px !== Math.floor(px))) continue;
        }

        const value = this.parseUnit(rawValue);
        const scale = this.spacingScale[value];

        if (scale) {
          classes.push(`${prefix}-${scale}`);
        } else if (rawValue !== 'auto' && rawValue !== '0px') {
          classes.push(`${prefix}-[${rawValue}]`);
        }
      }

      return classes;
    }

    mapCursor(cursor) {
      const cursorMap = {
        'auto': null,
        'default': 'cursor-default',
        'pointer': 'cursor-pointer',
        'wait': 'cursor-wait',
        'text': 'cursor-text',
        'move': 'cursor-move',
        'help': 'cursor-help',
        'not-allowed': 'cursor-not-allowed',
        'none': 'cursor-none',
        'grab': 'cursor-grab',
        'grabbing': 'cursor-grabbing',
      };
      return cursorMap[cursor] || null;
    }

    mapPointerEvents(pointerEvents) {
      if (pointerEvents === 'none') return 'pointer-events-none';
      if (pointerEvents === 'auto') return 'pointer-events-auto';
      return null;
    }

    mapTransition(styles) {
      if (!styles.transition || styles.transition === 'none' || styles.transition === 'all 0s ease 0s') return null;

      // Check for common transition patterns
      if (styles.transition.includes('all')) return 'transition-all';
      if (styles.transition.includes('color')) return 'transition-colors';
      if (styles.transition.includes('opacity')) return 'transition-opacity';
      if (styles.transition.includes('transform')) return 'transition-transform';

      return 'transition';
    }

    isScreenReaderOnly(styles, element) {
      // Check for common screen-reader-only patterns
      // Typical pattern: position absolute, width/height 1px, overflow hidden, clip
      const hasAbsolutePosition = styles.position === 'absolute';
      const hasSmallDimensions =
        (styles.width === '1px' || styles.width === '0.0625rem') &&
        (styles.height === '1px' || styles.height === '0.0625rem');
      const hasOverflowHidden = styles.overflow === 'hidden' || styles.overflowX === 'hidden';

      // Check for class names that indicate sr-only
      const className = element && element.className ? element.className.toString() : '';
      const hasSRClass = className.includes('sr-only') ||
                         className.includes('visually-hidden') ||
                         className.includes('screen-reader');

      return (hasAbsolutePosition && hasSmallDimensions && hasOverflowHidden) || hasSRClass;
    }
  };
})();
