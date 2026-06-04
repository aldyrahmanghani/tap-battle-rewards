# PWA Icons Guide

You need to create the following PWA icons in the `public/` directory:

## Required Icons:
1. **pwa-192x192.png** - 192x192 pixels (for Android devices)
2. **pwa-512x512.png** - 512x512 pixels (for high-resolution devices)
3. **apple-touch-icon.png** - 180x180 pixels (for iOS devices)
4. **favicon.ico** - 32x32 or 48x48 pixels (browser tab icon)
5. **masked-icon.svg** - SVG with transparent background (for adaptive icons)

## Icon Design Guidelines:
- Use your game logo or a simplified version
- Background color: #0a0618 (dark purple/black from your theme)
- Keep it simple and recognizable at small sizes
- Use high contrast for visibility
- For SVG icons, use a monochrome design with transparency

## How to Create Icons:
1. Use tools like:
   - https://realfavicongenerator.net/ (generates all sizes)
   - https://www.favicon-generator.org/
   - Figma, Photoshop, or any design tool

2. Upload your logo and download the generated icons
3. Place them in the `public/` directory

## Temporary Solution:
For testing, you can use placeholder icons:
- Create simple colored squares with your game initials
- Use online icon generators with default settings
- The app will still work without icons, just won't look professional

## After Creating Icons:
Update the icon paths in `vite.config.ts` if you use different filenames.
