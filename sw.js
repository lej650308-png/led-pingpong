// LED 핑퐁 챌린지 - 오프라인 저장 (서비스 워커)
// 인터넷이 될 때 한 번 열면 게임 파일을 태블릿에 저장해 두고,
// 그 뒤에는 인터넷 없이도 같은 주소로 게임이 열립니다.
// 게임을 고친 뒤에는 아래 버전 숫자를 올려 주세요.
const CACHE = 'led-pingpong-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // 게임 화면: 인터넷이 되면 최신 버전을 받아 저장, 안 되면 저장해 둔 것 사용
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // 아이콘 등: 저장해 둔 것 먼저
  event.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
