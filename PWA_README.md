# PWA (Progressive Web App) Implementation

CampusConnect is now a fully installable Progressive Web App! Users can install it on their devices for a native app-like experience.

## ✨ Features Implemented

### 📱 Installability
- **Install Prompt**: Smart banner appears after 5 seconds (dismissible for 7 days)
- **Platform Support**: Works on Android, iOS, Windows, macOS, Linux
- **App Shortcuts**: Quick access to Complaints, Explore Campus, and Announcements
- **Standalone Mode**: Runs in its own window (no browser UI)

### 🔄 Offline Support
- **Service Worker**: Caches static assets for offline access
- **Network-First Strategy**: Always fetch fresh data when online
- **Fallback to Cache**: Shows cached content when offline
- **API Requests**: Not cached (always require network)

### 🔔 Update Notifications
- **Auto-Update Detection**: Checks for new versions every minute
- **Update Banner**: Prompts user to reload when update available
- **Seamless Updates**: One-click update without losing state

### 🎨 Visual Polish
- **Custom Icons**: 8 sizes (72px to 512px) with branded gradients
- **Theme Colors**: Matches CampusConnect blue branding
- **Splash Screens**: iOS splash screen support
- **Maskable Icons**: Adapts to Android adaptive icons

## 📦 Files Added

```
public/
├── manifest.json          # PWA manifest with app metadata
├── sw.js                  # Service worker for caching & offline
└── icons/
    ├── icon-72x72.svg     # Favicon & small icons
    ├── icon-96x96.svg     # App tile (small)
    ├── icon-128x128.svg
    ├── icon-144x144.svg
    ├── icon-152x152.svg
    ├── icon-192x192.svg   # Android install icon
    ├── icon-384x384.svg
    └── icon-512x512.svg   # High-res install icon

src/live/
├── usePWA.ts              # React hook for PWA functionality
├── PWAPrompt.tsx          # Install prompt component
└── pwa.css                # Styling for PWA UI elements

scripts/
└── generate-icons.mjs     # Icon generation script

index.html                 # Updated with PWA meta tags
```

## 🚀 How Users Install

### Android (Chrome/Edge)
1. Visit CampusConnect website
2. See "Install CampusConnect" banner at bottom
3. Tap **"Install App"**
4. App icon appears on home screen
5. Opens in standalone mode

### iOS (Safari)
1. Visit CampusConnect in Safari
2. Tap **Share** button (box with arrow)
3. Select **"Add to Home Screen"**
4. Tap **"Add"**
5. Icon appears on home screen

### Desktop (Chrome/Edge/Opera)
1. Visit CampusConnect
2. Click **Install** icon in address bar (or see banner)
3. Click **"Install"**
4. App opens in separate window
5. Added to Start Menu/Applications

