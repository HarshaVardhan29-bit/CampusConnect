# 📱 How to Install CampusConnect PWA

## ✅ Fixed Issues

**What was wrong:**
- Manifest and service worker files weren't being copied to the build output
- Icon paths were incorrect (looking for .png but we have .svg)

**What we fixed:**
- Updated `vite.config.ts` to explicitly copy public directory during build
- Changed icon paths in manifest from `/icons/icon-*.png` to `icons/icon-*.svg`
- Updated shortcuts to use correct SVG icon paths

## 🚀 After Deploy (Wait 2-3 Minutes)

Once Render finishes deploying commit `a034620`, the PWA will be installable.

---

## 📱 Installation Instructions

### Android (Chrome/Edge/Samsung Internet)

#### Option 1: Install Banner (Automatic)
1. Visit your deployed site
2. After 5 seconds, you'll see a banner at the bottom:
   ```
   📱 Install CampusConnect
   Add to your home screen for quick access and offline support
   
   [Maybe Later]  [Install App]
   ```
3. Tap **"Install App"**
4. Confirm installation
5. App icon appears on home screen

#### Option 2: Manual Install
1. Visit the site in Chrome
2. Tap the **⋮** (three dots) menu
3. Select **"Add to Home screen"** or **"Install app"**
4. Tap **"Install"**
5. App appears on home screen

### iOS (Safari)

**Note:** iOS doesn't support automatic install prompts. Users must manually add:

1. Open CampusConnect in **Safari** (not Chrome)
2. Tap the **Share** button (box with arrow pointing up)
3. Scroll down and tap **"Add to Home Screen"**
4. Edit name if desired
5. Tap **"Add"**
6. Icon appears on home screen

**Limitation:** iOS PWAs don't support:
- Push notifications (yet - coming in iOS 17.4+)
- Background sync
- Some advanced PWA features

### Desktop (Windows/Mac/Linux)

#### Chrome/Edge
1. Visit the site
2. Look for **install icon** (⊕ or ⬇) in the address bar (right side)
3. Click it
4. Click **"Install"**
5. App opens in standalone window
6. Added to:
   - Windows: Start Menu, Desktop, Taskbar
   - Mac: Applications folder, Dock
   - Linux: Applications menu

#### Manual (if icon doesn't appear)
1. Click **⋮** (three dots) → **"Install CampusConnect"**
2. Confirm installation

### Desktop (Firefox)
⚠️ Firefox doesn't support PWA installation on desktop yet.

---

## 🔍 How to Verify PWA is Working

### Check Manifest
1. Open DevTools (F12)
2. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Click **Manifest** in left sidebar
4. You should see:
   - Name: "CampusConnect - Manav Rachna University"
   - Icons: 8 icons listed
   - Start URL: "/"
   - Display: "standalone"

### Check Service Worker
1. Same **Application** tab
2. Click **Service Workers**
3. You should see:
   - Status: **activated and running**
   - Source: `sw.js`
   - Scope: `/`

### Check Installation Eligibility
1. Application tab → **Manifest**
2. Look at the top - should say:
   ```
   ✓ Installable
   ```
3. If not installable, errors will be listed (e.g., missing icons, invalid manifest)

### Test Offline Mode
1. Install the app
2. Open it
3. DevTools → Network tab
4. Check **Offline** checkbox
5. Refresh page
6. Static content should still load (from service worker cache)
7. API calls will fail (expected - dynamic data needs network)

---

## 🐛 Troubleshooting

### "Install" button doesn't appear

**Possible causes:**
1. **Not HTTPS** - PWA requires HTTPS (or localhost)
   - Check URL starts with `https://`
   
2. **Service worker failed to register**
   - Open DevTools → Console
   - Look for service worker errors
   - Check Application → Service Workers for error messages

3. **Manifest invalid**
   - Application → Manifest
   - Check for red error messages
   - Common: missing icon files, invalid JSON

4. **Already installed**
   - If you already installed it, the prompt won't show again
   - Uninstall first: Chrome Settings → Apps → CampusConnect → Uninstall

5. **Browser doesn't support PWA**
   - Firefox desktop: No PWA support
   - Safari iOS: Manual install only (no prompt)
   - Use Chrome/Edge on Android/Desktop

### Install banner shows but clicking does nothing

**Fix:**
1. Check browser console for errors
2. Try refreshing the page
3. Clear cache: DevTools → Application → Clear storage

### Icons not showing after install

**Causes:**
- Icon files missing or wrong path
- Icon format not supported (should be SVG or PNG)

**Check:**
1. Visit `https://your-app.onrender.com/icons/icon-192x192.svg`
2. Should display the icon
3. If 404, icons weren't copied during build

### Service worker not registering

**Check console for:**
- `Service Worker registered`
- If you see errors, common issues:
  - `sw.js` file missing (not copied during build)
  - Syntax errors in `sw.js`
  - HTTPS required (except localhost)

**Fix:**
1. Check `dist/sw.js` exists after build
2. Check `dist/manifest.json` exists
3. Rebuild: `npm run build`

### App installed but opens in browser, not standalone

**iOS Issue:**
- If you used Chrome on iOS to "install", it won't work
- Must use Safari → Share → Add to Home Screen

**Android/Desktop:**
- Check manifest `display` mode
- Should be `"standalone"` (not `"browser"`)

---

## ✨ PWA Features You'll Have

Once installed:

✅ **Home Screen Icon** - Quick access like a native app  
✅ **Standalone Window** - No browser UI, looks native  
✅ **Offline Loading** - Static content works offline  
✅ **Fast Loading** - Cached assets load instantly  
✅ **Install Prompt** - Smart banner after 5 seconds  
✅ **Auto Updates** - Detects new versions, prompts to update  
✅ **App Shortcuts** - Right-click icon for quick actions  
✅ **Splash Screen** - Branded loading screen (Android)  

---

## 📊 Testing Checklist

After deployment:

- [ ] Visit site on Android Chrome
- [ ] Wait 5 seconds - install banner appears
- [ ] Click "Install App" - succeeds
- [ ] App icon on home screen
- [ ] Open app - runs in standalone mode (no browser UI)
- [ ] Check offline mode - static content loads
- [ ] Visit site on iOS Safari
- [ ] Add to Home Screen manually
- [ ] App opens from home screen
- [ ] Visit site on Desktop Chrome
- [ ] Install icon appears in address bar
- [ ] Install succeeds
- [ ] App in Start Menu/Applications

---

## 🎯 Expected Timeline

1. **Deploy completes** - 2-3 minutes after push
2. **Visit site** - Should work immediately
3. **Install banner** - Appears after 5 seconds (first visit)
4. **Installation** - Takes 1-2 seconds
5. **First launch** - Opens instantly

---

## 💡 Tips for Users

**Share these with your users:**

1. **Install the app** for faster access and offline support
2. **Allow notifications** (future feature) to get instant updates
3. **Keep installed** - Updates happen automatically
4. **Works offline** - View cached pages when offline
5. **Uninstall anytime** - Just like any other app

---

## 📞 Still Not Working?

If PWA still doesn't install after trying everything:

1. **Share the exact error** from browser console
2. **Check Render build logs** - look for "copied public directory"
3. **Verify files exist**:
   - `https://your-app.onrender.com/manifest.json` (should load)
   - `https://your-app.onrender.com/sw.js` (should load)
   - `https://your-app.onrender.com/icons/icon-192x192.svg` (should load)

If any of those URLs return 404, the build didn't copy the files correctly.
