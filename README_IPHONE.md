# Installing Fusion AMP on Your iPhone (PWA)

Safari requires **HTTPS** to install a Progressive Web App and enable live GPS.

## Option 1: Free Hosting (Fastest)
1. Unzip this folder.
2. Upload the contents to **Netlify Drop** (`https://app.netlify.com/drop`), **GitHub Pages**, or **Cloudflare Pages**.
3. Open the HTTPS link in **Safari** on your iPhone.
4. Tap the **Share** button → **Add to Home Screen** → **Add**.
5. Launch **Fusion AMP** from your Home Screen (runs full-screen with offline caching for the app shell, math, MGRS, and saved mission state).

## Notes
- Your desktop `icon.ico` has been converted/exported into `icon-192.png` and `icon-512.png` (or fallback generated icons).
- No `Cesium_Ion_Token.txt` secret is included in this bundle.
