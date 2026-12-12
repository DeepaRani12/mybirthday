# Birthday Surprise

A playful React birthday journey with an optional, consent-first smile gallery and an Express/MongoDB API. The camera is requested only after the guest chooses **Allow and play**. Captures remain on the guest's device unless they explicitly choose to send them.

## Requirements

- Node.js 20 or later (use the current Node LTS) and npm
- MongoDB local instance or an Atlas database

## Run locally

1. In `server`, copy `.env.example` to `.env`, set `MONGO_URI`, `ADMIN_PASSWORD`, and a long random `JWT_SECRET`.
2. Install and start the API: `cd server && npm install && npm run dev`.
3. In another terminal, install and start the site: `cd client && npm install && npm run dev`.
4. Open the Vite URL (usually `http://localhost:5173`). Camera access works on localhost and HTTPS deployments.
5. Visit `/gallery-admin` and sign in with `ADMIN_PASSWORD` to view guest submissions.

Set `VITE_API_URL` in the client deployment to the API origin. Set `CLIENT_URL` on the server to the deployed client origin (comma-separated origins are supported).

## Deploy

- Deploy `client` to Vercel or Netlify with build command `npm run build`, output directory `dist`, and `VITE_API_URL` configured.
- Deploy `server` to Render or a similar Node host with `npm install` and `npm start`; configure all values from `.env.example` in the host's environment settings.
- Use MongoDB Atlas for `MONGO_URI` and allow the server's network access in Atlas.
- Render's free tier disk is ephemeral. Uploaded files can disappear after a restart or redeploy. Attach a persistent disk, run the server on a machine with persistent local storage, or change the upload flow to memory storage and forward files to Cloudinary or S3.

## Customise

Edit `client/src/config/birthday.js` to change the name, date, joke text, photos, quiz, and palette. Add images to `photos`; replace the friendly bio in `client/src/App.jsx` to add personal details. The page is designed to stay usable without camera permission or a backend, though wish persistence and sending photos need the server.

## Privacy and storage

Photo captures are JPEGs at up to 640 pixels wide and use IndexedDB when localStorage cannot accept the data. Photos persist on the guest's device until **Delete everything** is used. Uploading is a separate, confirmed action. The admin route is token protected; uploaded file serving also requires the admin token. The server deletes uploads older than 30 days once daily.

## Manual test checklist

- [ ] Allow camera; confirm the camera-on indicator and capture moments during play.
- [ ] Deny camera; confirm the games and finale still work.
- [ ] Refresh and confirm locally saved photos remain in the gallery.
- [ ] Fill localStorage and confirm IndexedDB fallback, then verify **Delete everything** clears both.
- [ ] Confirm sending photos asks for confirmation and succeeds against configured MongoDB/API.
- [ ] Submit a non-image or a file larger than 300 KB; confirm a clear rejection.
- [ ] Sign into `/gallery-admin`; confirm the admin view loads, images require auth, and deletion works.
- [ ] Check narrow mobile layout around 360px, tablet around 768px, and desktop around 1280px.
- [ ] Finish with camera enabled and disabled; verify the stream stops before the gallery reveal.
