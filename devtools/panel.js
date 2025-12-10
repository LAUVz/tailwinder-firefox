/**
 * Tailwinder DevTools Panel
 * Uses Firefox's native element inspector ($0)
 */

let currentElement = null;
let convertedData = null;
let inspectedWindow = browser.devtools.inspectedWindow;
let mapperInjected = false;

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('refresh-btn').addEventListener('click', analyzeCurrentElement);
  document.getElementById('export-btn').addEventListener('click', copyCode);
  document.getElementById('export-format').addEventListener('change', updateExportFormat);

  // Add listeners for inline buttons
  document.getElementById('copy-inline-btn').addEventListener('click', copyCode);
  document.getElementById('download-inline-btn').addEventListener('click', downloadCode);

  // Preview toggle buttons
  document.getElementById('toggle-preview-btn').addEventListener('click', togglePreview);
  document.getElementById('close-preview-btn').addEventListener('click', hidePreview);

  // Restore saved settings
  await restoreSettings();

  // Auto-analyze when element is selected in native inspector
  setupInspectorListener();
});

/**
 * Restore saved settings from storage
 */
async function restoreSettings() {
  try {
    const result = await browser.storage.local.get(['previewVisible', 'exportFormat']);

    // Restore export format
    if (result.exportFormat) {
      const formatSelect = document.getElementById('export-format');
      formatSelect.value = result.exportFormat;
    }

    // Restore preview visibility (don't auto-show on load, just remember state)
    // The preview will be shown/hidden when user analyzes an element
  } catch (error) {
    console.error('Failed to restore settings:', error);
  }
}

/**
 * Save settings to storage
 */
