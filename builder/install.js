/* 「加到手機主畫面」功能（Muse 指令組合器）
 *  - 頁首下方一條提示：Android／電腦 Chrome 直接跳系統的安裝視窗，iPhone 與其他瀏覽器改顯示圖文步驟。
 *  - 在 LINE、Facebook 這類 App 內建瀏覽器開啟時，沒辦法加到主畫面，改提醒「先用瀏覽器開啟」並附複製網址。
 *  - 已經從主畫面開啟（standalone）就整個不顯示；按 ✕ 收起後 7 天內不再自動出現，頁尾的連結一直都在。
 *  - 網址加 ?installdemo=ios | android | line | desktop 可預覽各情況，不必換裝置。 */
(function () {
  'use strict';
  var PAGE_URL = 'https://cagoooo.github.io/muse-workshop/builder/';
  var KEY = 'muse_builder_install_dismiss';
  var DAYS = 7;
  var params = new URLSearchParams(location.search);
  var demo = params.get('installdemo');
  var deferred = window.__mbip || null; // head 裡的小腳本先接住的安裝事件

  function standalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  }
  if (standalone() && !demo) return;

  var ua = navigator.userAgent || '';
  function detect() {
    if (demo === 'ios') return { os: 'ios', inapp: false };
    if (demo === 'android') return { os: 'android', inapp: false };
    if (demo === 'line') return { os: 'ios', inapp: true };
    if (demo === 'desktop') return { os: 'desktop', inapp: false };
    var ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var android = /Android/.test(ua);
    var inapp = /Line\/|FBAN|FBAV|FB_IAB|Instagram|MicroMessenger|Messenger|; wv\)/i.test(ua);
    return { os: ios ? 'ios' : (android ? 'android' : 'desktop'), inapp: inapp };
  }
  var env = detect();
  var isMobile = env.os !== 'desktop';

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 忽略 */ } }
  function dismissed() {
    var t = parseInt(lsGet(KEY) || '0', 10);
    return t && Date.now() - t < DAYS * 86400000;
  }

  /* ---------- 樣式 ---------- */
  function injectCss() {
    var s = document.createElement('style');
    s.textContent =
      '.mi-strip{margin:14px 0 4px;display:flex;align-items:center;gap:14px;padding:12px 14px;background:var(--paper,#FFFDF8);border:3px dashed var(--stitch,#E3CBA5);border-radius:26px;box-shadow:0 5px 0 var(--stitch,#E3CBA5),0 14px 24px var(--shadow,rgba(120,80,40,.10));color:var(--ink,#4A3426)}' +
      '.mi-strip[hidden]{display:none}' +
      '.mi-ico{width:48px;height:48px;border-radius:14px;flex:none;background:#FFE3C8;border:3px solid #fff;box-shadow:0 3px 0 var(--stitch,#E3CBA5)}' +
      '.mi-txt{display:flex;flex-direction:column;line-height:1.35;min-width:0;flex:1}' +
      '.mi-txt b{font:400 19px var(--round,"Noto Sans TC",sans-serif);letter-spacing:.5px}' +
      '.mi-txt small{font-size:14px;color:var(--soft,#7A6252)}' +
      '.mi-go{cursor:pointer;border:0;min-height:48px;padding:8px 22px;border-radius:999px;background:var(--coral,#E8654A);color:#fff;font:400 18px var(--round,"Noto Sans TC",sans-serif);box-shadow:0 5px 0 var(--coral-d,#C2421F);transition:transform .12s,box-shadow .12s;white-space:nowrap}' +
      '.mi-go:hover{box-shadow:0 7px 0 var(--coral-d,#C2421F);transform:translateY(-1px)}.mi-go:active{transform:translateY(4px);box-shadow:0 1px 0 var(--coral-d,#C2421F)}' +
      '.mi-x{cursor:pointer;border:2px solid var(--stitch,#E3CBA5);background:#fff;color:var(--soft,#7A6252);width:44px;height:44px;border-radius:50%;font-size:17px;flex:none}' +
      '.mi-go:focus-visible,.mi-x:focus-visible,.mi-btn:focus-visible,.mi-close:focus-visible,.ft-link.mi-link:focus-visible{outline:3px solid #2D7FF9;outline-offset:2px}' +
      '.ft-link.mi-link{cursor:pointer;font-family:inherit;font-size:inherit}.ft-link.mi-link[hidden]{display:none}' +
      '.mi-back{position:fixed;inset:0;z-index:10000;background:rgba(74,52,38,.5);display:flex;align-items:flex-end;justify-content:center;padding:0;animation:mi-fade .2s ease-out}' +
      '.mi-back[hidden]{display:none}' +
      '.mi-sheet{position:relative;width:100%;max-width:520px;max-height:92vh;overflow:auto;background:var(--paper,#FFFDF8);border:3px dashed var(--stitch,#E3CBA5);border-bottom:0;border-radius:30px 30px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom));color:var(--ink,#4A3426);animation:mi-up .28s cubic-bezier(.2,.8,.3,1)}' +
      '.mi-sheet h2{text-wrap:balance;margin:0 44px 6px 0;font:400 24px var(--round,"Noto Sans TC",sans-serif);letter-spacing:.5px}' +
      '.mi-lead{margin:0 0 14px;color:var(--soft,#7A6252);font-size:15.5px;line-height:1.55}' +
      '.mi-close{position:absolute;top:14px;right:14px;cursor:pointer;border:2px solid var(--stitch,#E3CBA5);background:#fff;color:var(--soft,#7A6252);width:44px;height:44px;border-radius:50%;font-size:17px}' +
      '.mi-steps{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px;counter-reset:mi}' +
      '.mi-steps li{counter-increment:mi;display:flex;align-items:center;gap:12px;background:#fff;border:2px solid var(--stitch,#E3CBA5);border-radius:20px;padding:12px 14px;font-size:16px;line-height:1.45}' +
      '.mi-steps li::before{content:counter(mi);flex:none;width:34px;height:34px;border-radius:50%;background:var(--peach,#FFD9C7);display:grid;place-items:center;font:400 18px var(--round,"Noto Sans TC",sans-serif)}' +
      '.mi-steps svg{width:26px;height:26px;vertical-align:-7px;margin:0 2px;color:#2D7FF9}' +
      '.mi-steps b{font-weight:700}' +
      '.mi-note{margin:0 0 16px;font-size:14px;color:var(--soft,#7A6252);background:#FFF3D6;border-radius:16px;padding:10px 14px;line-height:1.55}' +
      '.mi-actions{display:flex;gap:10px;flex-wrap:wrap}' +
      '.mi-btn{cursor:pointer;border:0;min-height:48px;flex:1 1 140px;padding:8px 18px;border-radius:999px;background:#F1E4CC;color:var(--ink,#4A3426);box-shadow:0 5px 0 #D8C39B;font:400 17px var(--round,"Noto Sans TC",sans-serif)}' +
      '.mi-btn.main{background:var(--coral,#E8654A);color:#fff;box-shadow:0 5px 0 var(--coral-d,#C2421F)}' +
      '.mi-btn:active{transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.2)}' +
      '.mi-toast{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translate(-50%,20px);background:var(--ink,#4A3426);color:#FFF6EA;padding:10px 18px;border-radius:999px;font-size:15px;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;z-index:10001;max-width:92vw;text-align:center}' +
      '.mi-toast.show{opacity:1;transform:translate(-50%,0)}' +
      '@keyframes mi-fade{from{opacity:0}to{opacity:1}}@keyframes mi-up{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}' +
      '@media(min-width:600px){.mi-back{align-items:center}.mi-sheet{border-radius:30px;border-bottom:3px dashed var(--stitch,#E3CBA5);padding-bottom:22px}}' +
      '@media(max-width:560px){.mi-strip{display:grid;grid-template-columns:auto 1fr auto;grid-template-areas:"ico txt x" "go go go";gap:10px 12px;padding:12px 12px 14px;border-radius:24px}' +
      '.mi-ico{grid-area:ico;width:44px;height:44px}.mi-txt{grid-area:txt}.mi-txt b{font-size:18px}.mi-x{grid-area:x}.mi-go{grid-area:go;width:100%}}' +
      '@media(prefers-reduced-motion:reduce){.mi-back,.mi-sheet{animation:none}.mi-toast{transition:none}.mi-go{transition:none}}';
    document.head.appendChild(s);
  }

  /* ---------- 步驟內容 ---------- */
  var SVG_SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  var SVG_PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var SVG_DOTS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
  var SVG_INSTALL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="M12 7v5M10 10l2 2 2-2"/></svg>';

  function content() {
    if (env.inapp) {
      return {
        title: '先用瀏覽器打開再加入',
        lead: 'LINE、Facebook 這類 App 裡面的網頁，沒辦法加到主畫面，換成手機的瀏覽器打開就可以了',
        steps: [
          '點畫面角落的 <b>「⋯」</b> 或 <b>分享鈕</b> ' + SVG_SHARE,
          '選 <b>「用 Safari 開啟」</b>（iPhone）或 <b>「用其他瀏覽器開啟」</b>（Android）',
          '打開後，再按一次這裡的 <b>「加到主畫面」</b>'
        ],
        note: '找不到選項的話，可以按下面「複製網址」，再貼到 Safari 或 Chrome 的網址列',
        copy: true
      };
    }
    if (env.os === 'ios') {
      return {
        title: '加到 iPhone 主畫面',
        lead: 'iPad 也一樣，三個步驟，桌面就會多一個小絨的圖示，點一下就能開',
        steps: [
          '點瀏覽器的 <b>分享鈕</b> ' + SVG_SHARE + '（在畫面下方，或右上角）',
          '往下滑，點 <b>「加入主畫面」</b> ' + SVG_PLUS,
          '點右上角的 <b>「新增」</b>，完成！'
        ],
        note: '如果選單裡找不到「加入主畫面」，請改用 Safari 打開這個網頁再試一次'
      };
    }
    if (env.os === 'android') {
      return {
        title: '加到 Android 主畫面',
        lead: '三個步驟，桌面就會多一個小絨的圖示，點一下就能開',
        steps: [
          '點瀏覽器右上角的 <b>「⋮」</b> ' + SVG_DOTS,
          '點 <b>「加到主畫面」</b> 或 <b>「安裝應用程式」</b>',
          '在跳出的視窗按 <b>「安裝」</b> 或 <b>「新增」</b>'
        ],
        note: '建議用 Chrome 瀏覽器操作，步驟最簡單'
      };
    }
    return {
      title: '安裝到這台電腦',
      lead: '用 Chrome 或 Edge 打開，就能像 App 一樣從桌面或工作列開啟',
      steps: [
        '看網址列右側的 <b>安裝圖示</b> ' + SVG_INSTALL,
        '點一下，再按 <b>「安裝」</b>'
      ],
      note: '想放在手機上用的話，請用手機打開這個網頁，再按「加到主畫面」'
    };
  }

  /* ---------- 畫面元件 ---------- */
  var strip, back, toastEl, toastTimer, lastFocus;

  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'mi-toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  function copyUrl() {
    var done = function () { toast('已複製網址，貼到瀏覽器的網址列就能打開'); };
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = PAGE_URL; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast(PAGE_URL); }
      ta.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(PAGE_URL).then(done, fallback); else fallback();
  }

  function closeSheet() {
    if (!back || back.hidden) return;
    back.hidden = true;
    document.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function onKey(e) {
    if (e.key === 'Escape') { closeSheet(); return; }
    if (e.key !== 'Tab' || !back) return;
    var f = back.querySelectorAll('button:not([hidden])');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function openSheet() {
    var c = content();
    if (!back) {
      back = document.createElement('div');
      back.className = 'mi-back';
      back.hidden = true;
      back.addEventListener('click', function (e) { if (e.target === back) closeSheet(); });
      document.body.appendChild(back);
    }
    back.innerHTML =
      '<div class="mi-sheet" role="dialog" aria-modal="true" aria-labelledby="miT">' +
      '<button type="button" class="mi-close" aria-label="關閉">✕</button>' +
      '<h2 id="miT">' + c.title + '</h2><p class="mi-lead">' + c.lead + '</p>' +
      '<ol class="mi-steps">' + c.steps.map(function (s) { return '<li><span>' + s + '</span></li>'; }).join('') + '</ol>' +
      (c.note ? '<p class="mi-note">💡 ' + c.note + '</p>' : '') +
      '<div class="mi-actions">' + (c.copy ? '<button type="button" class="mi-btn" id="miCopy">複製網址</button>' : '') +
      '<button type="button" class="mi-btn main" id="miOk">我知道了</button></div></div>';
    back.querySelector('.mi-close').onclick = closeSheet;
    back.querySelector('#miOk').onclick = closeSheet;
    var cp = back.querySelector('#miCopy'); if (cp) cp.onclick = copyUrl;
    lastFocus = document.activeElement;
    back.hidden = false;
    document.addEventListener('keydown', onKey);
    back.querySelector('#miOk').focus();
  }

  function startInstall() {
    // 在 App 內建瀏覽器裡就算有安裝事件也不會成功，直接教怎麼換瀏覽器
    if (deferred && !env.inapp) {
      var ev = deferred; deferred = null; window.__mbip = null;
      ev.prompt();
      ev.userChoice.then(function (r) {
        if (r && r.outcome === 'accepted') { hideAll(); toast('已加到主畫面，之後點桌面的圖示就能開'); }
        else if (strip) { strip.hidden = false; }
      }).catch(function () {});
      return;
    }
    openSheet();
  }

  var footLink;
  function hideAll() {
    if (strip) strip.hidden = true;
    if (footLink) footLink.hidden = true;
  }

  function showStrip() {
    if (!strip || standalone() && !demo) return;
    if (!demo && dismissed()) return;
    strip.hidden = false;
  }

  function build() {
    injectCss();
    var wrap = document.querySelector('.wrap');
    strip = document.createElement('section');
    strip.className = 'mi-strip';
    strip.id = 'miStrip';
    strip.hidden = true;
    strip.setAttribute('aria-label', '加到手機主畫面');
    strip.innerHTML =
      '<img class="mi-ico" src="favicon.svg" alt="">' +
      '<div class="mi-txt"><b>' + (isMobile ? '加到手機主畫面' : '安裝到這台電腦') + '</b><small>' + (isMobile ? '下次點一下圖示就能開，像 App 一樣方便' : '從桌面或工作列一點就開，像 App 一樣方便') + '</small></div>' +
      '<button type="button" class="mi-x" aria-label="先不用，收起提示">✕</button>' +
      '<button type="button" class="mi-go">' + (isMobile ? '加到主畫面' : '安裝') + '</button>';
    if (wrap) wrap.appendChild(strip); else document.body.insertBefore(strip, document.body.firstChild);
    strip.querySelector('.mi-go').onclick = startInstall;
    strip.querySelector('.mi-x').onclick = function () {
      strip.hidden = true;
      lsSet(KEY, String(Date.now()));
      toast('提示收起來了，頁面最下面還找得到「加到主畫面」');
    };

    var links = document.querySelector('.ft-links');
    if (links) {
      footLink = document.createElement('button');
      footLink.type = 'button';
      footLink.className = 'ft-link mi-link';
      footLink.innerHTML = isMobile ? '📲 加到主畫面' : '📲 安裝成 App';
      footLink.onclick = startInstall;
      links.insertBefore(footLink, links.firstChild);
    }

    // 手機一律顯示；電腦只有瀏覽器真的允許安裝時才顯示
    if (isMobile || demo) showStrip();
    else if (deferred) showStrip();
    if (!isMobile && !deferred && !demo && footLink) footLink.hidden = true;
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e; window.__mbip = e;
    if (footLink) footLink.hidden = false;
    if (strip) showStrip();
  });
  window.addEventListener('appinstalled', function () {
    deferred = null; window.__mbip = null;
    hideAll();
    toast('已加到主畫面，之後點桌面的圖示就能開');
  });
  if (window.matchMedia) {
    var mq = window.matchMedia('(display-mode: standalone)');
    var onMq = function (e) { if (e.matches) hideAll(); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
