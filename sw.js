/* ==========================================================================
   Chirayu Admin PWA Service Worker (Minimal Installability Support)
   ========================================================================== */

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Always let network handle dynamic API, Supabase, and live local updates
  if (event.request.method !== 'GET') return;
});
