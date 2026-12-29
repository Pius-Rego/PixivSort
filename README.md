# PixivSort

**Sort Pixiv by popularity without Premium.** PixivSort is a free, open-source Manifest V3 **Chrome extension** and **mobile userscript** that lets you browse **most popular** and **most bookmarked** illustrations, manga, and Ugoira on Pixiv tag pages using `users入り` bookmark tiers.

## Features

- **Popular mode (free alternative to Sort by popularity)**: Sorts illustrations and manga by Pixiv `users入り` bookmark tiers (`100000+` down to `50+`) with automatic spaced-tag fallback for character tags and recommendation-based fallback when `users入り` tags aren't available.
- **Most bookmarked tiers**: Filter artworks directly by bookmark count (`All`, `10000+`, `5000+`, `1000+`, `500+`, `100+`, `50+`) with instant switching between **Popular** and **Bookmarked** views.
- **Non-destructive toggle**: Click an active **Popular** or **Bookmarked** button again to return to Pixiv's normal tab without reloading.
- **Pixiv-style pagination**: Loads 60 artworks per page with progressive batch fetching beyond the 1,000-artwork limit.
- **Real-time bookmarking**: Displays live liked/bookmarked heart state and lets you add or remove Pixiv bookmarks directly from the grid.
- **Multi-page & Ugoira badges**: Shows accurate page-count badges for multi-image posts and play icons for Ugoira animations.
- **Search option & reload persistence**: Respects Pixiv Search option filters (`All ages`, `R-18`, AI filter, etc.), remembers your active tab and bookmark tier across reloads, and caches recent results in `sessionStorage` for faster reloads.

## Installation

### Desktop (Chrome Extension)

1. Clone or download this repository (or grab the latest `.zip` from **Releases**).
2. Open `chrome://extensions` in Chrome (or any Chromium browser such as Brave or Edge).
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the `PixivSort` folder.

### Mobile & Any Browser (Userscript)

Works on **iPhone/iPad**, **Android**, and desktop browsers via [`pixivsort.user.js`](./pixivsort.user.js) (includes a compact mobile toggle bar and swipeable bookmark-tier pills):

- **iPhone / iPad (Safari)**: Install the free **Userscripts** app from the App Store, enable it in *Settings → Safari → Extensions*, open [`pixivsort.user.js`](./pixivsort.user.js) → tap **Raw** → **Install**.
- **Android (Firefox / Kiwi / Edge)**: Install **Tampermonkey** or **Violentmonkey**, open [`pixivsort.user.js`](./pixivsort.user.js) → tap **Raw** to install in one tap.

## Usage

- **Orange button**: `users入り` bookmark-tier results are available.
- **Blue button**: Alternative popular/recommendation results are available.
- **Default (uncolored) button**: No popular results found for the current tag/filters.
- Works on Pixiv **Illustrations**, **Manga**, and **Artworks** tag search pages.

## How It Works

PixivSort does not unlock Pixiv's official Premium sort endpoint. Instead, it queries Pixiv's `users入り` milestone tags (applied to works passing specific bookmark thresholds) and falls back to Pixiv's built-in popular previews and recommendation graph when needed—making it a fast, free way to view the most popular artworks on Pixiv without Premium.
