/**
 * Background Script - Service Worker
 * Handles extension lifecycle, storage, and coordination between popup and content scripts
 */

// Initialize extension
browser.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // First install
    browser.storage.local.set({
      autoActivate: false,
      customConfig: null,
      theme: 'dark',
      showNotifications: true,
    });

    // Open welcome page
    browser.tabs.create({
      url: browser.runtime.getURL('welcome.html'),
    });
  } else if (details.reason === 'update') {
    // Extension updated
    console.log('Tailwinder updated to version', browser.runtime.getManifest().version);
  }
});

// Handle toolbar button click
browser.action.onClicked.addListener(async (tab) => {
  try {
    // Toggle inspector in active tab
    await browser.tabs.sendMessage(tab.id, {
      action: 'toggleInspector',
    });
  } catch (error) {
    console.error('Failed to toggle inspector:', error);

    // Content script might not be loaded yet, try injecting it
    try {
      await browser.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content/content.js'],
      });

      // Try again after injection
      setTimeout(async () => {
        try {
          await browser.tabs.sendMessage(tab.id, {
            action: 'toggleInspector',
          });
        } catch (err) {
          console.error('Failed to toggle inspector after injection:', err);
        }
      }, 100);
    } catch (injectError) {
      console.error('Failed to inject content script:', injectError);
    }
  }
});

// Handle messages from content scripts and popup
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'inspectorActivated') {
    // Update icon to show inspector is active
    if (sender.tab) {
      browser.action.setIcon({
        tabId: sender.tab.id,
        path: {
          16: 'icons/icon-active-16.svg',
          32: 'icons/icon-active-32.svg',
          48: 'icons/icon-active-48.svg',
          96: 'icons/icon-active-96.svg',
        },
      }).catch(() => {
        // Fallback if active icons don't exist
        console.log('Active icons not found, using default');
      });
    }
  } else if (message.action === 'inspectorDeactivated') {
    // Reset icon
    if (sender.tab) {
      browser.action.setIcon({
        tabId: sender.tab.id,
        path: {
          16: 'icons/icon-16.svg',
          32: 'icons/icon-32.svg',
          48: 'icons/icon-48.svg',
          96: 'icons/icon-96.svg',
        },
      });
    }
  } else if (message.action === 'getSettings') {
    // Return settings to popup
    browser.storage.local.get().then((settings) => {
      sendResponse(settings);
    });
    return true; // Will respond asynchronously
  } else if (message.action === 'updateSettings') {
    // Update settings
    browser.storage.local.set(message.settings).then(() => {
      sendResponse({ success: true });
    });
    return true;
  } else if (message.action === 'detectTailwindConfig') {
    // Try to detect Tailwind config in the current page
    if (sender.tab) {
      detectTailwindConfig(sender.tab.id).then((config) => {
        sendResponse(config);
      });
      return true;
    }
  }
});

// Detect Tailwind configuration in a tab
async function detectTailwindConfig(tabId) {
  try {
    const results = await browser.scripting.executeScript({
      target: { tabId },
      func: () => {
        // Try to find Tailwind config in various places
        const config = {
          detected: false,
          version: null,
          theme: null,
        };

        // Check for Tailwind CSS link
        const tailwindLinks = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
          .filter(link => link.href.includes('tailwind'));

        if (tailwindLinks.length > 0) {
          config.detected = true;
        }

        // Check for Tailwind classes in the DOM
        const elementsWithTailwind = document.querySelectorAll('[class*="flex"], [class*="bg-"], [class*="text-"], [class*="p-"], [class*="m-"]');
        if (elementsWithTailwind.length > 10) {
          config.detected = true;
        }

        // Try to detect version from CSS variables
        const root = document.documentElement;
        const styles = getComputedStyle(root);

        // Check for Tailwind v4 indicators
        if (styles.getPropertyValue('--color-primary')) {
          config.version = 'v4';
        } else if (elementsWithTailwind.length > 0) {
          config.version = 'v3';
        }

        // Try to extract theme colors
        const bgElements = document.querySelectorAll('[class*="bg-"]');
        const colors = new Set();

        bgElements.forEach((el) => {
          const classes = el.className.split(' ');
          classes.forEach((cls) => {
            if (cls.startsWith('bg-')) {
              const color = cls.replace('bg-', '').split('-')[0];
              if (color) colors.add(color);
            }
          });
        });

        if (colors.size > 0) {
          config.theme = {
            colors: Array.from(colors),
          };
        }

        return config;
      },
    });

    return results[0]?.result || { detected: false };
  } catch (error) {
    console.error('Failed to detect Tailwind config:', error);
    return { detected: false };
  }
}

// Handle keyboard shortcuts (if defined in manifest)
if (browser.commands && browser.commands.onCommand) {
  browser.commands.onCommand.addListener(async (command) => {
    if (command === 'toggle-inspector') {
      const tabs = await browser.tabs.query({ active: true, currentWindow: true });
      if (tabs[0]) {
        try {
          await browser.tabs.sendMessage(tabs[0].id, {
            action: 'toggleInspector',
          });
        } catch (error) {
          console.error('Failed to toggle inspector via keyboard shortcut:', error);
        }
      }
    }
  });
}

// Keep track of inspector state per tab
const tabStates = new Map();

browser.tabs.onActivated.addListener((activeInfo) => {
  // Reset icon for newly activated tab
  const state = tabStates.get(activeInfo.tabId);
  if (state?.inspectorActive) {
    browser.action.setIcon({
      tabId: activeInfo.tabId,
      path: {
        16: 'icons/icon-active-16.svg',
        32: 'icons/icon-active-32.svg',
        48: 'icons/icon-active-48.svg',
        96: 'icons/icon-active-96.svg',
      },
    }).catch(() => {
      console.log('Active icons not found');
    });
  } else {
    browser.action.setIcon({
      tabId: activeInfo.tabId,
      path: {
        16: 'icons/icon-16.svg',
        32: 'icons/icon-32.svg',
        48: 'icons/icon-48.svg',
        96: 'icons/icon-96.svg',
      },
    });
  }
});

browser.tabs.onRemoved.addListener((tabId) => {
  // Clean up tab state
  tabStates.delete(tabId);
});

console.log('Tailwinder background script loaded');
