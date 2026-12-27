/**
 * PWA Icon Generator
 * 
 * This script generates placeholder PWA icons as SVG files.
 * For production, replace these with professionally designed PNG icons.
 * 
 * Usage: node scripts/generate-icons.mjs
 */

import fs from 'node:fs'
import path from 'node:path'

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconsDir = 'public/icons';

// Create icons directory
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Generate SVG template
function generateSVG(size) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#2563eb;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#38bdf8;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- Background -->
  <rect width="${size}" height="${size}" fill="url(#grad)" rx="${size * 0.15}"/>
  
  <!-- Campus Connect Logo (Stacked Books Icon) -->
  <g transform="translate(${size * 0.25}, ${size * 0.3})">
    <!-- Bottom book -->
    <path d="M ${size * 0.05} ${size * 0.35} L ${size * 0.45} ${size * 0.25} L ${size * 0.45} ${size * 0.35} L ${size * 0.05} ${size * 0.45} Z" 
          fill="#74ded1" opacity="0.9"/>
    
    <!-- Middle books (parallel lines) -->
    <path d="M ${size * 0.06} ${size * 0.25} L ${size * 0.44} ${size * 0.15} M ${size * 0.06} ${size * 0.3} L ${size * 0.44} ${size * 0.2}" 
          stroke="white" stroke-width="${size * 0.02}" stroke-linecap="round" fill="none"/>
    
    <!-- Top book pages -->
    <path d="M ${size * 0.07} ${size * 0.15} L ${size * 0.43} ${size * 0.05} L ${size * 0.43} ${size * 0.15} L ${size * 0.07} ${size * 0.25} Z" 
          fill="white" opacity="0.95"/>
  </g>
</svg>`;
}

console.log('🎨 Generating PWA icons...\n');

// Generate each size
sizes.forEach(size => {
  const filename = `icon-${size}x${size}.svg`;
  const filepath = path.join(iconsDir, filename);
  const svg = generateSVG(size);
  
  fs.writeFileSync(filepath, svg, 'utf8');
  console.log(`✓ Generated ${filename}`);
});

console.log('\n✅ All icons generated!\n');
console.log('📝 Note: These are SVG placeholders.');
console.log('   For production, convert to PNG using:');
console.log('   - Online tools: https://cloudconvert.com/svg-to-png');
console.log('   - Design software: Figma, Adobe Illustrator');
console.log('   - CLI tools: ImageMagick, Inkscape\n');
console.log('   Then replace the SVG files with PNG versions.\n');
