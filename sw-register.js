/* Service Worker 註冊與「有新版本」提示（Muse 研習簡報）
 *  - 部署新版後，已開著頁面的人會看到提示列，按「重新整理載入」才換版，不會無預警重新整理。
 *  - 兩個偵測來源：① 新 Service Worker 進入 waiting；② 讀 version.json 發現比目前頁面新。共用同一個提示與按鈕。
 *  - 版本閘門：只有「比目前頁面版本新」才提示（CDN 殘留舊檔、同版重建都不提示）；同一版本只提示一次。
 *  - 網址加 ?swdemo=1 可直接預覽提示列的樣子。 */
(function () {
  var params = new URLSearchParams(location.search);
  var meta = document.querySelector('meta[name="build-version"]');
  var APP_VERSION = meta ? meta.content : '';
  var DEV = !APP_VERSION || APP_VERSION.indexOf('__') === 0; // 本機沒蓋章＝開發版
  var DEMO = params.has('swdemo');
  var ACK_KEY = 'muse2026deck_update_ack';
  var RELOAD_KEY = 'muse2026deck_sw_reloaded';
  var SW_REG = null, UPDATING = false, announced = '', latest = '';
  var HAD_CONTROLLER = !!(navigator.serviceWorker && navigator.serviceWorker.controller); // 第一次安裝接管頁面不算新版

  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* 忽略 */ } }

  // 版本格式：2026.12.13-0905-abc1234（提交時間＋雜湊）。比較時間部分；較舊＝CDN 殘留，忽略。
  function stamp(v) { return String(v).replace(/-[0-9a-f]{7,}$/i, ''); }
  function isNewer(candidate, base) {
    if (!candidate || !base || candidate === base) return false;
    var a = stamp(candidate), b = stamp(base);
    return a !== b ? a > b : true;
  }

  function hardReload() {
    var u = new URL(location.href);
    u.searchParams.set('v', latest || String(Date.now()));
    location.replace(u.toString());
  }

  function applyUpdate() {
    if (UPDATING) return;
    UPDATING = true;
    ssSet(ACK_KEY, latest);
    var bar = document.getElementById('sw-update-bar');
    if (bar) bar.remove();
    if (SW_REG && SW_REG.waiting) {
      SW_REG.waiting.postMessage({ type: 'SKIP_WAITING' }); // → activate → controllerchange → 重新載入
      setTimeout(hardReload, 8000); // 保底：手機接管較慢時多等一下，仍沒換手才改用帶版本號的網址
    } else {
      hardReload();
    }
  }

  function injectCss() {
    if (document.getElementById('sw-update-css')) return;
    var s = document.createElement('style');
    s.id = 'sw-update-css';
    s.textContent =
      '#sw-update-bar{position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:12px;width:max-content;max-width:calc(100vw - 24px);' +
      'background:#FFFDF8;color:#4A3426;border:3px dashed #E3CBA5;border-radius:26px;padding:10px 12px 12px 14px;' +
      'box-shadow:0 6px 0 #E3CBA5,0 20px 40px -14px rgba(120,80,40,.45);font:500 16px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;animation:sw-in .35s ease-out}' +
      '#sw-update-bar .sw-ico{width:44px;height:44px;border-radius:50%;border:3px solid #fff;box-shadow:0 3px 0 #E3CBA5;flex:none;background:#FFE3C8}' +
      '#sw-update-bar .sw-msg{display:flex;flex-direction:column;line-height:1.35}' +
      '#sw-update-bar .sw-msg b{font:400 18px Huninn,"Noto Sans TC",sans-serif;letter-spacing:.5px}' +
      '#sw-update-bar .sw-msg small{font-size:14px;color:#7A6252}' +
      '#sw-update-bar button{cursor:pointer;font:700 16px "Noto Sans TC",sans-serif;border:0}' +
      '#sw-update-bar #sw-go{background:linear-gradient(180deg,#FF9575 0%,#EE6C4F 52%,#E0553A 100%);color:#fff;text-shadow:0 1px 0 rgba(120,30,10,.4);padding:10px 22px;min-height:46px;border-radius:999px;border:2px solid #C2421F;box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -4px 8px rgba(160,40,10,.28),0 5px 0 #A83617,0 8px 0 rgba(168,54,23,.25),0 14px 20px rgba(120,60,30,.28);transition:transform .14s cubic-bezier(.2,.8,.3,1.2),box-shadow .14s}' +
      '#sw-update-bar #sw-go:hover{transform:translateY(-2px);box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -4px 8px rgba(160,40,10,.28),0 7px 0 #A83617,0 10px 0 rgba(168,54,23,.22),0 20px 26px rgba(120,60,30,.32)}' +
      '#sw-update-bar #sw-go:active{transform:translateY(5px);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 0 0 #A83617,0 2px 6px rgba(120,60,30,.3)}' +
      '#sw-update-bar #sw-x{background:linear-gradient(180deg,#FFFFFF,#FFEBD8);color:#7A6252;width:44px;height:44px;font-size:18px;border-radius:50%;border:2px solid #E8654A;box-shadow:inset 0 2px 0 #fff,0 4px 0 #C2421F,0 7px 10px rgba(120,60,30,.2);transition:transform .14s cubic-bezier(.2,.8,.3,1.2),box-shadow .14s}' +
      '#sw-update-bar #sw-x:hover{transform:translateY(-2px);box-shadow:inset 0 2px 0 #fff,0 6px 0 #C2421F,0 12px 16px rgba(120,60,30,.26)}' +
      '#sw-update-bar #sw-x:active{transform:translateY(4px);box-shadow:inset 0 2px 0 #fff,0 0 0 #C2421F,0 2px 4px rgba(120,60,30,.25)}' +
      '#sw-go:focus-visible,#sw-x:focus-visible{outline:3px solid #2D7FF9;outline-offset:2px}' +
      '@keyframes sw-in{from{opacity:0;transform:translate(-50%,12px)}to{opacity:1;transform:translate(-50%,0)}}' +
      '@media(max-width:560px){#sw-update-bar{left:12px;right:12px;top:max(12px,env(safe-area-inset-top));transform:none;width:auto;display:grid;grid-template-columns:auto 1fr auto;grid-template-areas:"ico msg x" "go go go";gap:8px 10px;animation:none}' +
      '#sw-update-bar .sw-ico{grid-area:ico}#sw-update-bar .sw-msg{grid-area:msg}#sw-x{grid-area:x}#sw-go{grid-area:go;width:100%;min-height:48px}}' +
      '@media(prefers-reduced-motion:reduce){#sw-update-bar{animation:none}}' + 'html.reader-on #sw-update-bar{top:auto;bottom:max(14px,env(safe-area-inset-bottom))}';
    document.head.appendChild(s);
  }

  function showBar(version) {
    if (!DEMO && (DEV || !version || announced === version || ssGet(ACK_KEY) === version)) return;
    if (document.getElementById('sw-update-bar')) return;
    announced = version || announced;
    latest = version || latest;
    injectCss();
    var bar = document.createElement('div');
    bar.id = 'sw-update-bar';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.innerHTML =
      '<img class="sw-ico" src="favicon.svg" alt="">' +
      '<span class="sw-msg"><b>簡報有新版本</b><small>重新整理載入，就能看到最新內容</small></span>' +
      '<button type="button" id="sw-x" aria-label="關閉提示">✕</button>' +
      '<button type="button" id="sw-go">重新整理載入</button>';
    document.body.appendChild(bar);
    document.getElementById('sw-x').onclick = function () { bar.remove(); };
    document.getElementById('sw-go').onclick = applyUpdate; // 統一走 applyUpdate：點擊當下才查 waiting
  }

  if (DEMO) { if (document.body) showBar('demo'); else document.addEventListener('DOMContentLoaded', function () { showBar('demo'); }); }

  // 讀取任一 Service Worker 的版本；1.5 秒沒回應就當未知（寧可多提示，不擋真更新）
  function workerVersion(worker) {
    return new Promise(function (resolve) {
      try {
        var ch = new MessageChannel();
        var timer = setTimeout(function () { resolve(null); }, 1500);
        ch.port1.onmessage = function (e) { clearTimeout(timer); resolve(e.data && e.data.version ? e.data.version : null); };
        worker.postMessage({ type: 'GET_VERSION' }, [ch.port2]);
      } catch (e) { resolve(null); }
    });
  }
  function onWaiting(worker) {
    workerVersion(worker).then(function (v) {
      if (v && !DEV && !isNewer(v, APP_VERSION)) return; // 同版重建或較舊：不是新版，也不去動它
      showBar(v || latest || 'waiting');
    });
  }

  if (!('serviceWorker' in navigator)) return;
  if (DEV) {
    // 本機開發：清掉殘留的 Service Worker，避免快取干擾
    navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); });
    return;
  }
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;

  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
    SW_REG = reg;
    if (reg.waiting && navigator.serviceWorker.controller) onWaiting(reg.waiting);
    reg.addEventListener('updatefound', function () {
      var nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', function () {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) onWaiting(nw);
      });
    });
    setInterval(function () { reg.update().catch(function () {}); }, 600000);
  }).catch(function () { /* 不支援或被封鎖時，仍靠 version.json 提示 */ });

  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!HAD_CONTROLLER) { HAD_CONTROLLER = true; return; } // 第一次安裝＋clients.claim() 也會觸發，不能重新整理
    if (ssGet(RELOAD_KEY)) return;
    ssSet(RELOAD_KEY, '1');
    setTimeout(function () { try { sessionStorage.removeItem(RELOAD_KEY); } catch (e) { /* 忽略 */ } }, 4000);
    location.reload();
  });

  // 備胎：讀 version.json。發現較新版本時，先叫 Service Worker 去抓更新，再顯示同一個提示列
  var lastCheck = 0;
  function checkVersion() {
    if (Date.now() - lastCheck < 30000) return; // 最多每 30 秒查一次
    lastCheck = Date.now();
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !isNewer(d.version, APP_VERSION)) return;
        latest = d.version;
        if (SW_REG) SW_REG.update().catch(function () {});
        showBar(d.version);
      })
      .catch(function () { /* 離線時維持現狀 */ });
  }
  ['focus', 'online', 'pageshow'].forEach(function (ev) { window.addEventListener(ev, checkVersion); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') checkVersion(); });
  setTimeout(checkVersion, 6000);
  setInterval(checkVersion, 900000);
})();
