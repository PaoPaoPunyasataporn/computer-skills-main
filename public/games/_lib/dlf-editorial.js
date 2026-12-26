/* Shared editorial stylesheet, restrained section transitions, and live TH | EN
 * runtime translation bridge for all 20 embedded HTML mini-games.
 * Automatically loaded by dlf-unit-engine.js, dlf-ai-engine.js, and dlf-bossfight-engine.js. */
(function () {
  if (window.__dlfEditorialLoaded) return;
  window.__dlfEditorialLoaded = true;

  var STORAGE_KEY = 'cs_lang';
  var dict = {};
  var sortedPhrases = [];
  var currentLang = readInitialLang();
  var applying = false;
  var observer = null;

  // 1. Inject the site's fonts (Permanent Marker, Caveat Brush, Special Elite, Nunito, Mali for Thai) + shared game CSS
  function injectHeadAssets() {
    var head = document.head || document.documentElement;
    if (!head) return;

    if (!document.querySelector('link[data-dlf-fonts]')) {
      var fonts = document.createElement('link');
      fonts.rel = 'stylesheet';
      fonts.href = 'https://fonts.googleapis.com/css2?family=Caveat+Brush&family=Gochi+Hand&family=JetBrains+Mono:wght@500;700&family=Mali:wght@400;500;600;700&family=Nunito:wght@400;700;800&family=Permanent+Marker&family=Special+Elite&display=swap';
      fonts.setAttribute('data-dlf-fonts', '1');
      head.appendChild(fonts);
    }

    if (!document.querySelector('link[data-dlf-editorial]')) {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = '_lib/editorial-override.css';
      css.setAttribute('data-dlf-editorial', '1');
      head.appendChild(css);
    }
  }

  function readInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = params.get('lang');
      if (q === 'en' || q === 'th') return q;
    } catch (e) {}
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === 'en') return 'en';
    } catch (e) {}
    return 'th';
  }

  function getSlug() {
    var p = (window.location.pathname || '').split('/').pop() || '';
    return p.replace(/\.html$/i, '');
  }

  function norm(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  function stripLeadEmoji(s) {
    return s.replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\u{FE00}-\u{FE0F}\u{1F1E6}-\u{1F1FF}\u200d\u20e3\s]+/gu, '').trim();
  }

  // Regex fallback patterns for dynamic Thai counters/labels not matched verbatim
  var DYNAMIC_PATTERNS = [
    [/ข้อที่\s*(\d+)\s*\/\s*(\d+)/g, 'Question $1 / $2'],
    [/ข้อที่\s*(\d+)\s*จาก\s*(\d+)/g, 'Question $1 of $2'],
    [/ข้อ\s*(\d+)\s*\/\s*(\d+)/g, 'Question $1 / $2'],
    [/รอบที่\s*(\d+)\s*\/\s*(\d+)/g, 'Round $1 / $2'],
    [/รอบที่\s*(\d+)/g, 'Round $1'],
    [/ด่านที่\s*(\d+)\s*\/\s*(\d+)/g, 'Stage $1 / $2'],
    [/ด่านที่\s*(\d+)/g, 'Stage $1'],
    [/ขั้นที่\s*(\d+)\s*\/\s*(\d+)/g, 'Step $1 / $2'],
    [/ขั้นตอนที่\s*(\d+)\s*\/\s*(\d+)/g, 'Step $1 / $2'],
    [/ขั้นตอนที่\s*(\d+)/g, 'Step $1'],
    [/คดีที่\s*(\d+)\s*\/\s*(\d+)/g, 'Case $1 / $2'],
    [/คดีที่\s*(\d+)/g, 'Case $1'],
    [/บทที่\s*(\d+)/g, 'Part $1'],
    [/ส่วนที่\s*(\d+)/g, 'Section $1'],
    [/คะแนน\s*[:：]?\s*(\d+)\s*\/\s*(\d+)/g, 'Score: $1 / $2'],
    [/คะแนน\s*[:：]?\s*(\d+)%/g, 'Score: $1%'],
    [/ได้\s*(\d+)\s*\/\s*(\d+)\s*คะแนน/g, '$1 / $2 points'],
    [/ตอบถูก\s*(\d+)\s*\/\s*(\d+)/g, '$1 / $2 correct'],
    [/ตอบผิด\s*(\d+)\s*ครั้ง/g, '$1 wrong attempts'],
    [/พลาด\s*(\d+)\s*ครั้ง/g, '$1 misses'],
    [/รูปที่\s*(\d+)\s*\/\s*(\d+)/g, 'Image $1 / $2'],
    [/เหลือ\s*(\d+)\s*วินาที/g, '$1s remaining'],
    [/(\d+)\s*วินาที/g, '$1s'],
    [/(\d+)\s*คะแนน/g, '$1 pts'],
    [/(\d+)\s*ข้อ/g, '$1 questions'],
    [/(\d+)\s*ดาว/g, '$1 stars'],
  ];

  function mergeDict(obj) {
    if (!obj || typeof obj !== 'object') return;
    Object.keys(obj).forEach(function (k) {
      var val = obj[k];
      if (!val || typeof val !== 'string') return;
      dict[k] = val;
      var n = norm(k);
      if (n && !dict[n]) dict[n] = val;
      var stripped = stripLeadEmoji(n);
      if (stripped && stripped.length >= 2 && !dict[stripped]) dict[stripped] = stripLeadEmoji(val) || val;
    });
    // Pre-sort Thai phrases longest-first for composite fallback substitution
    sortedPhrases = Object.keys(dict)
      .filter(function (k) { return /[\u0E00-\u0E7F]/.test(k) && k.length >= 3; })
      .sort(function (a, b) { return b.length - a.length; });
  }

  function translateText(raw) {
    if (!raw || !/[\u0E00-\u0E7F]/.test(raw)) return raw;
    var lead = raw.match(/^\s*/)[0];
    var trail = raw.match(/\s*$/)[0];
    var trimmed = norm(raw);

    if (dict[trimmed]) return lead + dict[trimmed] + trail;

    var noEmoji = stripLeadEmoji(trimmed);
    if (noEmoji && dict[noEmoji]) {
      return lead + dict[noEmoji] + trail;
    }

    // Apply dynamic counter regexes first
    var out = trimmed;
    for (var i = 0; i < DYNAMIC_PATTERNS.length; i++) {
      out = out.replace(DYNAMIC_PATTERNS[i][0], DYNAMIC_PATTERNS[i][1]);
    }
    if (!/[\u0E00-\u0E7F]/.test(out)) return lead + out + trail;
    if (dict[out]) return lead + dict[out] + trail;

    // Composite sentence/fragment substitution (longest Thai phrase first)
    for (var j = 0; j < sortedPhrases.length; j++) {
      var key = sortedPhrases[j];
      if (out.indexOf(key) !== -1) {
        out = out.split(key).join(dict[key]);
        if (!/[\u0E00-\u0E7F]/.test(out)) break;
      }
    }
    return lead + out + trail;
  }

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1 };

  function applyNode(node) {
    if (!node || !node.parentNode) return;
    if (SKIP_TAGS[node.parentNode.nodeName]) return;
    if (node.parentNode.classList && node.parentNode.classList.contains('dlf-lang-btn')) return;

    if (typeof node._dlfTh === 'undefined') {
      if (/[\u0E00-\u0E7F]/.test(node.nodeValue || '')) {
        node._dlfTh = node.nodeValue;
      } else {
        return;
      }
    }

    if (currentLang === 'en') {
      var translated = translateText(node._dlfTh);
      if (node.nodeValue !== translated) node.nodeValue = translated;
    } else {
      if (node.nodeValue !== node._dlfTh) node.nodeValue = node._dlfTh;
    }
  }

  function applyAttributes(el) {
    if (!el || el.nodeType !== 1) return;
    var attrs = ['placeholder', 'title', 'aria-label', 'alt'];
    for (var i = 0; i < attrs.length; i++) {
      var a = attrs[i];
      var key = 'dlfTh_' + a.replace(/-/g, '_');   // 'aria-label' is not a valid dataset key
      var cur = el.getAttribute(a);
      if (cur && /[\u0E00-\u0E7F]/.test(cur) && !el.dataset[key]) {
        el.dataset[key] = cur;
      }
      var orig = el.dataset[key];
      if (!orig) continue;
      var nextVal = currentLang === 'en' ? translateText(orig) : orig;
      if (el.getAttribute(a) !== nextVal) el.setAttribute(a, nextVal);
    }
  }

  function applyTree(root) {
    if (!root || applying) return;
    applying = true;
    try {
      if (root === document.body || root === document.documentElement) {
        if (!document.documentElement.dataset.dlfThTitle && /[\u0E00-\u0E7F]/.test(document.title || '')) {
          document.documentElement.dataset.dlfThTitle = document.title;
        }
        var thTitle = document.documentElement.dataset.dlfThTitle;
        if (thTitle) {
          document.title = currentLang === 'en' ? translateText(thTitle) : thTitle;
        }
      }

      if (root.nodeType === 3) {
        applyNode(root);
      } else if (root.nodeType === 1) {
        applyAttributes(root);
        var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
        var n;
        while ((n = tw.nextNode())) {
          if (n.nodeType === 3) applyNode(n);
          else if (n.nodeType === 1) applyAttributes(n);
        }
      }
    } finally {
      applying = false;
    }
  }

  function setLang(next) {
    if (next !== 'en' && next !== 'th') return;
    currentLang = next;
    document.documentElement.lang = next;
    document.documentElement.setAttribute('data-lang', next);
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch (e) {}
    paintStandaloneToggle();
    if (document.body) applyTree(document.body);
  }

  // English Edge clips: manifest maps cleaned English text -> mp3 name (see scripts/gen-audio-en.py)
  var enManifest = null, enAudio = null;
  var EN_EMOJI = /[\u{1F000}-\u{1FAFF}☀-➿←-⇿⬀-⯿︀-️‍⃣™ℹ]/gu;
  function cleanEn(s) {
    return String(s || '').replace(EN_EMOJI, '').replace(/[“”‘’"'`]/g, '').replace(/\s+/g, ' ').trim();
  }
  function loadEnManifest() {
    if (enManifest !== null) return;
    enManifest = {};
    fetch('_lib/audio-en.json').then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (m) { enManifest = m || {}; }).catch(function () {});
  }
  function enClipFor(t) {
    var h = enManifest && enManifest[cleanEn(t)];
    return h ? 'audio-en/' + h + '.mp3' : null;
  }

  // Hook window.dlf.speak so English mode plays Edge English clips (browser en-US voice as fallback)
  function hookSpeak() {
    loadEnManifest();
    if (!window.dlf || !window.dlf.speak || window.dlf.__edSpeakHooked) return;
    var origSpeak = window.dlf.speak;
    window.dlf.__edSpeakHooked = true;
    window.dlf.speak = function (text, opts) {
      if (currentLang !== 'en') return origSpeak.call(this, text, opts);
      if (!text) return;
      try { window.dlf.stop && window.dlf.stop(); } catch (e) {}
      var translated = translateText(String(text).replace(/\u0001/g, ' '));
      if (!translated) return;
      // Preferred: pre-recorded Edge neural English clip (same engine as the Thai voice)
      var clip = enClipFor(translated);
      if (clip) {
        try { if (enAudio) enAudio.pause(); } catch (e) {}
        try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
        try {
          enAudio = new Audio(clip);
          var pr = enAudio.play();
          if (pr && pr.catch) pr.catch(function () {});
          return;
        } catch (e) {}
      }
      if (!('speechSynthesis' in window)) return;
      var sp = window.speechSynthesis;
      try { sp.cancel(); } catch (e) {}
      setTimeout(function () {
        try {
          var u = new SpeechSynthesisUtterance(translated);
          var vs = sp.getVoices();
          var enVoice = vs.find(function (v) { return v.lang && v.lang.toLowerCase().startsWith('en'); });
          if (enVoice) u.voice = enVoice;
          u.lang = (enVoice && enVoice.lang) || 'en-US';
          u.rate = (opts && opts.rate) || 0.95;
          sp.speak(u);
          if (sp.paused) sp.resume();
        } catch (e) {}
      }, 60);
    };
  }

  // Standalone TH | EN toggle (only rendered if opened directly outside the Next.js iframe)
  function paintStandaloneToggle() {
    var btns = document.querySelectorAll('.dlf-lang-btn');
    btns.forEach(function (b) {
      var isAct = b.getAttribute('data-set-lang') === currentLang;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
  }

  function mountStandaloneToggle() {
    try {
      if (window.self !== window.top) return; // inside GameOverlay iframe: parent shows toggle
    } catch (e) {
      return;
    }
    if (document.querySelector('.dlf-lang-toggle')) return;
    var wrap = document.createElement('div');
    wrap.className = 'dlf-lang-toggle';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Language');
    wrap.innerHTML =
      '<button type="button" class="dlf-lang-btn" data-set-lang="en">EN</button>' +
      '<button type="button" class="dlf-lang-btn" data-set-lang="th">ไทย</button>';
    wrap.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest && ev.target.closest('.dlf-lang-btn');
      if (btn) setLang(btn.getAttribute('data-set-lang'));
    });
    document.body.appendChild(wrap);
    paintStandaloneToggle();
  }

  // Quick settle-in when a game container swaps to a new question/view.
  // Not for feedback appended to a card, not for keyboard-driven updates (typing games),
  // and at most once per swap — a quiz shows tens of these per lesson.
  var TRANSITION_CONTAINERS = { stage: 1, main: 1, content: 1, app: 1, game: 1, quiz: 1 };
  var lastKeyAt = 0;
  document.addEventListener('keydown', function () { lastKeyAt = Date.now(); }, true);
  function pulseTransition(el) {
    if (!el || el.nodeType !== 1) return;
    var now = Date.now();
    if (now - lastKeyAt < 600) return;
    if (el._edLast && now - el._edLast < 700) return;
    el._edLast = now;
    el.classList.remove('ed-enter');
    void el.offsetWidth;
    el.classList.add('ed-enter');
  }

  function startObserver() {
    if (observer || !document.body) return;
    var pending = false;
    observer = new MutationObserver(function (mutations) {
      if (applying) return;
      var shouldTranslate = false;
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type === 'childList' && m.addedNodes.length) {
          shouldTranslate = true;
          var t = m.target;
          if (t && t.nodeType === 1 && m.removedNodes.length && (TRANSITION_CONTAINERS[t.id] || t.classList.contains('stage'))) {
            pulseTransition(t);
          }
        } else if (m.type === 'characterData') {
          shouldTranslate = true;
        }
      }
      if (shouldTranslate && currentLang === 'en' && !pending) {
        pending = true;
        requestAnimationFrame(function () {
          pending = false;
          applyTree(document.body);
        });
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  function loadDictionaries() {
    var slug = getSlug();
    var loads = [
      fetch('_lib/i18n/_common.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }),
      slug
        ? fetch('_lib/i18n/' + encodeURIComponent(slug) + '.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
        : Promise.resolve({}),
    ];
    Promise.all(loads).then(function (res) {
      mergeDict(res[0]);
      mergeDict(res[1]);
      if (currentLang === 'en' && document.body) {
        applyTree(document.body);
      }
    });
  }

  // Listen for live language switches from parent GameOverlay or other tabs
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (d && typeof d === 'object' && d.type === 'cs-lang-change' && (d.lang === 'en' || d.lang === 'th')) {
      setLang(d.lang);
    }
  });

  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY && (e.newValue === 'en' || e.newValue === 'th')) {
      setLang(e.newValue);
    }
  });

  function boot() {
    document.documentElement.lang = currentLang;
    document.documentElement.setAttribute('data-lang', currentLang);
    hookSpeak();
    mountStandaloneToggle();
    startObserver();
    loadDictionaries();
    // The lesson overlay already page-turns in; let the first screen sit still, animate later switches.
    setTimeout(function () {
      // The screen already showing must not replay its entrance (it looked like a second load).
      document.querySelectorAll('.screen.active, .step.active, .stage.active, .phase.active, .view.active')
        .forEach(function (el) { el.classList.add('ed-first'); });
      document.documentElement.classList.add('ed-ready');
    }, 700);
  }

  injectHeadAssets();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
