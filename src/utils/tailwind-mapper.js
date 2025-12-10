/**
 * Tailwind CSS Mapper
 * Converts computed CSS styles to Tailwind CSS classes
 * Supports Tailwind v3 and v4 classes
 */

export class TailwindMapper {
  constructor(customConfig = null) {
    this.customConfig = customConfig;
    this.initializeMappers();
  }

  initializeMappers() {
    // Color palette for matching
    this.tailwindColors = {
      // Tailwind v3/v4 color palette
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
      // Gray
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
      // Zinc
      'rgb(250, 250, 250)': 'zinc-50',
      'rgb(244, 244, 245)': 'zinc-100',
      'rgb(228, 228, 231)': 'zinc-200',
      'rgb(212, 212, 216)': 'zinc-300',
      'rgb(161, 161, 170)': 'zinc-400',
      'rgb(113, 113, 122)': 'zinc-500',
      'rgb(82, 82, 91)': 'zinc-600',
      'rgb(63, 63, 70)': 'zinc-700',
      'rgb(39, 39, 42)': 'zinc-800',
      'rgb(24, 24, 27)': 'zinc-900',
      'rgb(9, 9, 11)': 'zinc-950',
      // Red
      'rgb(254, 242, 242)': 'red-50',
      'rgb(254, 226, 226)': 'red-100',
      'rgb(254, 202, 202)': 'red-200',
      'rgb(252, 165, 165)': 'red-300',
      'rgb(248, 113, 113)': 'red-400',
      'rgb(239, 68, 68)': 'red-500',
      'rgb(220, 38, 38)': 'red-600',
      'rgb(185, 28, 28)': 'red-700',
      'rgb(153, 27, 27)': 'red-800',
      'rgb(127, 29, 29)': 'red-900',
      'rgb(69, 10, 10)': 'red-950',
      // Blue
      'rgb(239, 246, 255)': 'blue-50',
      'rgb(219, 234, 254)': 'blue-100',
      'rgb(191, 219, 254)': 'blue-200',
      'rgb(147, 197, 253)': 'blue-300',
      'rgb(96, 165, 250)': 'blue-400',
      'rgb(59, 130, 246)': 'blue-500',
      'rgb(37, 99, 235)': 'blue-600',
      'rgb(29, 78, 216)': 'blue-700',
      'rgb(30, 64, 175)': 'blue-800',
      'rgb(30, 58, 138)': 'blue-900',
      'rgb(23, 37, 84)': 'blue-950',
      // Green
      'rgb(240, 253, 244)': 'green-50',
      'rgb(220, 252, 231)': 'green-100',
      'rgb(187, 247, 208)': 'green-200',
      'rgb(134, 239, 172)': 'green-300',
      'rgb(74, 222, 128)': 'green-400',
      'rgb(34, 197, 94)': 'green-500',
      'rgb(22, 163, 74)': 'green-600',
      'rgb(21, 128, 61)': 'green-700',
      'rgb(22, 101, 52)': 'green-800',
      'rgb(20, 83, 45)': 'green-900',
      'rgb(5, 46, 22)': 'green-950',
      // White/Black
      'rgb(255, 255, 255)': 'white',
      'rgb(0, 0, 0)': 'black',
      'rgba(0, 0, 0, 0)': 'transparent',
      'transparent': 'transparent',
    };

    // Spacing scale (0.25rem = 1 unit)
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
      '2.25rem': '9',
      '2.5rem': '10',
      '2.75rem': '11',
      '3rem': '12',
      '3.5rem': '14',
      '4rem': '16',
      '5rem': '20',
      '6rem': '24',
      '7rem': '28',
      '8rem': '32',
      '9rem': '36',
      '10rem': '40',
      '11rem': '44',
      '12rem': '48',
      '13rem': '52',
      '14rem': '56',
      '15rem': '60',
      '16rem': '64',
      '18rem': '72',
      '20rem': '80',
      '24rem': '96',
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

  /**
   * Convert computed styles to Tailwind classes
   */
  convertStyles(computedStyles, element) {
    const classes = [];
    const styles = computedStyles;

    // Display
    const display = this.mapDisplay(styles.display);
    if (display) classes.push(...display);

    // Position
    const position = this.mapPosition(styles.position);
    if (position) classes.push(position);

    // Flexbox/Grid
    if (styles.display === 'flex') {
      classes.push(...this.mapFlex(styles));
    } else if (styles.display === 'grid') {
      classes.push(...this.mapGrid(styles));
    }

    // Spacing (margin, padding)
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

    // Transform
    const transform = this.mapTransform(styles.transform);
    if (transform) classes.push(...transform);

    // Overflow
    const overflow = this.mapOverflow(styles);
    if (overflow.length) classes.push(...overflow);

    // Z-index
    const zIndex = this.mapZIndex(styles.zIndex);
    if (zIndex) classes.push(zIndex);

    return [...new Set(classes)]; // Remove duplicates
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
      'table': ['table'],
      'table-cell': ['table-cell'],
      'table-row': ['table-row'],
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

    // Flex direction
    const directionMap = {
      'row': 'flex-row',
      'row-reverse': 'flex-row-reverse',
      'column': 'flex-col',
      'column-reverse': 'flex-col-reverse',
    };
    if (styles.flexDirection && directionMap[styles.flexDirection]) {
      classes.push(directionMap[styles.flexDirection]);
    }

    // Flex wrap
    const wrapMap = {
      'wrap': 'flex-wrap',
      'wrap-reverse': 'flex-wrap-reverse',
      'nowrap': 'flex-nowrap',
    };
    if (styles.flexWrap && wrapMap[styles.flexWrap]) {
      classes.push(wrapMap[styles.flexWrap]);
    }

    // Justify content
    const justifyMap = {
      'flex-start': 'justify-start',
      'flex-end': 'justify-end',
      'center': 'justify-center',
      'space-between': 'justify-between',
      'space-around': 'justify-around',
      'space-evenly': 'justify-evenly',
    };
    if (styles.justifyContent && justifyMap[styles.justifyContent]) {
      classes.push(justifyMap[styles.justifyContent]);
    }

    // Align items
    const alignMap = {
      'flex-start': 'items-start',
      'flex-end': 'items-end',
      'center': 'items-center',
      'baseline': 'items-baseline',
      'stretch': 'items-stretch',
    };
    if (styles.alignItems && alignMap[styles.alignItems]) {
      classes.push(alignMap[styles.alignItems]);
    }

    // Gap
    const gap = this.parseUnit(styles.gap);
    const gapClass = this.spacingScale[gap];
    if (gapClass) classes.push(`gap-${gapClass}`);

    return classes;
  }

  mapGrid(styles) {
    const classes = [];

    // Grid template columns
    if (styles.gridTemplateColumns) {
      const cols = styles.gridTemplateColumns.split(' ').length;
      if (cols <= 12) {
        classes.push(`grid-cols-${cols}`);
      }
    }

    // Gap
    const gap = this.parseUnit(styles.gap);
    const gapClass = this.spacingScale[gap];
    if (gapClass) classes.push(`gap-${gapClass}`);

    return classes;
  }

  mapSpacing(styles) {
    const classes = [];

    // Margin
    const margins = {
      marginTop: 'mt',
      marginRight: 'mr',
      marginBottom: 'mb',
      marginLeft: 'ml',
    };

    for (const [prop, prefix] of Object.entries(margins)) {
      const value = this.parseUnit(styles[prop]);
      const scale = this.spacingScale[value];
      if (scale) {
        classes.push(`${prefix}-${scale}`);
      } else if (value === 'auto') {
        classes.push(`${prefix}-auto`);
      } else if (value !== '0px') {
        // Arbitrary value
        classes.push(`${prefix}-[${value}]`);
      }
    }

    // Padding
    const paddings = {
      paddingTop: 'pt',
      paddingRight: 'pr',
      paddingBottom: 'pb',
      paddingLeft: 'pl',
    };

    for (const [prop, prefix] of Object.entries(paddings)) {
      const value = this.parseUnit(styles[prop]);
      const scale = this.spacingScale[value];
      if (scale) {
        classes.push(`${prefix}-${scale}`);
      } else if (value !== '0px') {
        // Arbitrary value
        classes.push(`${prefix}-[${value}]`);
      }
    }

    return classes;
  }

  mapSizing(styles) {
    const classes = [];

    // Width
    const width = styles.width;
    if (width === 'auto') {
      classes.push('w-auto');
    } else if (width.endsWith('%')) {
      const percent = parseFloat(width);
      if (percent === 100) classes.push('w-full');
      else if (percent === 50) classes.push('w-1/2');
      else if (percent === 33.333333 || percent === 33.33) classes.push('w-1/3');
      else if (percent === 66.666667 || percent === 66.67) classes.push('w-2/3');
      else if (percent === 25) classes.push('w-1/4');
      else if (percent === 75) classes.push('w-3/4');
      else classes.push(`w-[${width}]`);
    } else {
      const parsedWidth = this.parseUnit(width);
      const scale = this.spacingScale[parsedWidth];
      if (scale) classes.push(`w-${scale}`);
      else if (parsedWidth !== 'auto') classes.push(`w-[${parsedWidth}]`);
    }

    // Height
    const height = styles.height;
    if (height === 'auto') {
      classes.push('h-auto');
    } else if (height.endsWith('%')) {
      const percent = parseFloat(height);
      if (percent === 100) classes.push('h-full');
      else if (percent === 50) classes.push('h-1/2');
      else classes.push(`h-[${height}]`);
    } else {
      const parsedHeight = this.parseUnit(height);
      const scale = this.spacingScale[parsedHeight];
      if (scale) classes.push(`h-${scale}`);
      else if (parsedHeight !== 'auto') classes.push(`h-[${parsedHeight}]`);
    }

    // Max width
    if (styles.maxWidth && styles.maxWidth !== 'none') {
      const maxW = this.parseUnit(styles.maxWidth);
      const maxWidthMap = {
        '20rem': 'max-w-xs',
        '24rem': 'max-w-sm',
        '28rem': 'max-w-md',
        '32rem': 'max-w-lg',
        '36rem': 'max-w-xl',
        '42rem': 'max-w-2xl',
        '48rem': 'max-w-3xl',
        '56rem': 'max-w-4xl',
        '64rem': 'max-w-5xl',
        '72rem': 'max-w-6xl',
        '80rem': 'max-w-7xl',
      };
      if (maxWidthMap[maxW]) {
        classes.push(maxWidthMap[maxW]);
      } else {
        classes.push(`max-w-[${maxW}]`);
      }
    }

    return classes;
  }

  mapTypography(styles) {
    const classes = [];

    // Font size
    const fontSize = this.parseUnit(styles.fontSize);
    if (this.fontSizes[fontSize]) {
      classes.push(this.fontSizes[fontSize]);
    } else if (fontSize !== '1rem') {
      classes.push(`text-[${fontSize}]`);
    }

    // Font weight
    if (this.fontWeights[styles.fontWeight]) {
      classes.push(this.fontWeights[styles.fontWeight]);
    }

    // Font family
    if (styles.fontFamily) {
      if (styles.fontFamily.includes('monospace')) {
        classes.push('font-mono');
      } else if (styles.fontFamily.includes('serif')) {
        classes.push('font-serif');
      } else if (styles.fontFamily.includes('sans-serif')) {
        classes.push('font-sans');
      }
    }

    // Text align
    const alignMap = {
      'left': 'text-left',
      'center': 'text-center',
      'right': 'text-right',
      'justify': 'text-justify',
    };
    if (alignMap[styles.textAlign]) {
      classes.push(alignMap[styles.textAlign]);
    }

    // Text decoration
    if (styles.textDecoration && styles.textDecoration !== 'none') {
      if (styles.textDecoration.includes('underline')) {
        classes.push('underline');
      } else if (styles.textDecoration.includes('line-through')) {
        classes.push('line-through');
      }
    }

    // Text transform
    const transformMap = {
      'uppercase': 'uppercase',
      'lowercase': 'lowercase',
      'capitalize': 'capitalize',
    };
    if (transformMap[styles.textTransform]) {
      classes.push(transformMap[styles.textTransform]);
    }

    // Line height
    const lineHeight = styles.lineHeight;
    if (lineHeight && lineHeight !== 'normal') {
      const lineHeightMap = {
        '1': 'leading-none',
        '1.25': 'leading-tight',
        '1.375': 'leading-snug',
        '1.5': 'leading-normal',
        '1.625': 'leading-relaxed',
        '2': 'leading-loose',
      };
      const lh = parseFloat(lineHeight);
      if (lineHeightMap[lh.toString()]) {
        classes.push(lineHeightMap[lh.toString()]);
      }
    }

    // Letter spacing
    const letterSpacing = styles.letterSpacing;
    if (letterSpacing && letterSpacing !== 'normal') {
      const trackingMap = {
        '-0.05em': 'tracking-tighter',
        '-0.025em': 'tracking-tight',
        '0em': 'tracking-normal',
        '0.025em': 'tracking-wide',
        '0.05em': 'tracking-wider',
        '0.1em': 'tracking-widest',
      };
      if (trackingMap[letterSpacing]) {
        classes.push(trackingMap[letterSpacing]);
      }
    }

    return classes;
  }

  mapColors(styles) {
    const classes = [];

    // Text color
    if (styles.color) {
      const textColor = this.findClosestColor(styles.color);
      if (textColor) {
        classes.push(`text-${textColor}`);
      }
    }

    // Background color
    if (styles.backgroundColor && styles.backgroundColor !== 'rgba(0, 0, 0, 0)') {
      const bgColor = this.findClosestColor(styles.backgroundColor);
      if (bgColor) {
        classes.push(`bg-${bgColor}`);
      }
    }

    return classes;
  }

  mapBorders(styles) {
    const classes = [];

    // Border width
    const borderWidth = this.parseUnit(styles.borderWidth || styles.borderTopWidth);
    if (borderWidth === '1px') {
      classes.push('border');
    } else if (borderWidth === '2px') {
      classes.push('border-2');
    } else if (borderWidth === '4px') {
      classes.push('border-4');
    } else if (borderWidth === '8px') {
      classes.push('border-8');
    } else if (borderWidth === '0px') {
      classes.push('border-0');
    } else if (borderWidth && borderWidth !== '0px') {
      classes.push(`border-[${borderWidth}]`);
    }

    // Border color
    if (styles.borderColor) {
      const borderColor = this.findClosestColor(styles.borderColor);
      if (borderColor) {
        classes.push(`border-${borderColor}`);
      }
    }

    // Border style
    const styleMap = {
      'solid': 'border-solid',
      'dashed': 'border-dashed',
      'dotted': 'border-dotted',
      'double': 'border-double',
      'none': 'border-none',
    };
    if (styles.borderStyle && styleMap[styles.borderStyle]) {
      classes.push(styleMap[styles.borderStyle]);
    }

    return classes;
  }

  mapBorderRadius(styles) {
    const radius = this.parseUnit(styles.borderRadius);
    return this.borderRadius[radius] || null;
  }

  mapBoxShadow(boxShadow) {
    if (!boxShadow || boxShadow === 'none') return null;

    const shadowMap = {
      'rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.06) 0px 1px 2px 0px': 'shadow',
      'rgba(0, 0, 0, 0.1) 0px 1px 2px 0px': 'shadow-sm',
      'rgba(0, 0, 0, 0.1) 0px 4px 6px -1px, rgba(0, 0, 0, 0.06) 0px 2px 4px -1px': 'shadow-md',
      'rgba(0, 0, 0, 0.1) 0px 10px 15px -3px, rgba(0, 0, 0, 0.05) 0px 4px 6px -2px': 'shadow-lg',
      'rgba(0, 0, 0, 0.1) 0px 20px 25px -5px, rgba(0, 0, 0, 0.04) 0px 10px 10px -5px': 'shadow-xl',
      'rgba(0, 0, 0, 0.25) 0px 25px 50px -12px': 'shadow-2xl',
    };

    // Try exact match first
    for (const [shadow, className] of Object.entries(shadowMap)) {
      if (boxShadow.includes(shadow)) {
        return className;
      }
    }

    // Check for common patterns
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
      5: 'opacity-5',
      10: 'opacity-10',
      20: 'opacity-20',
      25: 'opacity-25',
      30: 'opacity-30',
      40: 'opacity-40',
      50: 'opacity-50',
      60: 'opacity-60',
      70: 'opacity-70',
      75: 'opacity-75',
      80: 'opacity-80',
      90: 'opacity-90',
      95: 'opacity-95',
      100: 'opacity-100',
    };

    return opacityMap[opacityValue] || `opacity-[${opacity}]`;
  }

