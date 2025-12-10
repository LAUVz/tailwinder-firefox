/**
 * Content Script - Injected into every page
 * Handles element inspection, overlay UI, and communication with background script
 */

import { TailwindMapper } from '../utils/tailwind-mapper.js';

class TailwinderInspector {
  constructor() {
    this.isActive = false;
    this.isPinned = false;
    this.currentElement = null;
    this.overlay = null;
    this.tooltip = null;
    this.mapper = new TailwindMapper();
    this.selectedElements = [];

    this.init();
  }

  init() {
    // Listen for messages from popup/background
    browser.runtime.onMessage.addListener((message) => {
      if (message.action === 'toggleInspector') {
        this.toggle();
      } else if (message.action === 'deactivate') {
        this.deactivate();
      } else if (message.action === 'getStatus') {
        return Promise.resolve({ active: this.isActive, pinned: this.isPinned });
      } else if (message.action === 'getClasses') {
        return Promise.resolve(this.getCurrentClasses());
      } else if (message.action === 'copyClasses') {
        this.copyToClipboard(message.classes);
      } else if (message.action === 'extractComponent') {
        return Promise.resolve(this.extractComponent());
      }
    });

    // Create overlay elements
    this.createOverlay();
    this.createTooltip();

    // Check if we should auto-activate
    browser.storage.local.get('autoActivate').then((result) => {
      if (result.autoActivate) {
        this.activate();
      }
    });
  }

  toggle() {
    if (this.isActive) {
      this.deactivate();
    } else {
      this.activate();
    }
  }

  activate() {
    if (this.isActive) return;

    this.isActive = true;
    this.isPinned = false;
    document.body.style.cursor = 'crosshair';

    // Add event listeners
    document.addEventListener('mousemove', this.handleMouseMove);
    document.addEventListener('click', this.handleClick);
    document.addEventListener('keydown', this.handleKeyDown);

    // Show activation indicator
    this.showNotification('Tailwinder Inspector Active - Hover over elements, Click to pin, ESC to exit');

    // Notify popup
    browser.runtime.sendMessage({ action: 'inspectorActivated' });
  }

  deactivate() {
    if (!this.isActive) return;

    this.isActive = false;
    this.isPinned = false;
    this.currentElement = null;
    document.body.style.cursor = '';

    // Remove event listeners
    document.removeEventListener('mousemove', this.handleMouseMove);
    document.removeEventListener('click', this.handleClick);
    document.removeEventListener('keydown', this.handleKeyDown);

    // Hide overlay and tooltip
    this.hideOverlay();
    this.hideTooltip();

    // Notify popup
    browser.runtime.sendMessage({ action: 'inspectorDeactivated' });
  }

  handleMouseMove = (e) => {
    if (this.isPinned) return;

    const element = document.elementFromPoint(e.clientX, e.clientY);
    if (element && element !== this.currentElement) {
      this.inspectElement(element);
    }
  };

  handleClick = (e) => {
    if (!this.isActive) return;

    e.preventDefault();
    e.stopPropagation();

    if (this.isPinned) {
      // Unpin
      this.isPinned = false;
      document.body.style.cursor = 'crosshair';
      this.updateTooltip(this.currentElement);
    } else {
      // Pin
      this.isPinned = true;
      document.body.style.cursor = 'default';
      this.updateTooltip(this.currentElement, true);

      // Add to selected elements
      if (this.currentElement && !this.selectedElements.includes(this.currentElement)) {
        this.selectedElements.push(this.currentElement);
      }
    }
  };

  handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (this.isPinned) {
        this.isPinned = false;
        document.body.style.cursor = 'crosshair';
        this.updateTooltip(this.currentElement);
      } else {
        this.deactivate();
      }
    } else if (e.key === ' ' && !this.isPinned) {
      // Space to pin (like Tailscan)
      e.preventDefault();
      this.handleClick(e);
    } else if (e.key === 'c' && (e.ctrlKey || e.metaKey) && this.isPinned) {
      // Ctrl/Cmd + C to copy
      e.preventDefault();
      const classes = this.getCurrentClasses();
      this.copyToClipboard(classes.join(' '));
    }
  };

  inspectElement(element) {
    // Skip tooltip and overlay elements
    if (element === this.overlay || element === this.tooltip ||
        this.tooltip?.contains(element) || this.overlay?.contains(element)) {
      return;
    }

    this.currentElement = element;
    this.showOverlay(element);
    this.updateTooltip(element);
  }

  createOverlay() {
    this.overlay = document.createElement('div');
    this.overlay.id = 'tailwinder-overlay';
    this.overlay.style.cssText = `
      position: absolute;
      pointer-events: none;
      z-index: 2147483646;
      background: rgba(59, 130, 246, 0.3);
      border: 2px solid rgba(59, 130, 246, 0.8);
      display: none;
      transition: all 0.1s ease;
    `;
    document.body.appendChild(this.overlay);
  }

  createTooltip() {
    this.tooltip = document.createElement('div');
    this.tooltip.id = 'tailwinder-tooltip';
    this.tooltip.style.cssText = `
      position: fixed;
      pointer-events: none;
      z-index: 2147483647;
      background: rgba(17, 24, 39, 0.95);
      color: white;
      padding: 12px 16px;
      border-radius: 8px;
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      font-size: 12px;
      max-width: 600px;
      display: none;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
      backdrop-filter: blur(10px);
    `;
    document.body.appendChild(this.tooltip);
  }

  showOverlay(element) {
    const rect = element.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    this.overlay.style.top = `${rect.top + scrollTop}px`;
    this.overlay.style.left = `${rect.left + scrollLeft}px`;
    this.overlay.style.width = `${rect.width}px`;
    this.overlay.style.height = `${rect.height}px`;
    this.overlay.style.display = 'block';
  }

  hideOverlay() {
    if (this.overlay) {
      this.overlay.style.display = 'none';
    }
  }

  updateTooltip(element, pinned = false) {
    if (!element) return;

    const classes = this.mapper.convertStyles(window.getComputedStyle(element), element);
    const tagName = element.tagName.toLowerCase();
    const elementId = element.id ? `#${element.id}` : '';
    const elementClasses = element.className ? `.${element.className.split(' ').join('.')}` : '';

    let html = `
      <div style="margin-bottom: 8px;">
        <span style="color: #60a5fa; font-weight: bold;">${tagName}</span>
        ${elementId ? `<span style="color: #fbbf24;">${elementId}</span>` : ''}
        ${elementClasses ? `<span style="color: #34d399;">${elementClasses}</span>` : ''}
      </div>
      <div style="margin-bottom: 8px; color: #9ca3af; font-size: 11px;">
        ${pinned ? '📌 PINNED - Click again to unpin | ESC to unpin | Ctrl+C to copy' : 'Click to pin | Space to pin | ESC to exit'}
      </div>
      <div style="border-top: 1px solid rgba(75, 85, 99, 0.5); padding-top: 8px;">
        <div style="color: #f59e0b; font-weight: bold; margin-bottom: 6px;">
          Tailwind Classes (${classes.length}):
        </div>
        <div style="background: rgba(0, 0, 0, 0.3); padding: 8px; border-radius: 4px; line-height: 1.6; word-wrap: break-word;">
          ${classes.map(c => `<span style="color: #a78bfa; margin-right: 6px;">${c}</span>`).join('')}
        </div>
      </div>
    `;

    if (pinned) {
      html += `
        <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(75, 85, 99, 0.5);">
          <button id="tailwinder-copy-btn" style="
            background: #3b82f6;
            color: white;
            border: none;
            padding: 6px 12px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 11px;
            margin-right: 6px;
          ">Copy Classes</button>
          <button id="tailwinder-export-btn" style="
            background: #10b981;
            color: white;
            border: none;
            padding: 6px 12px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 11px;
          ">Export Component</button>
        </div>
      `;
      this.tooltip.style.pointerEvents = 'auto';
    } else {
      this.tooltip.style.pointerEvents = 'none';
    }

    this.tooltip.innerHTML = html;

    if (pinned) {
      // Add button listeners
      const copyBtn = this.tooltip.querySelector('#tailwinder-copy-btn');
      const exportBtn = this.tooltip.querySelector('#tailwinder-export-btn');

      if (copyBtn) {
        copyBtn.onclick = (e) => {
          e.stopPropagation();
          this.copyToClipboard(classes.join(' '));
          copyBtn.textContent = 'Copied!';
          setTimeout(() => {
            copyBtn.textContent = 'Copy Classes';
          }, 2000);
        };
      }

      if (exportBtn) {
        exportBtn.onclick = (e) => {
          e.stopPropagation();
          this.exportComponent(element, classes);
        };
      }
    }

    // Position tooltip
    const rect = element.getBoundingClientRect();
    const tooltipRect = this.tooltip.getBoundingClientRect();

    let top = rect.top - tooltipRect.height - 10;
    let left = rect.left;

    // Keep tooltip in viewport
    if (top < 0) {
      top = rect.bottom + 10;
    }

    if (left + tooltipRect.width > window.innerWidth) {
      left = window.innerWidth - tooltipRect.width - 10;
    }

    if (left < 0) {
      left = 10;
    }

    this.tooltip.style.top = `${top}px`;
    this.tooltip.style.left = `${left}px`;
    this.tooltip.style.display = 'block';
  }

  hideTooltip() {
    if (this.tooltip) {
      this.tooltip.style.display = 'none';
    }
  }

  getCurrentClasses() {
    if (!this.currentElement) return [];
    const computedStyle = window.getComputedStyle(this.currentElement);
    return this.mapper.convertStyles(computedStyle, this.currentElement);
  }

  copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
      this.showNotification('Copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy:', err);
      this.showNotification('Failed to copy to clipboard', 'error');
    });
  }

  exportComponent(element, classes) {
    const tagName = element.tagName.toLowerCase();
    const innerHTML = element.innerHTML.trim();

    // Create JSX-style component
    const component = `<${tagName} className="${classes.join(' ')}">\n  ${innerHTML}\n</${tagName}>`;

    this.copyToClipboard(component);
    this.showNotification('Component exported to clipboard!');
  }

  extractComponent() {
    if (!this.currentElement) return null;

    const classes = this.getCurrentClasses();
    const tagName = this.currentElement.tagName.toLowerCase();
    const innerHTML = this.currentElement.innerHTML;
    const outerHTML = this.currentElement.outerHTML;

    return {
      tagName,
      classes,
      innerHTML,
      outerHTML,
      jsx: `<${tagName} className="${classes.join(' ')}">\n  ${innerHTML}\n</${tagName}>`,
      html: `<${tagName} class="${classes.join(' ')}">\n  ${innerHTML}\n</${tagName}>`,
    };
  }

  showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'success' ? '#10b981' : '#ef4444'};
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 14px;
      z-index: 2147483647;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
      animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;

    // Add animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from {
          transform: translateX(400px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      @keyframes slideOut {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(400px);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => {
        notification.remove();
        style.remove();
      }, 300);
    }, 3000);
  }
}

// Initialize inspector
const inspector = new TailwinderInspector();

// Export for debugging
window.tailwinderInspector = inspector;
