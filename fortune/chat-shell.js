/* 셀렉 운세 대화형 화면 공통 틀
   기존 운세 페이지의 화면과 계산은 그대로 두고, 그 조각을 말풍선 안으로 옮겨 대화처럼 보여 줍니다. */
var CH = (function(){
  var C = {}, log, holder, chipsEl, inp, stage, busy = false, gen = 0, moved = [], outBubble = null, outEl = null, textFn = null, freezeNo = 0, curChips = [];

  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  C.$ = $; C.$$ = $$;
  C.esc = function(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };

  function fit(){ stage.style.setProperty('--dock', $('#cx-dock').offsetHeight + 'px'); }
  function toBottom(){ fit(); requestAnimationFrame(function(){ log.scrollTop = log.scrollHeight; }); }
  function toTop(el){ fit(); setTimeout(function(){ log.scrollTop = Math.max(0, el.offsetTop - 50); }, 30); }
  C.toTop = toTop;

  /* 기존 페이지가 화면을 움직이려 할 때는 대화창 안에서만 움직입니다 */
  Element.prototype.scrollIntoView = function(){
    if (!log || !log.contains(this) || this.closest('.cx-orig')) return;
    var d = this.getBoundingClientRect().top - log.getBoundingClientRect().top - 50;
    try { log.scrollTo({ top: log.scrollTop + d, behavior: 'smooth' }); } catch (e) { log.scrollTop += d; }
  };

  function row(who, cls){
    var r = document.createElement('div'); r.className = 'cx-row ' + who;
    var b = document.createElement('div'); b.className = 'cx-b' + (cls ? ' ' + cls : '');
    r.appendChild(b); log.appendChild(r); return b;
  }
  C.me = function(t){ row('me').textContent = t; toBottom(); };

  /* 봇 말풍선을 차례대로 (문자열, 또는 말풍선을 받아 채우는 함수) */
  C.say = function(msgs, then){
    busy = true; C.chips([]); var i = 0, my = gen;
    (function next(){
      if (my !== gen) return;
      if (i >= msgs.length){ busy = false; if (then) then(); return; }
      var m = msgs[i++], b = row('bot');
      b.innerHTML = '<span class="cx-dots"><i></i><i></i><i></i></span>'; toBottom();
      setTimeout(function(){
        if (my !== gen) return;
        var extra = 0;
        if (typeof m === 'function'){ b.innerHTML = ''; b.classList.add('wide'); extra = m(b) || 0; } else b.innerHTML = m;
        toBottom(); setTimeout(next, 250 + extra);
      }, 600);
    })();
  };

  /* 기존 화면 조각을 말풍선 안으로 옮깁니다 */
  C.panel = function(els, opt){
    opt = opt || {};
    var b = row('bot', 'wide panel');
    els.forEach(function(el){ if (!el) return; if (moved.indexOf(el) < 0) moved.push(el); b.appendChild(el); });
    $$('.cx-b.panel', log).forEach(function(p){ if (!p.children.length) p.parentNode.parentNode.removeChild(p.parentNode); });
    if (opt.top) toTop(b); else toBottom();
    return b;
  };

  /* 아이디가 겹치지 않게 이전 결과는 복사본으로 남깁니다 */
  function freeze(el){
    var c = el.cloneNode(true), suf = '__' + (++freezeNo);
    [c].concat($$('*', c)).forEach(function(n){
      if (n.id) n.id += suf;
      ['data-target', 'aria-controls', 'for', 'aria-labelledby'].forEach(function(a){ if (n.getAttribute && n.getAttribute(a)) n.setAttribute(a, n.getAttribute(a) + suf); });
    });
    return c;
  }
  C.freeze = freeze;

  /* 결과 영역(out)을 새 말풍선으로 옮긴 뒤 기존 버튼을 눌러 결과를 그립니다 */
  C.result = function(out, fire){
    if (outBubble && outEl === out){ outBubble.replaceChild(freeze(out), out); }
    out.innerHTML = '';
    var b = row('bot', 'wide result'); b.appendChild(out); outBubble = b; outEl = out;
    fire();
    var ok = out.innerHTML.replace(/\s/g, '') !== '';
    if (!ok){ holder.appendChild(out); b.parentNode.parentNode.removeChild(b.parentNode); outBubble = null; return false; }
    toTop(b.parentNode);
    return true;
  };

  C.chips = function(list){
    curChips = list || [];
    chipsEl.innerHTML = curChips.map(function(c, i){ return '<button type="button" data-i="' + i + '">' + C.esc(c[0]) + '</button>'; }).join('');
    chipsEl.scrollLeft = 0; setTimeout(fit, 0);
  };
  C.onText = function(fn){ textFn = fn; };
  C.placeholder = function(t){ inp.placeholder = t || '궁금한 것을 적어 주세요'; };

  function send(v){
    if (busy) return;
    C.me(v);
    if (textFn && textFn(v) !== false) return;
    var q = v.replace(/\s/g, ''), hit = null;
    curChips.forEach(function(c){ var l = c[0].replace(/[\s→·]/g, ''); if (!hit && l && (l.indexOf(q) > -1 || q.indexOf(l) > -1)) hit = c; });
    if (hit){ hit[1](); return; }
    var keep = curChips.slice();
    C.say(['아래 버튼에서 골라 주세요.'], function(){ C.chips(keep); });
  }

  /* 주소 바꾸기: 워드프레스 주소 → 깃허브 대화형 파일 */
  var MAP = [
    ['/fortune/classic/star/signs/', 'star-signs-chat.html'], ['/fortune/classic/star/', 'star-chat.html'],
    ['/fortune/classic/tarot/cards/', 'tarot-cards-chat.html'], ['/fortune/classic/tarot/', 'tarot-chat.html'],
    ['/fortune/classic/saju/', 'saju-chat.html'], ['/fortune/classic/', 'classic-chat.html'],
    ['/fortune/love/meet/', 'meet-chat.html'], ['/fortune/love/dating/', 'couple-chat.html'], ['/fortune/love/marry/', 'marry-chat.html'],
    ['/fortune/love/mbti/', 'mbti-chat.html'], ['/fortune/love/', 'love-chat.html'],
    ['/fortune/lucky/', 'lucky-chat.html'], ['/fortune/luck/', 'lucky-chat.html'], ['/fortune/all/', 'home-chat.html'],
    ['/fortune/me/', 'saju-chat.html'], ['/fortune/us/', 'saju-chat.html'], ['/fortune/', 'home-chat.html']
  ];
  C.link = function(h){
    if (!h) return h;
    var p = h.replace(/^https?:\/\/(www\.)?select-link\.com/, '');
    for (var i = 0; i < MAP.length; i++){ if (p.indexOf(MAP[i][0]) === 0){ return MAP[i][1] + p.slice(MAP[i][0].length).replace(/^[^#]*/, ''); } }
    return h;
  };
  function relink(root){ $$('a[href]', root).forEach(function(a){ var h = a.getAttribute('href'); if (/^(https?:\/\/(www\.)?select-link\.com)?\/fortune\//.test(h)) a.setAttribute('href', C.link(h)); }); }
  C.go = function(h){ location.href = C.link(h); };

  /* 다른 운세 바로가기 버튼 */
  C.navChips = function(){
    var seen = {}, out = [];
    $$('nav.more-fortune a, a.dict-link, a.tr-dict-link', holder).forEach(function(a){
      var t = ($('.stp-t', a) || $('.bn-t', a) || a).textContent.replace('→', '').trim(), h = a.getAttribute('href');
      if (!t || seen[h]) return; seen[h] = 1; out.push(['→ ' + t, function(){ C.go(h); }]);
    });
    return out;
  };
  C.menuChips = function(menu, pick){
    return $$('button[data-view]', menu).filter(function(b){ return !b.hidden; }).map(function(b){
      var t = b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent.trim() : b.textContent.trim();
      return [t, function(){ pick(b, t); }];
    });
  };
  C.title = function(){ var h = $('h2', holder); return h ? h.textContent.trim() : ''; };
  C.lead = function(){ var p = $('p.lead', holder); return p ? p.innerHTML : ''; };
  C.privacy = function(){
    var p = $('.privacy', holder); if (!p) return null;
    var d = document.createElement('details'); d.className = 'cx-priv';
    d.innerHTML = '<summary>개인정보 안내</summary>'; d.appendChild(p); return d;
  };

  C.start = null;
  C.restart = function(){
    gen++; busy = false; textFn = null; C.placeholder();
    moved.forEach(function(el){ holder.appendChild(el); }); moved = [];
    if (outEl) holder.appendChild(outEl); outBubble = null;
    $$('.cx-row', log).forEach(function(r){ r.parentNode.removeChild(r); });
    if (C.start) C.start();
  };

  C.init = function(cfg){
    stage = $('.cx-stage'); log = $(cfg.root); chipsEl = $('#cx-chips'); inp = $('#cx-in');
    log.classList.add('cx-log');
    holder = document.createElement('div'); holder.className = 'cx-orig'; holder.hidden = true;
    while (log.firstChild) holder.appendChild(log.firstChild);
    log.appendChild(holder); C.holder = holder; C.log = log;
    relink(holder);
    new MutationObserver(function(ms){ ms.forEach(function(m){ $$('a[href]', m.target).length && relink(m.target); }); }).observe(log, { childList: true, subtree: true });
    chipsEl.addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b || busy) return; var c = curChips[+b.getAttribute('data-i')]; if (!c) return; C.me(c[0]); c[1](); });
    $('#cx-f').addEventListener('submit', function(e){ e.preventDefault(); var v = inp.value.trim(); if (!v) return; inp.value = ''; send(v); });
    $('#cx-reset').addEventListener('click', function(){ if (cfg.reset) cfg.reset(); C.restart(); });
    window.addEventListener('resize', fit);
    C.start = cfg.start; C.placeholder(); fit(); C.start();
  };

  /* ===== 메뉴형 페이지(만남·연애·결혼·점성술·타로) 기본 흐름 ===== */
  C.menuPage = function(o){
    var out = $(o.out), menu = $(o.menu), inputBubble = null;
    function showMenu(){
      var list = C.menuChips(menu, pick);
      if (o.input) list.push(['정보 확인·수정', function(){ inputBubble = C.panel(C.holderless(o.input), { top: true }); C.chips(menuList()); }]);
      C.chips(list.concat(C.navChips()));
    }
    function menuList(){ var l = C.menuChips(menu, pick); return l.concat(C.navChips()); }
    function pick(b, t){
      var ok = C.result(out, function(){ b.click(); });
      if (!ok){
        C.say(['먼저 위에 있는 정보 칸을 채워 주세요. 빨간 글씨로 빠진 칸을 알려 드려요.'], function(){ if (inputBubble) toTop(inputBubble.parentNode); showMenu(); });
        return;
      }
      showMenu();
    }
    C.holderless = function(sels){ var els = sels.map(function(s){ return typeof s === 'string' ? $(s) : s; }); var pv = C.privacy(); if (pv) els.push(pv); return els; };
    C.init({ root: o.root, reset: function(){ var r = $(o.refresh); if (r) r.click(); }, start: function(){
      out.innerHTML = ''; if (window.SLX) SLX.pick(menu, '');
      var msgs = ['<b>' + C.title() + '</b><br>' + C.lead()];
      if (o.intro) msgs = msgs.concat(o.intro);
      C.say(msgs, function(){
        if (!o.input){ C.say([o.ask || '보고 싶은 것을 골라 주세요.'], showMenu); return; }
        var saved = o.saved && o.saved();
        C.say([saved ? '저장해 둔 정보가 있어요. 그대로 보셔도 되고, 바꾸려면 \'수정\'을 눌러 주세요.' : (o.formHint || '먼저 정보를 넣어 주세요. 이 브라우저에만 보관돼요.')], function(){
          inputBubble = C.panel(C.holderless(o.input));
          C.say([o.ask || '보고 싶은 운세를 아래에서 골라 주세요.'], showMenu);
        });
      });
    } });
  };

  /* ===== 모아 보기(타로 카드·12별자리·MBTI 16유형) ===== */
  C.dictPage = function(o){
    function links(){ return C.navChips().concat((o.extra || []).map(function(x){ return [x[0], function(){ location.href = x[1]; }]; })); }
    C.init({ root: o.root, start: function(){
      var list = $(o.list);
      C.say(['<b>' + C.title() + '</b><br>' + C.lead()], function(){
        C.say([o.ask], function(){
          C.panel([list], { top: true });
          var h = (location.hash || '').match(o.hash);
          if (h){ open(h[1]); history.replaceState(null, '', location.pathname); }
          C.chips(links()); C.placeholder(o.ph);
        });
      });
      C.onText(function(v){
        var q = v.replace(/\s/g, '').toUpperCase(), hit = null;
        o.items().forEach(function(it){ if (!hit && (it.name.replace(/\s/g, '').toUpperCase().indexOf(q) > -1 || q.indexOf(it.name.replace(/\s/g, '').toUpperCase()) > -1)) hit = it; });
        if (hit){ open(hit.key); return true; }
        C.say(['찾지 못했어요. ' + o.ph + '처럼 적거나 위 목록에서 눌러 주세요.']); return true;
      });
    } });
    function open(key){
      var a = document.getElementById(o.art(key)); if (!a) return;
      var c = freeze(a); c.hidden = false;
      $$('img[data-src]', c).forEach(function(im){ im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); });
      var nm = o.nameOf(a);
      C.say([function(b){ b.classList.add('result'); b.appendChild(c); setTimeout(function(){ toTop(b.parentNode); }, 0); return 0; }], function(){ C.chips([['목록 다시 보기', function(){ C.panel([C.moveList()], { top: true }); C.chips(links()); }]].concat(links())); });
      return nm;
    }
    C.moveList = function(){ return $(o.list); };
    document.addEventListener('click', function(e){
      var a = e.target.closest('a[href^="#"]'); if (!a || !C.log.contains(a)) return;
      var m = a.getAttribute('href').match(o.hash); if (!m) return;
      e.preventDefault(); e.stopPropagation();
      if (busy) return;
      var art = document.getElementById(o.art(m[1]));
      C.me(art ? o.nameOf(art) : m[1]); open(m[1]);
    }, true);
  };

  return C;
})();