async function saveSettings() {
  try {
    const previewBlock = document.getElementById('preview-block');
    const formatSelect = document.getElementById('export-format');

    await browser.storage.local.set({
      previewVisible: previewBlock.style.display !== 'none',
      exportFormat: formatSelect.value
    });
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}

/**
 * Set up listener for native inspector selection changes
 */
let lastElementId = null;
let isAnalyzing = false;

function setupInspectorListener() {
  // Poll for $0 changes and auto-analyze
  setInterval(async () => {
    if (isAnalyzing) return; // Don't trigger if already analyzing

    try {
      // Get a unique identifier for the current element
      const [elementId] = await inspectedWindow.eval('$0 ? ($0.id || $0.tagName + "-" + Array.from($0.parentNode?.children || []).indexOf($0)) : null');

      if (elementId && elementId !== lastElementId) {
        lastElementId = elementId;
        // Automatically analyze the new element
        await analyzeCurrentElement();
      }

      // Enable button if element is selected
      const [hasElement] = await inspectedWindow.eval('!!$0');
      const analyzeBtn = document.getElementById('refresh-btn');
      if (hasElement && analyzeBtn.disabled) {
        analyzeBtn.disabled = false;
      }
    } catch (error) {
      console.error('Inspector listener error:', error);
    }
  }, 500); // Check every 500ms for better responsiveness
}

/**
 * Inject the Tailwind mapper code directly into the page
 */
async function ensureMapperInjected() {
  try {
    // Always re-inject to ensure latest code is used
    // Clear any previous version
    mapperInjected = false;
    await inspectedWindow.eval('delete window.TailwindMapperInjected;');

    // Fetch the mapper code (with cache busting)
    const mapperURL = browser.runtime.getURL('src/utils/tailwind-mapper-injected.js') + '?v=' + Date.now();
    const response = await fetch(mapperURL, { cache: 'no-store' });
    const mapperCode = await response.text();

    // Inject by evaluating the code directly
    const [injected, injectError] = await inspectedWindow.eval(`
      (() => {
        try {
          ${mapperCode}
          if (typeof window.TailwindMapperInjected === 'function') {
            new window.TailwindMapperInjected();
            return true;
          }
          throw new Error('Not a constructor');
        } catch(e) {
          throw new Error('Inject error: ' + e.message);
        }
      })()
    `);

    if (injectError) {
      console.error('Injection error:', injectError);
      throw new Error('Failed to inject mapper: ' + JSON.stringify(injectError));
    }

    mapperInjected = true;
    return true;

  } catch (error) {
    console.error('Mapper injection error:', error);
    mapperInjected = false;
    return false;
  }
}

/**
 * Analyze the currently selected element in native inspector ($0)
 */
async function analyzeCurrentElement() {
  if (isAnalyzing) return; // Prevent concurrent analyses

  isAnalyzing = true;
  showLoading();

  try {
    // Ensure mapper is injected
    const mapperReady = await ensureMapperInjected();
    if (!mapperReady) {
      showError('Failed to load Tailwind mapper. Please refresh the page and try again.');
      return;
    }

    // Fetch external stylesheets from DevTools context (bypasses CORS)
    const [externalStylesheets] = await inspectedWindow.eval(`
      (() => {
        const sheets = Array.from(document.styleSheets);
        const external = [];
        for (const sheet of sheets) {
          if (sheet.href && !sheet.href.startsWith(window.location.origin)) {
            external.push(sheet.href);
          }
        }
        return external;
      })()
    `);

    console.log('[HOVER] Fetching', externalStylesheets.length, 'external stylesheets');

    // Fetch external stylesheets with extension permissions
    const fetchedCSS = [];
    for (const url of externalStylesheets || []) {
      try {
        console.log('[HOVER] Fetching:', url);
        const response = await fetch(url);
        const cssText = await response.text();
        fetchedCSS.push({ url, cssText });
        console.log('[HOVER] Fetched:', url, '(', cssText.length, 'bytes)');
      } catch (e) {
        console.warn('[HOVER] Failed to fetch:', url, e);
      }
    }

    // Use $0 (the currently selected element in native inspector)
    const [result, error] = await inspectedWindow.eval(`
      (function() {
        // $0 is Firefox's magic variable for currently selected element
        const element = $0;
        if (!element) return null;

        // Initialize the full Tailwind mapper
        const mapper = new window.TailwindMapperInjected();

        // External stylesheets fetched by DevTools context
        const externalCSS = ${JSON.stringify(fetchedCSS)};

        function getPseudoClassStyles(el, pseudoClass) {
          const styles = {};
          let matchCount = 0;
          let ruleCount = 0;

          try {
            // Get all stylesheets
            const sheets = Array.from(document.styleSheets);

            // Add fetched external stylesheets as temporary style elements
            const tempStyles = [];
            externalCSS.forEach(({url, cssText}) => {
              try {
                const style = document.createElement('style');
                style.textContent = cssText;
                document.head.appendChild(style);
                tempStyles.push(style);
                if (style.sheet) sheets.push(style.sheet);
                console.log('[HOVER] Added fetched stylesheet:', url);
              } catch (e) {
                console.warn('[HOVER] Failed to add fetched stylesheet:', url, e);
              }
            });

            console.log('[HOVER] Checking', sheets.length, 'stylesheets for', pseudoClass);
            console.log('[HOVER] Element:', el.tagName, el.className);

            for (const sheet of sheets) {
              try {
                const rules = Array.from(sheet.cssRules || sheet.rules || []);

                for (const rule of rules) {
                  if (rule.selectorText && rule.selectorText.includes(pseudoClass)) {
                    ruleCount++;
                    console.log('[HOVER] Found rule with', pseudoClass + ':', rule.selectorText);

                    // Try to match the element with the selector minus the pseudo-class
                    const selectors = rule.selectorText.split(',').map(s => s.trim());

                    for (const fullSelector of selectors) {
                      if (fullSelector.includes(pseudoClass)) {
                        // Remove the pseudo-class to get the base selector
                        const baseSelector = fullSelector.replace(pseudoClass, '').trim();

                        try {
                          // For descendant selectors like ".parent .child:hover",
                          // we need to check if element matches the last part
                          // Split by spaces and get the last selector part
                          const selectorParts = baseSelector.split(/\s+/);
                          const lastPart = selectorParts[selectorParts.length - 1];

                          console.log('[HOVER]   Testing:', fullSelector);
                          console.log('[HOVER]   Base:', baseSelector, '| Last:', lastPart);

                          // Try matching both the full selector (in case ancestors match)
                          // and just the last part (element selector)
                          const matchesFull = el.matches(baseSelector);
                          const matchesLast = el.matches(lastPart);

                          console.log('[HOVER]   Full match:', matchesFull, '| Last match:', matchesLast);

                          if (baseSelector && (matchesFull || matchesLast)) {
                            matchCount++;
                            console.log('[HOVER]   ✓ MATCHED! Extracting styles');

                            // Extract styles from this rule
                            const ruleStyle = rule.style;
                            for (let i = 0; i < ruleStyle.length; i++) {
                              const prop = ruleStyle[i];
                              const value = ruleStyle.getPropertyValue(prop);
                              styles[prop] = value;
                              console.log('[HOVER]     -', prop + ':', value);
                            }
                          }
                        } catch (matchError) {
                          console.log('[HOVER]   Match error:', matchError.message);
                        }
                      }
                    }
                  }
                }
              } catch(e) {
                console.log('[HOVER] CORS/access error on stylesheet');
              }
            }

            console.log('[HOVER] Summary: Found', ruleCount, 'hover rules,', matchCount, 'matched');
            console.log('[HOVER] Final styles:', styles);

            // Clean up temporary style elements
            tempStyles.forEach(style => {
              if (style.parentNode) style.parentNode.removeChild(style);
            });
          } catch(e) {
            console.warn('Error getting pseudo-class styles:', e);
          }
          return styles;
        }

        function getComputedStylesObject(el) {
          const computed = window.getComputedStyle(el);
          const styles = {};

          // Get all relevant CSS properties
          const props = [
            'display', 'position', 'top', 'right', 'bottom', 'left',
            'flexDirection', 'flexWrap', 'justifyContent',
            'alignItems', 'gap', 'gridTemplateColumns', 'gridTemplateRows',
            'margin', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
            'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
            'width', 'height', 'maxWidth', 'maxHeight', 'minWidth', 'minHeight',
            'fontSize', 'fontWeight', 'fontFamily', 'textAlign', 'textDecoration',
            'textTransform', 'lineHeight', 'letterSpacing',
            'color', 'backgroundColor', 'borderColor', 'borderWidth', 'borderStyle',
            'borderRadius', 'borderTopLeftRadius', 'borderTopRightRadius',
            'borderBottomLeftRadius', 'borderBottomRightRadius',
            'boxShadow', 'opacity', 'transform', 'overflow',
            'overflowX', 'overflowY', 'zIndex', 'cursor', 'pointerEvents',
            'transition', 'transitionDuration', 'transitionTimingFunction'
          ];

          props.forEach(prop => {
            styles[prop] = computed[prop];
          });

          // Get hover styles
          const hoverStyles = getPseudoClassStyles(el, ':hover');
          styles.hover = hoverStyles;

          // Debug logging
          if (Object.keys(hoverStyles).length > 0) {
            console.log('Hover styles detected:', hoverStyles);
          }

          return styles;
        }

        function convertElementToData(el, depth = 0, maxDepth = 10) {
          if (depth > maxDepth) return null;

          const isSVG = el.namespaceURI === 'http://www.w3.org/2000/svg';
          const isSVGChild = el.parentElement && el.parentElement.namespaceURI === 'http://www.w3.org/2000/svg';

          // Handle SVG <use> elements - replace with referenced symbol's children
          if (el.tagName.toLowerCase() === 'use') {
            const href = el.getAttribute('href') || el.getAttribute('xlink:href');
            if (href && href.startsWith('#')) {
              const symbolId = href.substring(1);
              const symbol = document.getElementById(symbolId);
              if (symbol && symbol.children.length > 0) {
                // If symbol has multiple children, create a wrapper g element
                if (symbol.children.length === 1) {
                  return convertElementToData(symbol.children[0], depth, maxDepth);
                } else {
                  // Create a virtual group element with symbol's children
                  const data = {
                    tagName: 'g',
                    id: null,
                    className: null,
                    attributes: {},
                    tailwindClasses: [],
                    textContent: null,
                    children: [],
                    depth: depth,
                    isSVG: true
                  };
                  Array.from(symbol.children).forEach(child => {
                    const childData = convertElementToData(child, depth + 1, maxDepth);
                    if (childData) data.children.push(childData);
                  });
                  return data;
                }
              }
            }
          }

          // Get all attributes
          const attributes = {};
          Array.from(el.attributes || []).forEach(attr => {
            // Skip class attribute as we handle it separately
            if (attr.name !== 'class') {
              attributes[attr.name] = attr.value;
            }
          });

          // For SVG elements, also capture presentation attributes from computed styles
          if (isSVG || isSVGChild) {
            const svgAttrs = ['fill', 'stroke', 'stroke-width', 'x', 'y', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'viewBox', 'd', 'transform'];
            const computed = window.getComputedStyle(el);

            svgAttrs.forEach(attr => {
              // Only add if not already in attributes
              if (!attributes[attr]) {
                // Check for attributes directly on element
                const attrValue = el.getAttribute(attr);
                if (attrValue) {
                  attributes[attr] = attrValue;
                } else if (attr === 'fill' || attr === 'stroke') {
                  // Only add fill/stroke from computed if it's explicitly set and not inherited black/transparent
                  const computedValue = computed[attr];
                  if (computedValue &&
                      computedValue !== 'none' &&
                      computedValue !== 'rgb(0, 0, 0)' &&
                      computedValue !== 'transparent') {
                    // Only add if parent doesn't have the same fill/stroke (not inherited)
                    const parentComputed = el.parentElement ? window.getComputedStyle(el.parentElement) : null;
                    if (!parentComputed || parentComputed[attr] !== computedValue) {
                      attributes[attr] = computedValue;
                    }
                  }
                }
              }
            });
          }

          const styles = getComputedStylesObject(el);

          // Convert styles to Tailwind
          let tailwindClasses = [];
          const baseStyles = { ...styles };
          const hoverStyles = baseStyles.hover;
          delete baseStyles.hover;

          // For SVG elements, only convert layout/box model properties
          if (isSVG || isSVGChild) {
            tailwindClasses = mapper.convertSVGStyles(baseStyles, el);
          } else {
            // For regular HTML elements, convert all styles
            tailwindClasses = mapper.convertStyles(baseStyles, el);

            // Add hover classes separately
            if (hoverStyles && Object.keys(hoverStyles).length > 0) {
              const hoverClasses = mapper.mapHoverStyles(hoverStyles);
              tailwindClasses.push(...hoverClasses);
            }
          }

          const data = {
            tagName: el.tagName.toLowerCase(),
            id: el.id || null,
            className: el.className || null,
            attributes: attributes,
            tailwindClasses: tailwindClasses,
            textContent: el.childNodes.length === 1 && el.childNodes[0].nodeType === 3
              ? el.childNodes[0].textContent.trim()
              : null,
            children: [],
            depth: depth,
            isSVG: isSVG || isSVGChild
          };

          // Process children
          Array.from(el.children).forEach(child => {
            const childData = convertElementToData(child, depth + 1, maxDepth);
            if (childData) data.children.push(childData);
          });

          return data;
        }

        return convertElementToData(element);
      })();
    `);

    if (error) {
      console.error('Analysis error:', error);
      const errorMsg = typeof error === 'object'
        ? (error.message || JSON.stringify(error))
        : String(error);
      showError('Failed to analyze element: ' + errorMsg);
      return;
    }

    if (!result) {
      showError('No element selected. Please select an element in the Inspector tab first.');
      return;
    }

    // Process the result
    currentElement = result;
    convertedData = processConvertedData(result);

    // Update UI
    displayResults(convertedData);

    // Enable buttons
    document.getElementById('export-btn').disabled = false;

  } catch (error) {
    console.error('Analysis error:', error);
    const errorMsg = error && error.message ? error.message : String(error);
    showError('Failed to analyze element: ' + errorMsg);
  } finally {
    isAnalyzing = false;
  }
}

/**
 * Process converted data
 */
function processConvertedData(elementData) {
  function processElement(el) {
    return {
      tagName: el.tagName,
      id: el.id,
      originalClasses: el.className,
      attributes: el.attributes || {},
      tailwindClasses: el.tailwindClasses || [],
      textContent: el.textContent,
      children: el.children.map(child => processElement(child)),
      depth: el.depth,
      isSVG: el.isSVG || false
    };
  }

  return processElement(elementData);
}

/**
 * Generate code in the selected format
 */
function generateCode(format) {
  if (!convertedData) return '// No element selected';

  switch (format) {
    case 'jsx':
      return generateJSX(convertedData);
    case 'html':
      return generateHTML(convertedData);
    case 'vue':
      return generateVue(convertedData);
    case 'svelte':
      return generateSvelte(convertedData);
    default:
      return generateJSX(convertedData);
  }
}

function generateJSX(el, indent = 0) {
  const spaces = '  '.repeat(indent);
  const classes = el.tailwindClasses.join(' ');
  const tag = el.tagName;

  let jsx = `${spaces}<${tag}`;

  // Add Tailwind classes
  if (classes) {
    jsx += ` className="${classes}"`;
  }

  // Add all other attributes
  if (el.attributes) {
    Object.entries(el.attributes).forEach(([key, value]) => {
      // Convert xlink:href to xlinkHref for JSX
      const jsxKey = key.replace(/:/g, '').replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
      if (jsxKey === 'xlinkHref') {
        jsx += ` xlinkHref="${value}"`;
      } else if (key === 'aria-pressed' || key === 'aria-label' || key === 'aria-hidden') {
        jsx += ` ${key}="${value}"`;
      } else {
        jsx += ` ${jsxKey}="${value}"`;
      }
    });
  }

  if (el.children.length === 0 && !el.textContent) {
    jsx += ' />';
    return jsx;
  }

  jsx += '>\n';

  if (el.textContent) {
    jsx += `${spaces}  {${JSON.stringify(el.textContent)}}\n`;
  }

  el.children.forEach(child => {
    jsx += generateJSX(child, indent + 1) + '\n';
  });

  jsx += `${spaces}</${tag}>`;

  return jsx;
}

function generateHTML(el, indent = 0) {
  const spaces = '  '.repeat(indent);
  const classes = el.tailwindClasses.join(' ');
  const tag = el.tagName;

  let html = `${spaces}<${tag}`;

  // Add Tailwind classes
  if (classes) {
    html += ` class="${classes}"`;
  }

  // Add all other attributes
  if (el.attributes) {
    Object.entries(el.attributes).forEach(([key, value]) => {
      // Unescape HTML entities in attribute values (esp. for style attribute)
      const unescapedValue = value
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
      html += ` ${key}="${unescapedValue}"`;
    });
  }

  if (el.children.length === 0 && !el.textContent) {
    html += '>';
    html += `</${tag}>`;
    return html;
  }

  html += '>\n';

  if (el.textContent) {
    html += `${spaces}  ${el.textContent}\n`;
  }

  el.children.forEach(child => {
    html += generateHTML(child, indent + 1) + '\n';
  });

  html += `${spaces}</${tag}>`;

  return html;
}

function generateVue(el, indent = 0) {
  return '<template>\n' + generateHTML(el, 1) + '\n</template>';
}

function generateSvelte(el, indent = 0) {
  return generateHTML(el, indent);
}

/**
 * Display results in the UI
 */
async function displayResults(data) {
  document.getElementById('empty-state').style.display = 'none';
  document.getElementById('result-view').style.display = 'block';

  // Calculate stats
  const stats = calculateStats(data);
  document.getElementById('stat-elements').textContent = stats.totalElements;
  document.getElementById('stat-classes').textContent = stats.totalClasses;
  document.getElementById('stat-depth').textContent = stats.maxDepth;

  // Element info
  document.getElementById('element-tag').textContent = `<${data.tagName}>`;
  document.getElementById('element-classes').textContent = data.tailwindClasses.join(' ') || 'none';
  document.getElementById('element-children').textContent = data.children.length;

  // Generate tree view
  document.getElementById('tree-view').innerHTML = generateTreeView(data);

  // Generate code
  updateCodeDisplay();

  // Restore preview visibility from saved settings
  try {
    const result = await browser.storage.local.get(['previewVisible']);
    if (result.previewVisible) {
      const previewBlock = document.getElementById('preview-block');
      const btn = document.getElementById('toggle-preview-btn');
      previewBlock.style.display = 'block';
      btn.textContent = 'Hide Preview';
      updatePreview();
    }
  } catch (error) {
    console.error('Failed to restore preview visibility:', error);
  }
}

function calculateStats(el) {
  let totalElements = 1;
  let totalClasses = el.tailwindClasses.length;
  let maxDepth = el.depth;

  el.children.forEach(child => {
    const childStats = calculateStats(child);
    totalElements += childStats.totalElements;
    totalClasses += childStats.totalClasses;
    maxDepth = Math.max(maxDepth, childStats.maxDepth);
  });

  return { totalElements, totalClasses, maxDepth };
}

function generateTreeView(el, indent = 0) {
  let html = '<div class="tree-node">';
  html += '<span class="tree-indent">' + '  '.repeat(indent) + '</span>';
  html += '<span class="tree-tag">&lt;' + el.tagName + '&gt;</span> ';

  if (el.tailwindClasses.length > 0) {
    html += '<span class="tree-class">' + el.tailwindClasses.slice(0, 3).join(' ');
    if (el.tailwindClasses.length > 3) html += '...';
    html += '</span>';
  }

  html += '</div>';

  el.children.forEach(child => {
    html += generateTreeView(child, indent + 1);
  });

  return html;
}

function updateCodeDisplay() {
  const format = document.getElementById('export-format').value;
  const code = generateCode(format);

  document.getElementById('code-output').textContent = code;

  const titles = {
    jsx: 'JSX (React)',
    html: 'HTML',
    vue: 'Vue Template',
    svelte: 'Svelte Component'
  };

  document.getElementById('code-title').textContent = titles[format] + ' Output';
}

async function updateExportFormat() {
  if (convertedData) {
    updateCodeDisplay();
  }
  await saveSettings();
}

async function copyCode() {
  const code = document.getElementById('code-output').textContent;

  try {
    await navigator.clipboard.writeText(code);
    showSuccessMessage('Code copied to clipboard!');
  } catch (error) {
    console.error('Copy failed:', error);
  }
}

function downloadCode() {
  const format = document.getElementById('export-format').value;
  const code = document.getElementById('code-output').textContent;

  const extensions = {
    jsx: 'jsx',
    html: 'html',
    vue: 'vue',
    svelte: 'svelte'
  };

  const blob = new Blob([code], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `component.${extensions[format]}`;
  a.click();
  URL.revokeObjectURL(url);
}

function showLoading() {
  document.getElementById('empty-state').innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <span>Analyzing element...</span>
    </div>
  `;
  document.getElementById('empty-state').style.display = 'flex';
  document.getElementById('result-view').style.display = 'none';
}

function showError(message) {
  document.getElementById('empty-state').innerHTML = `
    <div class="empty-state-icon"></div>
    <h2>Error</h2>
    <p>${message}</p>
  `;
  document.getElementById('empty-state').style.display = 'flex';
  document.getElementById('result-view').style.display = 'none';
}

function showSuccessMessage(message) {
  const div = document.createElement('div');
  div.className = 'success-message';
  div.textContent = message;
  document.body.appendChild(div);

  setTimeout(() => {
    div.remove();
  }, 2000);
}

async function togglePreview() {
  const previewBlock = document.getElementById('preview-block');
  const btn = document.getElementById('toggle-preview-btn');

  if (previewBlock.style.display === 'none') {
    previewBlock.style.display = 'block';
    btn.textContent = 'Hide Preview';
    updatePreview();
  } else {
    previewBlock.style.display = 'none';
    btn.textContent = 'Show Preview';
  }

  await saveSettings();
}

async function hidePreview() {
  document.getElementById('preview-block').style.display = 'none';
  document.getElementById('toggle-preview-btn').textContent = 'Show Preview';
  await saveSettings();
}

function updatePreview() {
  const iframe = document.getElementById('preview-frame');
  const html = generateHTML(convertedData);

  // Get local Tailwind CSS
  const tailwindURL = browser.runtime.getURL('devtools/tailwind.min.js');

  // Create full HTML document with local Tailwind
  const fullHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="${tailwindURL}"></script>
  <style>
    body {
      padding: 20px;
      font-family: system-ui, sans-serif;
      background: repeating-conic-gradient(#d3d4d6 0% 25%, #ffffff 0% 50%) 50%/20px 20px;
    }
  </style>
</head>
<body>
  ${html}
</body>
</html>
  `;

  // Write to iframe
  const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
  iframeDoc.open();
  iframeDoc.write(fullHTML);
  iframeDoc.close();
}
