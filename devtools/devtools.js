/**
 * DevTools Registration Script
 * Creates the Tailwinder panel in Firefox DevTools
 */

browser.devtools.panels.create(
  "Tailwinder",                     // Panel title
  "/icons/icon-32.svg",             // Icon
  "/devtools/panel.html"            // Panel HTML
).then((panel) => {
  console.log('Tailwinder DevTools panel created');
});
