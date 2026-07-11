import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";
export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: "prompt", // we control the "update available" prompt ourselves (see src/components/PwaUpdatePrompt.tsx)
            injectRegister: null, // registered manually in src/main.tsx via virtual:pwa-register, so we can show our own UI on updates
            includeAssets: ["favicon.png", "apple-touch-icon.png"],
            manifest: {
                name: "Contrib",
                short_name: "Contrib",
                description: "Fill today's square — a GitHub-style contribution tracker for daily habits.",
                display: "standalone",
                orientation: "portrait",
                // Matches the app's AMOLED-black theme (see tailwind.config.ts `base` / `ember`)
                theme_color: "#000000",
                background_color: "#000000",
                start_url: "/",
                scope: "/",
                icons: [
                    { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
                    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
                    { src: "/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
                    { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
                ],
            },
            workbox: {
                // App-shell + static asset precaching, suitable for a productivity
                // app that should open instantly and work offline for anything
                // already visited. API calls (Supabase) are intentionally NOT
                // cached here — habit/contribution data must stay live and
                // consistent, not served stale from a cache.
                globPatterns: ["**/*.{js,css,html,woff2,png,svg,ico}"],
                // Falls back to the cached app shell (not offline.html) for
                // in-app navigation while offline — React Router then renders the
                // requested route from the shell, and React Query serves whatever
                // data it already has cached. offline.html is still precached
                // (see includeAssets) as a standalone page for the rare case the
                // shell itself was never successfully cached, but pointing
                // navigateFallback at it would mean every offline navigation shows
                // a dead-end message instead of the working, already-cached app.
                navigateFallback: "/index.html",
                navigateFallbackDenylist: [/^\/__/],
                runtimeCaching: [
                    {
                        // Google Fonts stylesheet
                        urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
                        handler: "StaleWhileRevalidate",
                        options: { cacheName: "google-fonts-stylesheets" },
                    },
                    {
                        // Google Fonts font files
                        urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
                        handler: "CacheFirst",
                        options: {
                            cacheName: "google-fonts-webfonts",
                            expiration: { maxEntries: 16, maxAgeSeconds: 60 * 60 * 24 * 365 },
                            cacheableResponse: { statuses: [0, 200] },
                        },
                    },
                ],
            },
            devOptions: {
                // Lets the service worker run under `vite dev` too, so PWA behavior
                // (install prompt, offline fallback) can be checked without a full
                // production build.
                enabled: true,
                type: "module",
            },
        }),
    ],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
});
