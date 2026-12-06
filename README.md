# Lithuania TV 🇱🇹

Lietuvos televizijos ir radijo kanalų peržiūra naršyklėje. Kanalai (LRT ir kiti vieši srautai) groja per HLS (`hls.js`).

## Kaip paleisti

Reikia tik frontend'o — backend'o ir MongoDB **nebereikia** (kanalai įdėti tiesiai į `frontend/src/App.js`).

```bash
cd frontend
yarn install     # arba: npm install
yarn start       # atsidarys http://localhost:3000
```

Paruošti statinei svetainei (pvz., GitHub Pages ar Nova Studio):

```bash
cd frontend
yarn build       # rezultatas: frontend/build/
```

## Kaip pridėti/keisti kanalus

Redaguok sąrašą `CHANNELS` faile `frontend/src/App.js` — kiekvienas kanalas turi `name`, `icon`, `desc` ir `url` (HLS `.m3u8` adresas).

## Pastabos

- Dalis kanalų gali neveikti dėl transliuotojų apribojimų: **geoblokas** (veikia tik iš Lietuvos), **CORS** arba **DRM**. Tai transliuotojų, ne šios programos apribojimai.
- LRT srautai yra vieši ir nemokami. Komerciniai kanalai (LNK, TV3 ir pan.) dažnai su DRM/geoblokais ir gali negroti naršyklėje.
- `hls.js` kraunamas iš CDN (`frontend/public/index.html`), tad reikia interneto.

## Senas backend

`backend/` (FastAPI + MongoDB) paliktas tik kaip pavyzdys — aplikacijai jis nebūtinas.
