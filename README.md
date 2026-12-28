# Utsav — India's Festival Calendar

GitHub- and Google AI Studio Build-ready package of the Utsav India festival calendar web app.

## Import into Google AI Studio

1. Create a new GitHub repository and push the contents of this folder to it:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Utsav India festival calendar"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. Open [Google AI Studio](https://aistudio.google.com/apps) in **Build** mode.
3. Click **+** (**Add files**) in the prompt box and choose **Import from GitHub**, then select your repository.

## Run locally

```bash
npm install
npm run dev
```

## Notes

- Static scripts, stylesheets, and image folders (`gallery/`, `days/`) live in `public/` so both `vite dev` and `vite build` (e.g., Cloud Run deployment) serve all assets without broken paths.
- `metadata.json` requests `geolocation` frame permission so the **Near me** filter works inside Google AI Studio's preview iframe.
