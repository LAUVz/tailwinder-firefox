/**
 * Popup Script
 * Handles the extension popup UI and interactions
 */

let inspectorActive = false;
let settings = {};

// Initialize popup
async function init() {
  try {
    // Load settings with timeout
    const settingsPromise = browser.storage.local.get();
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Settings load timeout')), 2000)
    );

    settings = await Promise.race([settingsPromise, timeoutPromise]).catch(() => ({}));

    // Update UI based on settings
    updateUI();

    // Add event listeners
    document.getElementById('toggle-inspector').addEventListener('click', toggleInspector);
    document.getElementById('auto-activate').addEventListener('click', toggleAutoActivate);
    document.getElementById('show-notifications').addEventListener('click', toggleNotifications);

    // Hide loading, show content immediately
    document.getElementById('loading').style.display = 'none';
    document.getElementById('main-content').style.display = 'block';

    // Try to detect Tailwind config (non-blocking)
    detectTailwindConfig().catch(err => console.log('Tailwind detection failed:', err));

    // Check if inspector is already active (non-blocking)
    checkInspectorStatus().catch(err => console.log('Status check failed:', err));
  } catch (error) {
    console.error('Init error:', error);
    // Show content anyway
    document.getElementById('loading').style.display = 'none';
    document.getElementById('main-content').style.display = 'block';
  }
}

function updateUI() {
  // Update toggles
  const autoActivateToggle = document.getElementById('auto-activate');
  const notificationsToggle = document.getElementById('show-notifications');

  if (settings.autoActivate) {
    autoActivateToggle.classList.add('active');
  } else {
    autoActivateToggle.classList.remove('active');
  }

  if (settings.showNotifications !== false) {
    notificationsToggle.classList.add('active');
  } else {
    notificationsToggle.classList.remove('active');
  }
}

async function toggleInspector() {
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  const activeTab = tabs[0];

  if (!activeTab) {
    showError('No active tab found');
    return;
  }

  // Check if on a protected page
  if (activeTab.url && (activeTab.url.startsWith('about:') || activeTab.url.startsWith('moz-extension:'))) {
    showError('Cannot inspect Firefox internal pages');
    return;
  }

  try {
    await browser.tabs.sendMessage(activeTab.id, {
      action: 'toggleInspector',
    });

    // Toggle UI state
    inspectorActive = !inspectorActive;
    updateInspectorStatus(inspectorActive);
  } catch (error) {
    console.error('Failed to toggle inspector:', error);

    // Try to inject content script
    try {
      await browser.scripting.executeScript({
        target: { tabId: activeTab.id },
        files: ['content/content.js'],
      });

      // Also inject CSS
      await browser.scripting.insertCSS({
        target: { tabId: activeTab.id },
        files: ['content/inspector.css'],
      });

      // Wait a bit for script to initialize
      setTimeout(async () => {
        try {
          await browser.tabs.sendMessage(activeTab.id, {
            action: 'toggleInspector',
          });

          inspectorActive = true;
          updateInspectorStatus(true);
          showSuccess('Inspector activated!');
        } catch (retryError) {
          console.error('Failed after injection:', retryError);
          showError('Please refresh the page and try again');
        }
      }, 200);
    } catch (injectError) {
      console.error('Failed to inject:', injectError);

      // Check if it's a permission error
      if (injectError.message && injectError.message.includes('permission')) {
        showError('Cannot inspect this page. Try a regular website like github.com');
      } else {
        showError('Please refresh the page and try again');
      }
    }
  }
}

function updateInspectorStatus(active) {
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');
  const toggleBtn = document.getElementById('toggle-inspector');
  const toggleIcon = document.getElementById('toggle-icon');
  const toggleText = document.getElementById('toggle-text');

  if (active) {
    statusDot.classList.add('active');
    statusText.textContent = 'Inspector Active';
    toggleIcon.textContent = '■';
    toggleText.textContent = 'Stop Inspector';
    toggleBtn.style.background = 'rgba(239, 68, 68, 0.9)';
    toggleBtn.style.color = 'white';
  } else {
    statusDot.classList.remove('active');
    statusText.textContent = 'Inspector Inactive';
    toggleIcon.textContent = '▷';
    toggleText.textContent = 'Start Inspector';
    toggleBtn.style.background = 'rgba(255, 255, 255, 0.95)';
    toggleBtn.style.color = '#667eea';
  }
}

async function checkInspectorStatus() {
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  const activeTab = tabs[0];

  if (!activeTab) return;

  try {
    // Add timeout to prevent hanging
    const messagePromise = browser.tabs.sendMessage(activeTab.id, {
      action: 'getStatus',
    });
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Status check timeout')), 1000)
    );

    const response = await Promise.race([messagePromise, timeoutPromise]);

    if (response && response.active) {
      inspectorActive = true;
      updateInspectorStatus(true);
    }
  } catch (error) {
    // Content script might not be loaded yet
    console.log('Could not check inspector status:', error);
  }
}

async function toggleAutoActivate() {
  settings.autoActivate = !settings.autoActivate;
  await browser.storage.local.set({ autoActivate: settings.autoActivate });
  updateUI();
}

async function toggleNotifications() {
  settings.showNotifications = !settings.showNotifications;
  await browser.storage.local.set({ showNotifications: settings.showNotifications });
  updateUI();
}

async function detectTailwindConfig() {
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  const activeTab = tabs[0];

  if (!activeTab) return;

  try {
    // Add timeout to prevent hanging
    const messagePromise = browser.runtime.sendMessage({
      action: 'detectTailwindConfig',
    });
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Tailwind detection timeout')), 2000)
    );

    const response = await Promise.race([messagePromise, timeoutPromise]);

    if (response && response.detected) {
      const detectionDiv = document.getElementById('tailwind-detection');
      detectionDiv.innerHTML = `
        <div class="detected-config">
          <div style="margin-bottom: 4px;">
            <strong>Tailwind Detected</strong>
          </div>
          ${response.version ? `<div>Version: <span class="version">${response.version}</span></div>` : ''}
          ${response.theme?.colors ? `<div style="margin-top: 6px; font-size: 11px;">Colors: ${response.theme.colors.slice(0, 5).join(', ')}${response.theme.colors.length > 5 ? '...' : ''}</div>` : ''}
        </div>
      `;
    }
  } catch (error) {
    console.log('Could not detect Tailwind config:', error);
  }
}

function showError(message) {
  const statusText = document.getElementById('status-text');
  const originalText = statusText.textContent;

  statusText.textContent = message;
  statusText.style.color = '#ef4444';

  setTimeout(() => {
    statusText.textContent = originalText;
    statusText.style.color = '';
  }, 3000);
}

function showSuccess(message) {
  const statusText = document.getElementById('status-text');
  const originalText = statusText.textContent;

  statusText.textContent = message;
  statusText.style.color = '#10b981';

  setTimeout(() => {
    statusText.textContent = originalText;
    statusText.style.color = '';
  }, 2000);
}

// Listen for messages from content script
browser.runtime.onMessage.addListener((message) => {
  if (message.action === 'inspectorActivated') {
    inspectorActive = true;
    updateInspectorStatus(true);
  } else if (message.action === 'inspectorDeactivated') {
    inspectorActive = false;
    updateInspectorStatus(false);
  }
});

// Initialize when popup opens
document.addEventListener('DOMContentLoaded', init);