  mapTransform(transform) {
    if (!transform || transform === 'none') return [];

    const classes = [];

    // Parse translate
    if (transform.includes('translate')) {
      const translateMatch = transform.match(/translate\(([^,]+),\s*([^)]+)\)/);
      if (translateMatch) {
        const x = this.parseUnit(translateMatch[1]);
        const y = this.parseUnit(translateMatch[2]);
        if (x !== '0px') classes.push(`translate-x-[${x}]`);
        if (y !== '0px') classes.push(`translate-y-[${y}]`);
      }
    }

    // Parse scale
    if (transform.includes('scale')) {
      const scaleMatch = transform.match(/scale\(([^)]+)\)/);
      if (scaleMatch) {
        const scale = parseFloat(scaleMatch[1]) * 100;
        classes.push(`scale-[${scale}%]`);
      }
    }

    // Parse rotate
    if (transform.includes('rotate')) {
      const rotateMatch = transform.match(/rotate\(([^)]+)\)/);
      if (rotateMatch) {
        classes.push(`rotate-[${rotateMatch[1]}]`);
      }
    }

    return classes;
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
    } else {
      if (styles.overflowX && overflowMap[styles.overflowX]) {
        const className = overflowMap[styles.overflowX].replace('overflow', 'overflow-x');
        classes.push(className);
      }
      if (styles.overflowY && overflowMap[styles.overflowY]) {
        const className = overflowMap[styles.overflowY].replace('overflow', 'overflow-y');
        classes.push(className);
      }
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

    return zIndexMap[zIndex] || `z-[${zIndex}]`;
  }

  /**
   * Helper: Find closest Tailwind color
   */
  findClosestColor(cssColor) {
    // Normalize the color
    const normalized = this.normalizeColor(cssColor);

    // Check exact match
    if (this.tailwindColors[normalized]) {
      return this.tailwindColors[normalized];
    }

    // For rgba with transparency, return arbitrary value
    if (normalized.startsWith('rgba') && !normalized.endsWith(', 1)')) {
      return null; // Skip transparent colors for now
    }

    return null;
  }

  /**
   * Helper: Normalize color format
   */
  normalizeColor(color) {
    if (!color) return '';

    // Already in rgb/rgba format
    if (color.startsWith('rgb')) {
      return color;
    }

    // Convert hex to rgb
    if (color.startsWith('#')) {
      return this.hexToRgb(color);
    }

    return color;
  }

  /**
   * Helper: Convert hex to RGB
   */
  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? `rgb(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)})`
      : null;
  }

  /**
   * Helper: Parse CSS unit values
   */
  parseUnit(value) {
    if (!value) return '0px';
    if (value === 'auto') return 'auto';

    // Convert px to rem if applicable
    if (value.endsWith('px')) {
      const px = parseFloat(value);
      if (px === 0) return '0px';

      // Try to convert to rem (assuming 16px = 1rem)
      const rem = px / 16;
      const remValue = `${rem}rem`;

      // Return rem if it's in our spacing scale
      if (this.spacingScale[remValue]) {
        return remValue;
      }

      return value; // Return original px value
    }

    return value;
  }

  /**
   * Get all possible Tailwind classes for an element (including variants)
   */
  getDetailedClasses(element) {
    const computedStyle = window.getComputedStyle(element);
    const baseClasses = this.convertStyles(computedStyle, element);

    // Also check for pseudo-states if needed
    // This would require additional logic to detect :hover, :focus, etc.

    return {
      base: baseClasses,
      hover: [], // TODO: Implement hover state detection
      focus: [], // TODO: Implement focus state detection
      responsive: {}, // TODO: Implement responsive detection
    };
  }
}

export default TailwindMapper;
