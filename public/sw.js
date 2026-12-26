// 하나교회 앱(PWA) 서비스워커
// 원칙: 새로 배포한 화면이 늦게 보이는 일이 없도록 "화면(HTML)은 항상 인터넷에서 먼저" 받는다.
// - 페이지 이동: 인터넷 먼저, 끊겼을 때만 저장해 둔 첫 화면을 보여 줌
// - /assets/* (빌드 때 이름에 해시가 붙는 JS·CSS): 한 번 받으면 저장해 두고 재사용 (내용이 바뀌면 이름도 바뀜)
// - 그 밖의 것(API, CDN 사진·녹음·영상, 다른 사이트): 손대지 않음
// - 푸시 알림: 서버가 보낸 알림(새벽말씀 등)을 띄우고, 누르면 그 페이지를 엶

const VERSION = "v2";
const ASSET_CACHE = `hana-assets-${VERSION}`;
const PAGE_CACHE = `hana-pages-${VERSION}`;

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [ASSET_CACHE, PAGE_CACHE];
      const names = await caches.keys();
      await Promise.all(names.filter((n) => !keep.includes(n)).map((n) => caches.delete(n)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // API·CDN·카카오 등은 그대로

  // 페이지 이동 (주소창 이동, 링크로 새 페이지 열기)
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res.ok) {
            const cache = await caches.open(PAGE_CACHE);
            cache.put("/", res.clone()); // 끊겼을 때 보여 줄 첫 화면 (SPA라 모든 주소가 같은 index.html)
          }
          return res;
        } catch (e) {
          const cached = await caches.match("/");
          return cached || Response.error();
        }
      })()
    );
    return;
  }

  // 해시가 붙은 빌드 파일
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSET_CACHE);
        const cached = await cache.match(req);
        if (cached) return cached;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      })()
    );
  }
});

// ---------- 푸시 알림 ----------
// 서버(WebPushService)가 보내는 내용: { "title": "...", "body": "...", "url": "/sermon/123" }
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "하나교회";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      icon: "/icon-192.png",
      lang: "ko",
      tag: data.url || "hanachurch", // 같은 말씀 알림이 두 번 와도 하나로
      data: { url: data.url || "/" },
    })
  );
});

// 알림을 누르면: 이미 열린 하나교회 화면이 있으면 그 화면에서, 없으면 새로 열어서 해당 페이지로
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const w of wins) {
        if (new URL(w.url).origin === self.location.origin) {
          await w.focus();
          if ("navigate" in w) return w.navigate(target);
          return;
        }
      }
      return self.clients.openWindow(target);
    })()
  );
});
