# PWA Deployment Guide for Tap Battle Rewards

## Prerequisites

1. **Create PWA Icons**
   - Follow the guide in `public/pwa-icons-guide.md`
   - Required icons:
     - `pwa-192x192.png`
     - `pwa-512x512.png`
     - `apple-touch-icon.png`
     - `favicon.ico`
     - `masked-icon.svg`

2. **Configure Ad Networks**
   - Replace `ca-pub-XXXXXXXXXXXXXXXX` in `AdBanner.tsx` with your actual AdSense Publisher ID
   - Replace ad slot IDs with your actual ad slots
   - For Adsterra, integrate their script in `index.html`

## Build for Production

```bash
# Build the application
pnpm build

# Preview the production build
pnpm serve
```

The build will be in `dist/public/` directory.

## PWA Features Enabled

### Offline Support
- Service Worker automatically caches:
  - All JavaScript, CSS, HTML files
  - Images and assets
  - Google Fonts (cached for 1 year)
  - Firebase Firestore requests (NetworkFirst strategy)

### Installability
- App can be installed on mobile devices
- Works as standalone app
- Theme color: #0a0618 (dark purple)
- Portrait orientation optimized

### Auto-Update
- Service Worker checks for updates automatically
- New version downloads in background
- Updates apply on next page reload

## Ad Integration

### Using AdBanner Component

```tsx
import { AdBanner } from "@/components/ads/AdBanner";

function GamePage() {
  return (
    <div>
      {/* Banner ad at top */}
      <AdBanner 
        slot="your-banner-slot-id"
        width="320"
        height="50"
        className="my-4"
      />
      
      {/* Game content */}
      <GameContent />
      
      {/* Banner ad at bottom */}
      <AdBanner 
        slot="your-banner-slot-id-2"
        width="320"
        height="50"
        className="my-4"
      />
    </div>
  );
}
```

### Using Rewarded Ads

```tsx
import { useRewardedAd } from "@/hooks/useRewardedAd";

function RewardButton() {
  const { showRewardedAd, isAdLoading, isAdReady } = useRewardedAd();

  const handleWatchAd = async () => {
    await showRewardedAd({
      onReward: (reward) => {
        console.log("Reward granted:", reward);
        // Add coins to player
        // Example: addCoins(reward.amount);
      },
      onError: (error) => {
        console.error("Ad failed:", error);
        // Show error message to user
      },
      onAdClosed: () => {
        console.log("Ad closed");
        // Resume game
      },
    });
  };

  return (
    <button 
      onClick={handleWatchAd}
      disabled={isAdLoading}
    >
      {isAdLoading ? "Loading..." : "Watch Ad for 100 Coins"}
    </button>
  );
}
```

### Using Direct triggerRewardedAd Function

```tsx
import { triggerRewardedAd } from "@/hooks/useRewardedAd";

async function handleReward() {
  const success = await triggerRewardedAd({
    onReward: (reward) => {
      // Grant reward
    },
    onError: (error) => {
      // Handle error
    },
  });
  
  if (success) {
    // Reward granted
  }
}
```

## Deployment Options

### 1. Netlify (Recommended)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist/public
```

Or connect your Git repository to Netlify:
- Build command: `pnpm build`
- Publish directory: `dist/public`

### 2. Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

Or connect your Git repository to Vercel:
- Build command: `pnpm build`
- Output directory: `dist/public`

### 3. GitHub Pages

```bash
# Install gh-pages
pnpm add -D gh-pages

# Deploy
pnpm build
pnpm gh-pages -d dist/public
```

Update `vite.config.ts` base path:
```ts
base: "/your-repo-name/",
```

### 4. Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Initialize
firebase init hosting

# Deploy
firebase deploy
```

Configure `firebase.json`:
```json
{
  "hosting": {
    "public": "dist/public",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

## Performance Optimization

The build is already optimized with:
- **Code splitting**: Vendor, Firebase, and Radix UI chunks
- **Minification**: Terser with console/drop_debugger removal
- **Tree shaking**: Unused code removed
- **Asset optimization**: Images and fonts cached

### Additional Optimization Tips

1. **Lazy load components**
```tsx
const LazyComponent = lazy(() => import("./HeavyComponent"));
```

2. **Use React.memo for expensive components**
```tsx
const MemoizedComponent = React.memo(Component);
```

3. **Optimize images**
   - Use WebP format
   - Compress images before adding
   - Use responsive images

4. **Enable compression on server**
   - Enable gzip/brotli compression
   - Set proper cache headers

## Testing PWA

### Chrome DevTools
1. Open DevTools (F12)
2. Go to "Application" tab
3. Check "Service Workers" section
4. Verify service worker is registered
5. Check "Manifest" section for PWA manifest

### Mobile Testing
1. Open app in Chrome on Android
2. Tap "Add to Home Screen"
3. Verify app installs and opens as standalone
4. Test offline by turning off WiFi

### Lighthouse Audit
1. Open DevTools
2. Go to "Lighthouse" tab
3. Run "Progressive Web App" audit
4. Aim for score > 90

## Troubleshooting

### Service Worker Not Registering
- Check browser console for errors
- Verify HTTPS is enabled (required for PWA)
- Clear site data and reload

### Ads Not Showing
- Verify AdSense Publisher ID is correct
- Check ad blocker is disabled
- Wait 24-48 hours for AdSense approval
- Test with test ad units

### Build Errors
- Clear node_modules: `rm -rf node_modules && pnpm install`
- Clear Vite cache: `rm -rf .vite`
- Check TypeScript errors: `pnpm typecheck`

### Offline Not Working
- Verify service worker is registered
- Check cache in DevTools > Application > Storage
- Ensure files are in globPatterns in vite.config.ts

## Security Considerations

1. **HTTPS Required**
   - PWA only works over HTTPS
   - Use Let's Encrypt for free SSL

2. **Content Security Policy**
   - Add CSP headers to prevent XSS
   - Allow ad network domains

3. **Ad Safety**
   - Don't incentivize ad clicking
   - Follow ad network policies
   - Don't block gameplay with ads

## Maintenance

### Regular Updates
- Update dependencies: `pnpm update`
- Check for PWA plugin updates
- Monitor ad revenue and performance

### Analytics
- Add Google Analytics or Firebase Analytics
- Track PWA install rate
- Monitor ad performance

## Support

For issues:
- Check vite-plugin-pwa documentation: https://vite-pwa-plugin.netlify.app/
- AdSense support: https://support.google.com/adsense/
- PWA best practices: https://web.dev/progressive-web-apps/