### Desktop (Firefox)
Currently no install option in Firefox (they don't support PWA install yet)

## 🛠️ Development

### Testing PWA Locally

1. **Build the app**:
   ```bash
   npm run build
   npm run preview
   ```

2. **Open in browser**:
   - Chrome/Edge: Visit `http://localhost:4173`
   - Look for install icon in address bar
   - Or open DevTools > Application > Manifest

3. **Test offline**:
   - Open DevTools > Network
   - Check "Offline" checkbox
   - Refresh page - static assets should load from cache

### Testing Install Prompt

The install banner appears after **5 seconds** if:
- Not already installed
- Not dismissed in last 7 days
- Browser supports PWA installation
- Served over HTTPS (or localhost)

### Force Show Install Prompt

```javascript
// In browser console
localStorage.removeItem('pwa-install-dismissed')
location.reload()
```

### Clear Service Worker Cache

```javascript
// In browser console
navigator.serviceWorker.getRegistrations().then(regs => {
  regs.forEach(reg => reg.unregister())
})
caches.keys().then(names => {
  names.forEach(name => caches.delete(name))
})
location.reload()
```

## 🎨 Customizing Icons

The current icons are SVG placeholders. For production, replace with PNG:

### Option 1: Online Converter
1. Upload SVG to https://cloudconvert.com/svg-to-png
2. Set dimensions (192x192, 512x512, etc.)
3. Download PNG files
4. Replace in `public/icons/`

### Option 2: Design Tool
1. Open Figma/Illustrator
2. Create 512x512 artboard
3. Design icon (use brand colors: #2563eb, #38bdf8)
4. Export as PNG at multiple sizes:
   - 72, 96, 128, 144, 152, 192, 384, 512
5. Name as `icon-{size}x{size}.png`
6. Place in `public/icons/`

### Icon Design Guidelines
- **Safe Zone**: Keep important elements within 80% of canvas
- **Padding**: Leave 10% margin around edges
- **Background**: Use solid color or gradient (not transparent)
- **Contrast**: Ensure readability on both light and dark backgrounds
- **Maskable**: Android may crop to circular or rounded square

## 📊 Manifest Configuration

Edit `public/manifest.json` to customize:

```json
{
  "name": "Full app name (shows in install dialog)",
  "short_name": "Short name (shows under icon)",
  "description": "Appears in app info",
  "theme_color": "#38bdf8",         // Address bar color
  "background_color": "#060d1a",     // Splash screen background
  "display": "standalone",           // fullscreen | minimal-ui | browser
  "orientation": "portrait-primary"  // portrait | landscape | any
}
```

### Shortcuts

App shortcuts appear on long-press (Android) or right-click (desktop):

```json
"shortcuts": [
  {
    "name": "My Complaints",
    "url": "/student/my-complaints",
    "icons": [{"src": "/icons/icon-96x96.png", "sizes": "96x96"}]
  }
]
```

## 🔧 Service Worker Strategy

### Cache Strategy
- **Static Assets** (HTML, CSS, JS): Cache-first with background update
- **API Requests** (`/api/*`): Network-only (always fresh)
- **Images**: Runtime cache (fetched once, then cached)

### Cache Names
- `campusconnect-v1` - Static assets cache
- `campusconnect-runtime-v1` - Runtime/dynamic cache

### Update Strategy
1. New version deployed
2. Service worker detects update
3. Update banner appears
4. User clicks "Update Now"
5. New service worker activates
6. Page reloads with new version

## 📱 Testing on Real Devices

### Android
1. Deploy to Render (HTTPS required)
2. Open in Chrome on Android
3. Install banner should appear
4. Install and test offline

### iOS
1. Deploy to Render
2. Open in Safari on iPhone
3. Add to Home Screen
4. Test app launch from home screen

## 🐛 Troubleshooting

### Install Button Not Showing

**Check:**
- Must be HTTPS (or localhost)
- Manifest must be valid JSON
- Service worker must register successfully
- Icons must exist at specified paths
- Not already installed
- Browser supports PWA (Chrome, Edge, Opera, Samsung Internet)

**Debug:**
```
Chrome DevTools > Application > Manifest
  - Shows manifest errors
  - Shows install eligibility
  
Application > Service Workers
  - Shows SW status
  - Option to unregister
```

### App Not Working Offline

**Check:**
- Service worker registered
- Network tab shows (from ServiceWorker) for cached files
- API requests are not cached (expected)
- Cache names match in sw.js

### Update Not Working

**Check:**
- New sw.js deployed to server
- Cache name incremented (e.g., `v1` → `v2`)
- User dismissed update banner
- Browser cache cleared

## 🌐 Browser Support

| Feature | Chrome | Edge | Safari | Firefox | Opera |
|---------|--------|------|--------|---------|-------|
| Install | ✅ | ✅ | ✅* | ❌ | ✅ |
| Service Worker | ✅ | ✅ | ✅ | ✅ | ✅ |
| Offline Mode | ✅ | ✅ | ✅ | ✅ | ✅ |
| App Shortcuts | ✅ | ✅ | ❌ | ❌ | ✅ |
| Push Notifications | ✅ | ✅ | ❌** | ✅ | ✅ |

*iOS requires "Add to Home Screen" via Share menu  
**iOS 16.4+ supports notifications, but not via PWA

## 📈 Analytics

Track PWA usage:

```javascript
// Check if running as PWA
const isPWA = window.matchMedia('(display-mode: standalone)').matches

// Track installations
window.addEventListener('appinstalled', () => {
  // Send to analytics: User installed PWA
})

// Track install prompt results
// (Already logged in usePWA.ts)
```

## 🔐 Security Notes

- Service worker only works over HTTPS
- Manifest and icons must be same-origin
- Cross-origin requests require CORS headers
- Service worker has access to all site resources
- Review sw.js carefully before deployment

## 🚀 Deployment Checklist

- [ ] Icons generated and placed in `public/icons/`
- [ ] Convert SVG icons to PNG (recommended)
- [ ] Manifest.json configured with correct URLs
- [ ] Service worker tested in preview mode
- [ ] HTTPS enabled on production
- [ ] Tested install on Android
- [ ] Tested "Add to Home Screen" on iOS
- [ ] Tested offline functionality
- [ ] Tested update mechanism
- [ ] Analytics tracking added (optional)

## 📚 Resources

- [MDN PWA Guide](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [web.dev PWA](https://web.dev/progressive-web-apps/)
- [Manifest Generator](https://www.simicart.com/manifest-generator.html/)
- [Icon Generator](https://realfavicongenerator.net/)
- [PWA Builder](https://www.pwabuilder.com/)

---

**Made with ❤️ for Manav Rachna University**
