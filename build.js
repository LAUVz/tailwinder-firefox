import * as esbuild from 'esbuild';
import { copyFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const isWatch = process.argv.includes('--watch');

// Create dist directory
if (!existsSync('dist')) {
  mkdirSync('dist', { recursive: true });
}

// Copy static files
function copyRecursiveSync(src, dest) {
  const exists = existsSync(src);
  const stats = exists && statSync(src);
  const isDirectory = exists && stats.isDirectory();

  if (isDirectory) {
    if (!existsSync(dest)) {
      mkdirSync(dest, { recursive: true });
    }
    readdirSync(src).forEach(childItemName => {
      copyRecursiveSync(join(src, childItemName), join(dest, childItemName));
    });
  } else {
    copyFileSync(src, dest);
  }
}

// Copy manifest
copyFileSync('manifest.json', 'dist/manifest.json');

// Copy icons if they exist
if (existsSync('icons')) {
  copyRecursiveSync('icons', 'dist/icons');
}

// Copy popup HTML if it exists
if (existsSync('popup')) {
  if (!existsSync('dist/popup')) {
    mkdirSync('dist/popup', { recursive: true });
  }
  if (existsSync('popup/popup.html')) {
    copyFileSync('popup/popup.html', 'dist/popup/popup.html');
  }
}

// Copy content CSS if it exists
if (existsSync('content/inspector.css')) {
  if (!existsSync('dist/content')) {
    mkdirSync('dist/content', { recursive: true });
  }
  copyFileSync('content/inspector.css', 'dist/content/inspector.css');
}

// Copy devtools files if they exist
if (existsSync('devtools')) {
  copyRecursiveSync('devtools', 'dist/devtools');
}

// Copy mapper files for DevTools injection
if (existsSync('src/utils')) {
  copyRecursiveSync('src/utils', 'dist/src/utils');
}

// Build configuration
const buildConfig = {
  entryPoints: [
    'src/background.js',
    'src/content/content.js',
    'src/popup/popup.js'
  ],
  bundle: true,
  outdir: 'dist',
  format: 'esm',
  platform: 'browser',
  target: ['firefox109'],
  logLevel: 'info',
};

if (isWatch) {
  const ctx = await esbuild.context(buildConfig);
  await ctx.watch();
  console.log('Watching for changes...');
} else {
  await esbuild.build(buildConfig);
  console.log('Build complete!');
}
