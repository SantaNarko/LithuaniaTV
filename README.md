# Lithuania TV 🇱🇹

Watch Lithuanian TV channels and listen to Lithuanian radio in your browser — no sign-up, no ads, no backend.

The app plays public live streams (HLS) with [hls.js](https://github.com/video-dev/hls.js). The interface is in English, or in Lithuanian if your browser language is Lithuanian.


## Download

**[⬇ Download LithuaniaTV.html](../../releases/latest/download/LithuaniaTV.html)** — open it in any browser (Windows, Mac, Linux or phone). Nothing to install.

## Channels

| TV | Radio |
|---|---|
| LRT televizija | LRT Radijas |
| LRT Plius | LRT Klasika |
| LRT Lituanica | LRT Opus |
| Delfi TV | Power Hit Radio |
| Lietuvos Rytas TV | 10 FM |
| M-1 | |

## New in 1.1

- ★ **Favourites** at the top of the list
- **Add your own channel** (any .m3u8 or MP3 stream link)
- **Picture in picture** and **full screen** buttons
- **Sleep timer**: 15, 30, 60 or 90 minutes
- **Keyboard**: ↑ ↓ change channel, Space pause, M mute, F full screen, P picture in picture, 1–9 quick pick
- Remembers the last channel and your volume

## Quick start

**Easiest:** open [`standalone/index.html`](standalone/index.html) in any browser. It is a single file with everything inside.

**React app:**

```bash
cd frontend
yarn install      # or: npm install
yarn start        # opens http://localhost:3000
```

Build a static website (GitHub Pages, Netlify, any web host):

```bash
cd frontend
yarn build        # output: frontend/build/
```

## Add or change channels

Edit the `CHANNELS` list in `frontend/src/App.js` (and in `standalone/index.html` if you use it). Each channel has a `name`, `icon`, `desc` and `url` (an HLS `.m3u8` address). Add `mp3: true` for a plain MP3/AAC radio stream. LRT channels use `lrt: 'LTV1'` (or `LTV2`, `WORLD`, `LR`, `Klasika`, `Opus`) instead of a fixed `url`: the app asks LRT's public service for a fresh stream link every time, because LRT TV links are signed and expire.

## Good to know

- Some channels may not play because of **broadcaster restrictions**: geo-blocking (Lithuania only), CORS or DRM. This is a limit set by the broadcaster, not by this app.
- LRT streams are public and free. LRT Plius may be limited to viewers in Lithuania. Commercial channels often use DRM or geo-blocking.
- `hls.js` is loaded from a CDN, so an internet connection is needed.
- `backend/` (FastAPI + MongoDB) is an old demo and is not needed to run the app.

## Disclaimer

This is an unofficial, non-commercial project. It does not host or re-broadcast any video: it only links to streams that the broadcasters publish themselves. All channel names, logos and content belong to their respective owners (LRT, Delfi, Lietuvos rytas, M-1, Power Hit Radio and others).

## License

The code is released under the [MIT License](LICENSE).
