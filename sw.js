// Keeps the whole app on the iPhone. Name and list are filled in by build.mjs: every file with the start of its fingerprint.
const NAME = 'asmo-c4b34cf15db9', FILES = {"./app.webmanifest":"b9f591c1745f6370","./assets/anek-bangla-bengali-wght-normal-fF1wxCIt.woff2":"418c763509d64cf6","./assets/anek-bangla-latin-ext-wght-normal-dgFCsCY0.woff2":"4c123e2cfedc4bb6","./assets/anek-bangla-latin-wght-normal-SsiSBGyZ.woff2":"9d14431a2774254b","./assets/baloo-da-2-bengali-wght-normal-CMU5SuEh.woff2":"323d936108d831a6","./assets/baloo-da-2-latin-ext-wght-normal-C5hsd_PU.woff2":"cb8ddea8c03d0525","./assets/baloo-da-2-latin-wght-normal-DxYMBYBD.woff2":"074ed9c674c1b9c9","./assets/bricolage-grotesque-latin-ext-wght-normal-BzvOKk0a.woff2":"a64346ad14f79567","./assets/bricolage-grotesque-latin-wght-normal-CSj8YlpE.woff2":"183c5d98c55eca73","./assets/hanken-grotesk-latin-ext-wght-normal-Dg-wlmqe.woff2":"768af2923e0ab154","./assets/hanken-grotesk-latin-wght-normal-CaVRRdDk.woff2":"e9201eddf1d41d0b","./assets/index-CNmQACHj.js":"f343b2b443174de3","./assets/index-Dv7kx5tI.css":"7fd74d3b0ecb2183","./assets/main-DpyHFr6W.js":"42e7fc5e1f1a3b90","./assets/newsreader-latin-ext-opsz-italic-CSPGnFdO.woff2":"bb24f6648f75d909","./assets/newsreader-latin-opsz-italic-kJKFiXvB.woff2":"5dfcd10d24af8c82","./assets/noto-sans-bengali-bengali-wght-normal-DeF8kf4m.woff2":"4ccdc6269af75817","./assets/noto-sans-bengali-latin-ext-wght-normal-B4w0d5pX.woff2":"2270ecaab89cf255","./assets/noto-sans-bengali-latin-wght-normal-BEfni1Yl.woff2":"814167d71aec0f1c","./assets/noto-serif-bengali-bengali-wght-normal-BcjY7wpo.woff2":"8ae8a8ce3e7a0c15","./assets/noto-serif-bengali-latin-ext-wght-normal-B-gDo6cG.woff2":"b400a793b275ed48","./assets/noto-serif-bengali-latin-wght-normal-B_lKCcE1.woff2":"6b52f9bb0776f54a","./assets/nunito-latin-ext-wght-normal-CXYtwYOx.woff2":"2c8d792869818ecb","./assets/nunito-latin-wght-normal-BzFMHfZw.woff2":"ba344451eab25b21","./assets/schibsted-grotesk-latin-ext-wght-normal-hsMS0n0O.woff2":"ee9eeb232cc1fe79","./assets/schibsted-grotesk-latin-wght-normal-Bb8VGrTG.woff2":"4c8b93f431d462c6","./assets/source-serif-4-latin-ext-wght-normal-BVZ5su8S.woff2":"d10ccbbd0dc4ebae","./assets/source-serif-4-latin-wght-normal-DMe4EKeb.woff2":"382475f38242c52d","./assets/store-PqAw4Emb.js":"8dd84bd18fde6e3d","./assets/tiro-bangla-bengali-400-italic-BG92fJPO.woff":"484b27a6d68ca8ea","./assets/tiro-bangla-bengali-400-italic-BZMAxkjG.woff2":"a30206da9ede0849","./coin.svg":"96b56b77685c570b","./icon-180.png":"8261eccc78ba7151","./icon-512.png":"26067d029b1f7f55","./":"f7968c45ffe7b9dc"}
const wait = ms => new Promise(r => setTimeout(r, ms))
const print = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer()))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16)

/** Takes a file from an earlier version when it is the same, and otherwise from the internet, with a few tries. */
async function take(cache, file, want) {
  const old = await caches.match(file)
  if (old && (await print(old)) === want) { await cache.put(file, old); return }
  for (let i = 0; ; i++) {
    try {
      // The extra part of the address gets around older copies on the way here.
      const r = await fetch(`${file}?v=${want}`, { cache: 'no-store' })
      if (!r.ok || (await print(r)) !== want) throw new Error(`${file} is not complete`)
      await cache.put(file, r)
      return
    } catch (e) { if (i === 4) throw e; await wait(800 * (i + 1)) }
  }
}
// The new version only counts when every single file is here and right. What is already here stays for the next try.
self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(NAME), todo = Object.entries(FILES)
  await Promise.all([1, 2, 3, 4, 5, 6].map(async () => { for (let next; (next = todo.shift());) await take(cache, ...next) }))
})()))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(n => n.startsWith('asmo-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())))
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting() })
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(caches.open(NAME).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(hit => hit ?? fetch(e.request)))
})
