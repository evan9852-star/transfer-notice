// 모든 페이지 공통 테마: 메뉴 줄 오른쪽 버튼으로 밝게/어둡게, 이 사이트 전체에 저장
(function () {
  var KEY = 'siteTheme', root = document.documentElement;
  var curScript = document.currentScript;
  var themeBase = (curScript && curScript.src) ? curScript.src.replace(/[^/]*$/, '') : '';
  function injectUpgradeCss() {
    var head = document.head || root;
    if (!head) return;
    if (!document.querySelector('link[href*="pretendard"]')) {
      var pf = document.createElement('link');
      pf.rel = 'stylesheet';
      pf.href = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';
      head.appendChild(pf);
    }
    if (!document.querySelector('link[data-ui-upgrade]')) {
      var lk = document.createElement('link');
      lk.rel = 'stylesheet';
      lk.setAttribute('data-ui-upgrade', '1');
      lk.href = (themeBase ? themeBase + 'ui-upgrade.css' : 'ui-upgrade.css') + '?v=20270101';
      head.appendChild(lk);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectUpgradeCss); else injectUpgradeCss();
  function get() { try { return localStorage.getItem(KEY) || localStorage.getItem('activityTheme') || ''; } catch (e) { return ''; } }
  function isDark(t) { return t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches; }
  function apply(t) { if (t) root.setAttribute('data-theme', t); else root.removeAttribute('data-theme'); }
  apply(get());
  function mount() {
    var nav = document.querySelector('nav.apps'); if (!nav || nav.querySelector('.theme-btn')) return;
    var link = nav.querySelector('a:not([aria-current])') || nav.querySelector('a');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'theme-btn';
    if (link) { var cs = getComputedStyle(link); ['padding', 'borderRadius', 'border', 'background', 'color', 'fontSize', 'fontFamily', 'lineHeight'].forEach(function (p) { b.style[p] = cs[p]; }); }
    b.style.marginLeft = 'auto'; b.style.cursor = 'pointer'; b.style.whiteSpace = 'nowrap';
    function label() { var d = isDark(get()); b.textContent = d ? '밝게' : '어둡게'; b.setAttribute('aria-pressed', d ? 'true' : 'false'); b.title = '사이트 전체 화면 테마'; }
    function restyle() { if (link) { var cs = getComputedStyle(link); ['border', 'background', 'color'].forEach(function (p) { b.style[p] = cs[p]; }); } }
    b.addEventListener('click', function () {
      var t = isDark(get()) ? 'light' : 'dark';
      try { localStorage.setItem(KEY, t); } catch (e) {}
      apply(t); label(); restyle();
    });
    label(); nav.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  window.addEventListener('storage', function (e) { if (e.key === KEY) { apply(e.newValue || ''); var b = document.querySelector('.theme-btn'); if (b) b.textContent = isDark(e.newValue) ? '밝게' : '어둡게'; } });

  // 모든 입력 풍선: 드래그로 크기 조절 없음, 글이 길어지면 저절로 커지다가 일정 높이부터는 스크롤
  var st = document.createElement('style');
  st.textContent = 'textarea{resize:none!important;overflow-y:hidden}';
  (document.head || root).appendChild(st);
  var CAP = 240;
  function fit(el) {
    if (!el || el.tagName !== 'TEXTAREA' || !el.isConnected || !el.offsetParent) return;
    var cs = getComputedStyle(el), minH = parseFloat(cs.minHeight) || 0;
    var cap = Math.max(CAP, minH * 2);
    var extra = cs.boxSizing === 'border-box' ? (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0) : -((parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0));
    var keep = window.scrollY;
    el.style.height = 'auto';
    var h = el.scrollHeight + extra;
    el.style.height = Math.min(h, cap) + 'px';
    el.style.overflowY = h > cap + 1 ? 'auto' : 'hidden';
    if (window.scrollY !== keep) window.scrollTo(window.scrollX, keep);
  }
  var queued = false;
  function fitAll() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; var a = document.getElementsByTagName('textarea'); for (var i = 0; i < a.length; i++) fit(a[i]); }); }
  document.addEventListener('input', function (e) { fit(e.target); }, true);
  document.addEventListener('focusin', function (e) { fit(e.target); }, true);
  document.addEventListener('click', fitAll, true);
  document.addEventListener('change', fitAll, true);
  window.addEventListener('resize', fitAll);
  window.addEventListener('load', fitAll);
  try {
    var d = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
    Object.defineProperty(HTMLTextAreaElement.prototype, 'value', { configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) { d.set.call(this, v); fitAll(); } });
  } catch (e) {}
  function watch() { fitAll(); try { new MutationObserver(fitAll).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();

// 이름·번호 찾기 칸(data-find): 돋보기·지우기 버튼이 있는 크고 잘 보이는 칸으로 (모든 페이지 공통)
(function () {
  var css = '.findbox{position:relative;display:flex;align-items:center;flex:1 1 320px;min-width:0;max-width:560px}' +
    '.findbox svg{position:absolute;left:14px;width:20px;height:20px;color:var(--ink,#1b2220);pointer-events:none}' +
    '.findbox input{font:inherit!important;font-size:16px!important;font-weight:500;width:100%!important;min-width:0;height:48px;padding:0 44px 0 44px!important;border:2px solid var(--ink-2,#56625d)!important;border-radius:8px!important;background:var(--sheet,#fff)!important;color:var(--ink,#1b2220);-webkit-appearance:none;appearance:none}' +
    '.findbox input::placeholder{color:var(--ink-2,#56625d);opacity:1;font-weight:400}' +
    '.findbox input:hover{border-color:var(--ink,#1b2220)!important}' +
    '.findbox input:focus{border-color:var(--seal,#a8362a)!important;outline:3px solid var(--seal-soft,#f6e5e1);outline-offset:0}' +
    '.findbox input::-webkit-search-cancel-button{display:none}' +
    '.findbox .fx{position:absolute;right:6px;width:36px;height:36px;min-height:0;padding:0;border:0;border-radius:50%;background:var(--rule-2,#eceee9);color:var(--ink,#1b2220);font-size:18px;line-height:1;cursor:pointer;display:grid;place-items:center}' +
    '.findbox .fx:hover{background:var(--rule,#d9ded7)}' +
    '.findbox input:placeholder-shown~.fx{display:none}' +
    '.findrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:4px 0}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function enhance() {
    var list = document.querySelectorAll('input[data-find]');
    for (var i = 0; i < list.length; i++) (function (inp) {
      if (inp.parentNode && inp.parentNode.classList && inp.parentNode.classList.contains('findbox')) return;
      var box = document.createElement('span'); box.className = 'findbox';
      inp.parentNode.insertBefore(box, inp);
      box.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
      box.appendChild(inp);
      if (!inp.placeholder) inp.placeholder = ' ';
      var x = document.createElement('button'); x.type = 'button'; x.className = 'fx'; x.textContent = '×'; x.setAttribute('aria-label', '찾기 지우기');
      x.addEventListener('click', function () { inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); });
      box.appendChild(x);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Escape' && inp.value) { inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); } });
    })(list[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhance); else enhance();
})();

// 통합 자동 백업·복원 안전장치 (이관고객·DB고객관리·탐스·활동샷 공통)
// - 연결된 로컬 폴더의 `_auto_backup/`에 최신본(evan9852_backup_latest.json) + 최근 30일 일별 스냅샷 자동 저장
// - 브라우저 초기화 감지 시 기존 백업 덮어쓰기 차단 및 원클릭 복원 안내
// - 모바일·아이패드 호환 수동 JSON 내보내기 / 파일에서 복원 지원
(function () {
  var DB_NAME = 'evan_backup_vault', STORE = 'kv', DIR_KEY = 'dir', SUBDIR = '_auto_backup';
  var LATEST_FILE = 'evan9852_backup_latest.json', SNAP_PREFIX = 'evan9852_backup_', MAX_SNAPS = 30;
  var APP_KEY_RE = /^(tcn_|db_|tams_|activity|siteTheme$)/;
  var RICH_KEYS = ['tcn_track', 'tcn_visit', 'tcn_cs', 'tcn_seen', 'tcn_tpl', 'db_book', 'db_edits', 'db_cs', 'db_camp', 'db_trkAll', 'tams_book', 'tams_st_in', 'tams_tplB', 'activityTeams', 'activityRoom'];

  var dirHandle = null, permState = 'none', lastSavedAt = '', lastSavedBytes = 0, lastErr = '';
  var dirty = false, saveTimer = null, saving = false, restoring = false, wipeDetected = null, forceOverwriteConfirmed = false;
  var navBtn = null, modalBack = null, bannerEl = null;

  function isAppKey(k) { return typeof k === 'string' && APP_KEY_RE.test(k); }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function nowParts() {
    var d = new Date();
    return {
      ymd: d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()),
      hm: pad2(d.getHours()) + pad2(d.getMinutes()),
      iso: d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())
    };
  }
  function fmtBytes(n) {
    if (!n || n < 1024) return (n || 0) + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(2) + ' MB';
  }

  function collectSnapshot() {
    var data = {}, totalLen = 0, richCount = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!isAppKey(k)) continue;
        var v = localStorage.getItem(k);
        if (v === null) continue;
        data[k] = v;
        totalLen += k.length + v.length;
        if (RICH_KEYS.indexOf(k) >= 0 && v.length > 4) richCount++;
      }
    } catch (e) {}
    return {
      schema: 'evan9852-backup-v1',
      origin: location.origin,
      savedAt: nowParts().iso,
      savedTs: Date.now(),
      keyCount: Object.keys(data).length,
      richCount: richCount,
      totalChars: totalLen,
      data: data
    };
  }

  function calcStats(obj) {
    var data = (obj && obj.data && typeof obj.data === 'object') ? obj.data : (obj && typeof obj === 'object' ? obj : {});
    var keys = Object.keys(data).filter(isAppKey);
    var total = 0, rich = 0;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], v = String(data[k] == null ? '' : data[k]);
      total += k.length + v.length;
      if (RICH_KEYS.indexOf(k) >= 0 && v.length > 4) rich++;
    }
    return { keys: keys, total: total, rich: rich, data: data, savedAt: (obj && obj.savedAt) || '' };
  }

  function openVault() {
    return new Promise(function (res, rej) {
      try {
        var req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
        };
        req.onsuccess = function () { res(req.result); };
        req.onerror = function () { rej(req.error); };
      } catch (e) { rej(e); }
    });
  }
  function vaultGet(key) {
    return openVault().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readonly');
        var q = tx.objectStore(STORE).get(key);
        q.onsuccess = function () { db.close(); res(q.result || null); };
        q.onerror = function () { db.close(); rej(q.error); };
      });
    }).catch(function () { return null; });
  }
  function vaultSet(key, val) {
    return openVault().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readwrite');
        var q = tx.objectStore(STORE).put(val, key);
        q.onsuccess = function () { db.close(); res(true); };
        q.onerror = function () { db.close(); rej(q.error); };
      });
    }).catch(function () { return false; });
  }
  function vaultDel(key) {
    return openVault().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readwrite');
        var q = tx.objectStore(STORE).delete(key);
        q.onsuccess = function () { db.close(); res(true); };
        q.onerror = function () { db.close(); rej(q.error); };
      });
    }).catch(function () { return false; });
  }

  async function getSubDir(create) {
    if (!dirHandle) return null;
    return await dirHandle.getDirectoryHandle(SUBDIR, { create: !!create });
  }

  async function readJsonFromSubDir(filename) {
    try {
      var sub = await getSubDir(false);
      if (!sub) return null;
      var fh = await sub.getFileHandle(filename);
      var file = await fh.getFile();
      var txt = await file.text();
      return JSON.parse(txt);
    } catch (e) { return null; }
  }

  async function writeJsonToSubDir(filename, obj) {
    var sub = await getSubDir(true);
    var fh = await sub.getFileHandle(filename, { create: true });
    var ws = await fh.createWritable();
    var text = JSON.stringify(obj, null, 2);
    await ws.write(text);
    await ws.close();
    return text.length;
  }

  async function listSnapshots() {
    var out = [];
    try {
      var sub = await getSubDir(false);
      if (!sub) return out;
      for await (var entry of sub.values()) {
        if (entry.kind === 'file' && entry.name.endsWith('.json') && entry.name.indexOf(SNAP_PREFIX) === 0) {
          out.push(entry.name);
        }
      }
      out.sort().reverse();
    } catch (e) {}
    return out;
  }

  async function pruneSnapshots() {
    try {
      var sub = await getSubDir(false);
      if (!sub) return;
      var snaps = [];
      for await (var entry of sub.values()) {
        if (entry.kind === 'file' && /^evan9852_backup_\d{8}\.json$/.test(entry.name)) snaps.push(entry.name);
      }
      snaps.sort().reverse();
      for (var i = MAX_SNAPS; i < snaps.length; i++) {
        try { await sub.removeEntry(snaps[i]); } catch (e) {}
      }
    } catch (e) {}
  }

  function looksLikeWipe(curSnap, prevObj) {
    if (!prevObj) return false;
    var prev = calcStats(prevObj);
    if (prev.keys.length === 0) return false;
    if (prev.rich > 0 && curSnap.richCount === 0) return true;
    if (prev.total > 800 && curSnap.totalChars < prev.total * 0.4) return true;
    return false;
  }

  async function runAutoBackup(opts) {
    opts = opts || {};
    if (!dirHandle || permState !== 'granted' || saving || restoring) return false;
    saving = true;
    try {
      var snap = collectSnapshot();
      var prev = await readJsonFromSubDir(LATEST_FILE);
      if (!opts.force && !forceOverwriteConfirmed && looksLikeWipe(snap, prev)) {
        wipeDetected = calcStats(prev);
        dirty = false;
        updateNavBadge();
        showWipeBanner(wipeDetected);
        return false;
      }
      var bytes = await writeJsonToSubDir(LATEST_FILE, snap);
      var dailyName = SNAP_PREFIX + nowParts().ymd + '.json';
      await writeJsonToSubDir(dailyName, snap);
      await pruneSnapshots();
      lastSavedAt = snap.savedAt;
      lastSavedBytes = bytes;
      lastErr = '';
      dirty = false;
      wipeDetected = null;
      hideWipeBanner();
      updateNavBadge();
      refreshModalBody();
      return true;
    } catch (e) {
      lastErr = (e && e.message) || '저장 오류';
      updateNavBadge();
      refreshModalBody();
      return false;
    } finally {
      saving = false;
    }
  }

  function scheduleBackup() {
    if (restoring) return;
    dirty = true;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      saveTimer = null;
      if (dirHandle && permState === 'granted') runAutoBackup();
    }, 1500);
  }

  try {
    var origSet = Storage.prototype.setItem;
    var origRem = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) {
      origSet.call(this, k, v);
      if (this === window.localStorage && isAppKey(k)) scheduleBackup();
    };
    Storage.prototype.removeItem = function (k) {
      origRem.call(this, k);
      if (this === window.localStorage && isAppKey(k)) scheduleBackup();
    };
  } catch (e) {}

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && dirty && dirHandle && permState === 'granted') {
      runAutoBackup();
    }
  });

  function applyRestorePayload(obj) {
    var st = calcStats(obj);
    if (!st.keys.length) { alert('복원할 앱 기록이 없는 파일입니다.'); return false; }
    restoring = true;
    try {
      for (var i = 0; i < st.keys.length; i++) {
        var k = st.keys[i];
        localStorage.setItem(k, String(st.data[k]));
      }
      wipeDetected = null;
      hideWipeBanner();
      alert(st.keys.length + '개 항목을 복원했습니다. 화면을 새로고침합니다.');
      location.reload();
      return true;
    } catch (e) {
      restoring = false;
      alert('복원 중 오류가 발생했습니다: ' + ((e && e.message) || e));
      return false;
    }
  }

  function downloadManualJson() {
    var snap = collectSnapshot();
    var p = nowParts();
    var blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = SNAP_PREFIX + p.ymd + '_' + p.hm + '.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  async function pickFolder() {
    if (!window.showDirectoryPicker) {
      alert('이 브라우저에서는 폴더 자동 저장을 지원하지 않습니다. 아래 [JSON 파일로 내보내기]를 사용해 주세요.');
      return;
    }
    try {
      var h = await window.showDirectoryPicker({ mode: 'readwrite' });
      dirHandle = h;
      permState = 'granted';
      await vaultSet(DIR_KEY, h);
      var prev = await readJsonFromSubDir(LATEST_FILE);
      var cur = collectSnapshot();
      if (looksLikeWipe(cur, prev)) {
        wipeDetected = calcStats(prev);
        updateNavBadge();
        showWipeBanner(wipeDetected);
        refreshModalBody();
      } else {
        await runAutoBackup({ force: true });
      }
    } catch (e) {
      if (e && e.name !== 'AbortError') {
        lastErr = e.message || '폴더 연결 실패';
        refreshModalBody();
      }
    }
  }

  async function grantExistingPermission() {
    if (!dirHandle) return pickFolder();
    try {
      var st = await dirHandle.requestPermission({ mode: 'readwrite' });
      permState = st;
      updateNavBadge();
      if (st === 'granted') {
        var prev = await readJsonFromSubDir(LATEST_FILE);
        var cur = collectSnapshot();
        if (looksLikeWipe(cur, prev)) {
          wipeDetected = calcStats(prev);
          showWipeBanner(wipeDetected);
        } else {
          await runAutoBackup();
        }
      }
      refreshModalBody();
    } catch (e) {
      lastErr = (e && e.message) || '권한 요청 실패';
      refreshModalBody();
    }
  }

  async function initVault() {
    if (!window.showDirectoryPicker) { permState = 'unsupported'; updateNavBadge(); return; }
    var saved = await vaultGet(DIR_KEY);
    if (!saved) { permState = 'none'; updateNavBadge(); return; }
    dirHandle = saved;
    try {
      permState = await dirHandle.queryPermission({ mode: 'readwrite' });
    } catch (e) { permState = 'prompt'; }
    updateNavBadge();
    if (permState === 'granted') {
      var prev = await readJsonFromSubDir(LATEST_FILE);
      var cur = collectSnapshot();
      if (looksLikeWipe(cur, prev)) {
        wipeDetected = calcStats(prev);
        updateNavBadge();
        showWipeBanner(wipeDetected);
      } else if (cur.richCount > 0 || cur.totalChars > 200) {
        await runAutoBackup();
      }
    }
  }

  var css = '' +
    '.bk-btn{display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap}' +
    '.bk-dot{width:8px;height:8px;border-radius:50%;display:inline-block;background:#9aa39e;flex:0 0 auto}' +
    '.bk-dot.ok{background:#2d8a56}.bk-dot.warn{background:#d97706}.bk-dot.err{background:#c53030}' +
    '.bk-banner{position:fixed;left:16px;right:16px;bottom:16px;z-index:9998;max-width:640px;margin:0 auto;padding:14px 16px;border-radius:12px;background:var(--sheet,#fff);color:var(--ink,#1b2220);border:2px solid var(--seal,#a8362a);box-shadow:0 12px 32px rgba(0,0,0,.18);display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;font-family:inherit;font-size:14px}' +
    '.bk-banner .bk-bt{flex:1 1 260px;line-height:1.45}' +
    '.bk-banner .bk-ba{display:flex;gap:8px;flex-wrap:wrap}' +
    '.bk-back{position:fixed;inset:0;z-index:9999;background:rgba(15,20,18,.48);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.bk-modal{width:100%;max-width:480px;max-height:90vh;overflow:auto;background:var(--sheet,#fff);color:var(--ink,#1b2220);border:1px solid var(--rule,#d9ded7);border-radius:14px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.25);font-family:inherit}' +
    '.bk-hd{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}' +
    '.bk-hd h3{margin:0;font-size:17px;font-weight:700}' +
    '.bk-x{width:32px;height:32px;border:0;border-radius:8px;background:var(--rule-2,#eceee9);color:var(--ink,#1b2220);font-size:18px;cursor:pointer}' +
    '.bk-sec{padding:12px 0;border-top:1px solid var(--rule-2,#eceee9)}' +
    '.bk-sec:first-of-type{border-top:0;padding-top:0}' +
    '.bk-sec-t{font-size:13px;font-weight:700;color:var(--ink-2,#56625d);margin:0 0 8px}' +
    '.bk-stat{font-size:13.5px;line-height:1.5;margin:0 0 10px}' +
    '.bk-row{display:flex;flex-wrap:wrap;gap:8px}' +
    '.bk-b{padding:8px 12px;border-radius:8px;border:1px solid var(--rule,#d9ded7);background:var(--sheet,#fff);color:var(--ink,#1b2220);font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}' +
    '.bk-b:hover{border-color:var(--ink-2,#56625d)}' +
    '.bk-b.pri{background:var(--ink,#1b2220);color:var(--sheet,#fff);border-color:transparent}' +
    '.bk-b.danger{background:var(--seal,#a8362a);color:#fff;border-color:transparent}' +
    '.bk-snaps{margin-top:10px;display:flex;flex-direction:column;gap:6px;max-height:160px;overflow:auto}' +
    '.bk-snap{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:8px;background:var(--rule-2,#eceee9);font-size:13px}' +
    '.bk-note{font-size:12px;color:var(--ink-2,#56625d);line-height:1.45;margin:8px 0 0}';
  var stEl = document.createElement('style');
  stEl.textContent = css;
  (document.head || document.documentElement).appendChild(stEl);

  function updateNavBadge() {
    if (!navBtn) return;
    var dot = navBtn.querySelector('.bk-dot');
    if (!dot) return;
    dot.className = 'bk-dot';
    if (wipeDetected) {
      dot.classList.add('err');
      navBtn.title = '브라우저 초기화 감지됨 — 클릭해서 백업 복원';
    } else if (permState === 'granted') {
      dot.classList.add('ok');
      navBtn.title = '자동 백업 연결됨 (' + (dirHandle ? dirHandle.name : '') + (lastSavedAt ? ' · ' + lastSavedAt : '') + ')';
    } else if (permState === 'prompt') {
      dot.classList.add('warn');
      navBtn.title = '백업 폴더 권한 재허용 필요 (클릭)';
    } else {
      navBtn.title = '로컬 폴더 자동 백업·복원 설정';
    }
  }

  function showWipeBanner(st) {
    hideWipeBanner();
    if (!document.body) return;
    bannerEl = document.createElement('div');
    bannerEl.className = 'bk-banner';
    bannerEl.innerHTML =
      '<div class="bk-bt"><strong>브라우저 기록이 초기화된 것 같습니다.</strong><br>' +
      '백업 폴더에 저장된 기록(' + (st.savedAt || '최신본') + ' · ' + st.keys.length + '개 항목)을 보호 중입니다.</div>' +
      '<div class="bk-ba">' +
      '<button type="button" class="bk-b danger" data-act="restore">지금 복원</button>' +
      '<button type="button" class="bk-b" data-act="ignore">무시하고 새로 시작</button>' +
      '</div>';
    bannerEl.querySelector('[data-act="restore"]').addEventListener('click', async function () {
      var prev = await readJsonFromSubDir(LATEST_FILE);
      if (prev) applyRestorePayload(prev);
    });
    bannerEl.querySelector('[data-act="ignore"]').addEventListener('click', function () {
      if (confirm('기존 최신 백업을 현재 빈 상태로 덮어쓰도록 허용할까요? (날짜별 스냅샷은 유지됩니다)')) {
        forceOverwriteConfirmed = true;
        wipeDetected = null;
        hideWipeBanner();
        runAutoBackup({ force: true });
      }
    });
    document.body.appendChild(bannerEl);
  }
  function hideWipeBanner() {
    if (bannerEl && bannerEl.parentNode) bannerEl.parentNode.removeChild(bannerEl);
    bannerEl = null;
  }

  async function refreshModalBody() {
    if (!modalBack) return;
    var body = modalBack.querySelector('.bk-body');
    if (!body) return;
    var cur = collectSnapshot();
    var folderLine = '';
    if (permState === 'unsupported') {
      folderLine = '이 브라우저(아이패드·Safari 등)는 폴더 자동 저장을 지원하지 않습니다. 아래 수동 JSON 백업을 사용해 주세요.';
    } else if (!dirHandle) {
      folderLine = '연결된 폴더 없음 · <strong>고객 리스트</strong> 폴더 등을 한 번 연결하면 변경 시마다 <code>_auto_backup/</code>에 자동 저장됩니다.';
    } else if (permState !== 'granted') {
      folderLine = '연결된 폴더: <strong>' + dirHandle.name + '</strong> (브라우저 재시작 후 권한 허용 필요)';
    } else {
      folderLine = '연결된 폴더: <strong>' + dirHandle.name + '/' + SUBDIR + '</strong>' +
        (lastSavedAt ? '<br>최근 저장: ' + lastSavedAt + ' (' + fmtBytes(lastSavedBytes) + ')' : '<br>자동 백업 대기 중');
    }
    if (lastErr) folderLine += '<br><span style="color:#c53030">오류: ' + lastErr + '</span>';

    var autoBtns = '';
    if (permState !== 'unsupported') {
      if (!dirHandle) {
        autoBtns += '<button type="button" class="bk-b pri" data-act="pick">백업 폴더 연결</button>';
      } else if (permState !== 'granted') {
        autoBtns += '<button type="button" class="bk-b pri" data-act="grant">폴더 권한 허용</button>';
        autoBtns += '<button type="button" class="bk-b" data-act="pick">다른 폴더 선택</button>';
      } else {
        autoBtns += '<button type="button" class="bk-b pri" data-act="saveNow">지금 바로 저장</button>';
        autoBtns += '<button type="button" class="bk-b" data-act="pick">폴더 변경</button>';
        autoBtns += '<button type="button" class="bk-b" data-act="disconnect">연결 해제</button>';
      }
    }

    body.innerHTML =
      '<div class="bk-sec">' +
      '<div class="bk-sec-t">로컬 폴더 자동 백업 (이관고객 · DB고객관리 · 탐스 · 활동샷 통합)</div>' +
      '<div class="bk-stat">' + folderLine + '<br>현재 브라우저 기록: ' + cur.keyCount + '개 항목 (' + fmtBytes(cur.totalChars * 2) + ')</div>' +
      '<div class="bk-row">' + autoBtns + '</div>' +
      '<div class="bk-snaps" data-snaps></div>' +
      '<p class="bk-note">최신본 1개 + 최근 ' + MAX_SNAPS + '일 날짜별 스냅샷이 자동 유지됩니다. 브라우저가 초기화되면 기존 백업을 덮어쓰지 않고 복원을 먼저 안내합니다.</p>' +
      '</div>' +
      '<div class="bk-sec">' +
      '<div class="bk-sec-t">수동 JSON 백업 · 복원 (아이패드·기기 이동용)</div>' +
      '<div class="bk-row">' +
      '<button type="button" class="bk-b" data-act="export">JSON 파일로 내보내기</button>' +
      '<button type="button" class="bk-b" data-act="import">JSON 파일에서 복원</button>' +
      '<input type="file" accept=".json,application/json" style="display:none" data-file>' +
      '</div></div>';

    var bPick = body.querySelector('[data-act="pick"]');
    if (bPick) bPick.addEventListener('click', pickFolder);
    var bGrant = body.querySelector('[data-act="grant"]');
    if (bGrant) bGrant.addEventListener('click', grantExistingPermission);
    var bSave = body.querySelector('[data-act="saveNow"]');
    if (bSave) bSave.addEventListener('click', function () { runAutoBackup({ force: true }); });
    var bDis = body.querySelector('[data-act="disconnect"]');
    if (bDis) bDis.addEventListener('click', async function () {
      dirHandle = null; permState = 'none'; lastSavedAt = ''; await vaultDel(DIR_KEY);
      updateNavBadge(); refreshModalBody();
    });
    body.querySelector('[data-act="export"]').addEventListener('click', downloadManualJson);
    var fileInp = body.querySelector('[data-file]');
    body.querySelector('[data-act="import"]').addEventListener('click', function () { fileInp.click(); });
    fileInp.addEventListener('change', function () {
      var f = fileInp.files && fileInp.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(reader.result);
          var st = calcStats(parsed);
          if (!st.keys.length) { alert('복원할 기록이 없는 JSON 파일입니다.'); return; }
          if (confirm((st.savedAt ? st.savedAt + ' 백업 (' : '') + st.keys.length + '개 항목' + (st.savedAt ? ')' : '') + '을 현재 브라우저에 복원할까요?')) {
            applyRestorePayload(parsed);
          }
        } catch (e) { alert('JSON 파일을 읽지 못했습니다.'); }
      };
      reader.readAsText(f);
      fileInp.value = '';
    });

    if (dirHandle && permState === 'granted') {
      var snapsBox = body.querySelector('[data-snaps]');
      var list = await listSnapshots();
      if (list.length) {
        snapsBox.innerHTML = '';
        list.slice(0, 10).forEach(function (fname) {
          var row = document.createElement('div');
          row.className = 'bk-snap';
          var label = fname === LATEST_FILE ? '최신 자동 백업 (latest)' : fname.replace(SNAP_PREFIX, '스냅샷 ').replace('.json', '');
          row.innerHTML = '<span>' + label + '</span><button type="button" class="bk-b" style="padding:4px 9px;font-size:12.5px">복원</button>';
          row.querySelector('button').addEventListener('click', async function () {
            var obj = await readJsonFromSubDir(fname);
            if (!obj) { alert('파일을 읽지 못했습니다.'); return; }
            var st = calcStats(obj);
            if (confirm(label + ' (' + (st.savedAt || '') + ', ' + st.keys.length + '개 항목)으로 복원할까요?')) {
              applyRestorePayload(obj);
            }
          });
          snapsBox.appendChild(row);
        });
      }
    }
  }

  function openModal() {
    if (modalBack) return;
    modalBack = document.createElement('div');
    modalBack.className = 'bk-back';
    modalBack.innerHTML =
      '<div class="bk-modal" role="dialog" aria-modal="true" aria-label="자동 백업 및 복원">' +
      '<div class="bk-hd"><h3>자동 백업 · 복원</h3><button type="button" class="bk-x" aria-label="닫기">×</button></div>' +
      '<div class="bk-body"></div></div>';
    modalBack.querySelector('.bk-x').addEventListener('click', closeModal);
    modalBack.addEventListener('click', function (e) { if (e.target === modalBack) closeModal(); });
    document.body.appendChild(modalBack);
    refreshModalBody();
  }
  function closeModal() {
    if (modalBack && modalBack.parentNode) modalBack.parentNode.removeChild(modalBack);
    modalBack = null;
  }

  function mountBackupBtn() {
    var nav = document.querySelector('nav.apps');
    if (!nav || nav.querySelector('.bk-btn')) return;
    var themeBtn = nav.querySelector('.theme-btn');
    var link = nav.querySelector('a:not([aria-current])') || nav.querySelector('a');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'bk-btn';
    if (link) {
      var cs = getComputedStyle(link);
      ['padding', 'borderRadius', 'border', 'background', 'color', 'fontSize', 'fontFamily', 'lineHeight'].forEach(function (p) { b.style[p] = cs[p]; });
    }
    b.innerHTML = '<span class="bk-dot"></span><span>백업</span>';
    b.addEventListener('click', function () {
      if (permState === 'prompt' && dirHandle) {
        grantExistingPermission().then(openModal);
      } else {
        openModal();
      }
    });
    if (themeBtn) {
      b.style.marginLeft = 'auto';
      themeBtn.style.marginLeft = '6px';
      nav.insertBefore(b, themeBtn);
    } else {
      b.style.marginLeft = 'auto';
      nav.appendChild(b);
    }
    navBtn = b;
    updateNavBadge();
    initVault();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBackupBtn);
  else mountBackupBtn();
})();
