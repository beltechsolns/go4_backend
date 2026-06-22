const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '../..');
const uploadsDir = path.join(rootDir, 'uploads');
const staticImagesDir = path.join(rootDir, 'static', 'images');
const legacyImagesDir = path.join(rootDir, 'public', 'images');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function resolveStaticImage(filename) {
  const candidates = [
    path.join(staticImagesDir, filename),
    path.join(legacyImagesDir, filename),
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      return filePath;
    }
  }

  return null;
}

function listStaticImages() {
  const files = new Set();

  for (const dir of [staticImagesDir, legacyImagesDir]) {
    if (!fs.existsSync(dir)) {
      continue;
    }

    for (const entry of fs.readdirSync(dir)) {
      if (!entry.startsWith('.')) {
        files.add(entry);
      }
    }
  }

  return Array.from(files);
}

function logStaticAssets() {
  const files = listStaticImages();
  if (files.length) {
    console.log(`Static images available: ${files.join(', ')}`);
  } else {
    console.warn('No static images found in static/images or public/images');
  }
}

module.exports = {
  rootDir,
  uploadsDir,
  staticImagesDir,
  legacyImagesDir,
  ensureDir,
  resolveStaticImage,
  listStaticImages,
  logStaticAssets,
};
