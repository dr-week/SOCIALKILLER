# Deploy SOCIALKILLER on Vercel

1. **Import Repo:** Go to [vercel.com/new](https://vercel.com/new) and import `dr-week/SOCIALKILLER`.
2. **Build Settings:** Vercel auto-detects `vercel.json` (`pnpm build` → `dist/`).
3. **Google Sign-In (Optional):** Add `VITE_GOOGLE_CLIENT_ID` in Vercel Project Settings → Environment Variables, and add your `https://<project>.vercel.app` URL to **Authorized JavaScript Origins** in Google Cloud Console.
