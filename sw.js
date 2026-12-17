/* 냉장고 털어 수라간 · PWA 서비스 워커 (v1)
 *
 *  - install : 앱 껍데기(index.html, manifest, 아이콘)를 먼저 캐시하고 바로 활성화
 *  - activate: 예전 캐시 정리 후, 조리 사진(img/*)을 백그라운드에서 하나씩 미리 캐시
 *  - navigate: 네트워크 우선(최신 index.html), 오프라인이면 캐시된 index.html
 *  - 같은 출처 자산 : 캐시 우선 + 뒤에서 갱신
 *  - 웹폰트 CDN   : 캐시 우선 + 뒤에서 갱신
 */
const VERSION = 'v1';
const CORE_CACHE = 'suragan-core-' + VERSION;
const ASSET_CACHE = 'suragan-assets-' + VERSION;
const FONT_CACHE = 'suragan-fonts-' + VERSION;
const KEEP_CACHES = [CORE_CACHE, ASSET_CACHE, FONT_CACHE];

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

const IMG_ASSETS = [
  './img/atlas_1.jpg',
  './img/atlas_2.jpg',
  './img/atlas_3.jpg',
  './img/atlas_4.jpg',
  './img/atlas_5.jpg',
  './img/atlas_6.jpg',
  './img/dish_beef_jeongol.jpg',
  './img/dish_beef_radish_soup.jpg',
  './img/dish_beef_seaweed_soup.jpg',
  './img/dish_beef_steak.jpg',
  './img/dish_beoseot_bokkeum.jpg',
  './img/dish_bossam.jpg',
  './img/dish_budae.jpg',
  './img/dish_bulgogi.jpg',
  './img/dish_chadol_buchu.jpg',
  './img/dish_chadol_sukju.jpg',
  './img/dish_chicken_breast.jpg',
  './img/dish_chicken_galbi.jpg',
  './img/dish_chicken_jangjorim.jpg',
  './img/dish_chicken_leg_gui.jpg',
  './img/dish_chicken_mayo.jpg',
  './img/dish_chicken_wing.jpg',
  './img/dish_chop_steak.jpg',
  './img/dish_dakbokkeum.jpg',
  './img/dish_dakgangjeong.jpg',
  './img/dish_doenjang.jpg',
  './img/dish_dubu_kimchi.jpg',
  './img/dish_eomuk_gimmari.jpg',
  './img/dish_eomuk_tang.jpg',
  './img/dish_galchi.jpg',
  './img/dish_gamja_jeon.jpg',
  './img/dish_gochujang_jjigae.jpg',
  './img/dish_grilled_fish.jpg',
  './img/dish_gyeran_jangjorim.jpg',
  './img/dish_gyeranmari.jpg',
  './img/dish_hobak_jeon.jpg',
  './img/dish_jeyuk.jpg',
  './img/dish_jjimdak.jpg',
  './img/dish_kimchi_jeon.jpg',
  './img/dish_kimchi_stew.jpg',
  './img/dish_kimchi_sujebi.jpg',
  './img/dish_kongnamul_bulgogi.jpg',
  './img/dish_kongnamul_guk.jpg',
  './img/dish_mackerel_braised.jpg',
  './img/dish_mapadubu.jpg',
  './img/dish_mukeunji_dak.jpg',
  './img/dish_mukeunji_jjim.jpg',
  './img/dish_pork_bulgogi.jpg',
  './img/dish_roast_pork.jpg',
  './img/dish_samchi.jpg',
  './img/dish_samgyeop_gui.jpg',
  './img/dish_spam_bokkeum.jpg',
  './img/dish_squid.jpg',
  './img/dish_squid_soup.jpg',
  './img/dish_sundubu.jpg',
  './img/dish_tangsuyuk.jpg',
  './img/dish_tteokgalbi.jpg',
  './img/dish_yangnyeom_chicken.jpg',
  './img/dish_yukgaejang.jpg',
  './img/dish_yukjeon.jpg',
  './img/step_airfryer.jpg',
  './img/step_boil_stew.jpg',
  './img/step_chop_veg.jpg',
  './img/step_fry_pan.jpg',
  './img/step_grill_fish.jpg',
  './img/step_marinate.jpg',
  './img/step_plate.jpg',
  './img/step_sear_pork.jpg',
  './img/step_simmer_braise.jpg',
  './img/step_stirfry.jpg'
];

const FONT_ORIGINS = [
  'https://fonts.googleapis.com',
  'https://fonts.gstatic.com',
  'https://cdn.jsdelivr.net'
];

/* ---------- install ---------- */
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CORE_CACHE)
      .then(function (cache) { return cache.addAll(CORE_ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

/* ---------- activate ---------- */
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys.filter(function (k) { return KEEP_CACHES.indexOf(k) === -1; })
              .map(function (k) { return caches.delete(k); })
        );
      })
      .then(function () { return self.clients.claim(); })
      .then(warmImages)
  );
});

/* 조리 사진을 조금씩 나눠 미리 받아 둔다.
   실패한 사진은 그냥 넘어가고, 실제로 볼 때 일반 fetch 경로가 다시 캐시한다. */
function warmImages() {
  return caches.open(ASSET_CACHE).then(function (cache) {
    var i = 0;
    function next() {
      if (i >= IMG_ASSETS.length) return Promise.resolve();
      var url = IMG_ASSETS[i++];
      return cache.match(url).then(function (hit) {
        if (hit) return next();
        return fetch(url).then(function (res) {
          if (res && res.ok) return cache.put(url, res);
        }).catch(function () {}).then(next);
      });
    }
    return next();
  });
}

/* 캐시 우선 + 뒤에서 갱신 (stale-while-revalidate) */
function cacheFirstThenUpdate(event, cacheName) {
  var req = event.request;
  return caches.open(cacheName).then(function (cache) {
    return cache.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
        return res;
      }).catch(function () { return hit; });
      if (hit) {
        try { event.waitUntil(net.catch(function () {})); } catch (e) {}
        return hit;
      }
      return net;
    });
  });
}

/* ---------- fetch ---------- */
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  /* 1) 페이지 이동: 네트워크 우선, 오프라인이면 캐시된 index.html */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          var saved = caches.open(CORE_CACHE).then(function (c) { return c.put('./index.html', copy); }).catch(function () {});
          try { event.waitUntil(saved); } catch (e) {}
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (hit) {
          return hit || caches.match('./');
        });
      })
    );
    return;
  }

  /* 2) 웹폰트 CDN */
  if (FONT_ORIGINS.indexOf(url.origin) !== -1) {
    event.respondWith(cacheFirstThenUpdate(event, FONT_CACHE));
    return;
  }

  /* 3) 같은 출처의 정적 자산 (사진·아이콘·매니페스트 등) */
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then(function (hit) {
        return hit || cacheFirstThenUpdate(event, ASSET_CACHE);
      })
    );
  }
});
