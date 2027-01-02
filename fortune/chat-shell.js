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
    ['/fortune/me/', 'saju-chat.html'], ['/fortune/us/', 'saju-chat.html'], ['/fortune/', 'index.html']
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

  /* ===== 입력 팝업: 사용자가 닫기(×)를 눌러야만 닫힙니다 ===== */
  var popEl = null, popEls = [], popClose = null;
  C.pop = function(els, title, onClose){
    if (popEl) C.unpop(true);
    popEl = document.createElement('div'); popEl.className = 'cx-pop';
    popEl.innerHTML = '<span class="cx-pop-t">' + C.esc(title || '정보 넣기') + '</span><button type="button" class="cx-pop-x" aria-label="닫기">×</button><div class="cx-pop-in"><div class="cx-pop-body"></div></div>';
    popClose = onClose || null;
    C.popAdd(els);
    log.appendChild(popEl); log.classList.add('cx-popon');
    popEl.querySelector('.cx-pop-x').addEventListener('click', function(){ C.unpop(); });
  };
  C.popAdd = function(els){ if (!popEl) return; var body = $('.cx-pop-body', popEl); els.forEach(function(el){ if (!el) return; body.appendChild(el); if (popEls.indexOf(el) < 0) popEls.push(el); }); };
  C.popRemove = function(els){ els.forEach(function(el){ if (!el) return; var i = popEls.indexOf(el); if (i > -1){ popEls.splice(i, 1); holder.appendChild(el); } }); };
  C.popTop = function(){ if (popEl) $('.cx-pop-in', popEl).scrollTop = 0; };
  C.isPop = function(){ return !!popEl; };
  C.unpop = function(silent){
    if (!popEl) return;
    popEls.forEach(function(el){ holder.appendChild(el); }); popEls = [];
    popEl.parentNode.removeChild(popEl); popEl = null; log.classList.remove('cx-popon');
    var f = popClose; popClose = null; if (!silent && f) f();
  };
  C.whoText = function(els){
    return els.filter(function(e){ return e && !e.hidden; }).map(function(e){ var c = e.cloneNode(true); $$('button', c).forEach(function(b){ b.parentNode.removeChild(b); }); var t = [], w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) t.push(n.nodeValue); return C.esc(t.join(' ').replace(/\s+/g, ' ').replace(/ ·/g, ' ·').trim()); }).join('<br>');
  };

  /* ===== 입력 페이지: 채팅 전에 카드 그림·설명·입력 칸·개인정보 안내·'알아보기' 버튼을 먼저 보여 줍니다 ===== */
  var IN = null;
  C.detachOut = function(out){ if (outBubble && outEl === out && out.closest('.cx-row')){ outBubble.replaceChild(freeze(out), out); holder.appendChild(out); outBubble = null; } };
  C.intro = function(cfg){
    if (!IN){
      var stageImg = $('.cx-bg'), el = document.createElement('div'); el.className = 'cx-intro';
      var h = '<div class="cx-in-wrap"><div class="cx-in-hero"><img src="' + (stageImg ? stageImg.getAttribute('src') : '') + '" alt=""><div class="cx-in-ht"><small>' + C.esc(cfg.small || '') + '</small><h1>' + C.esc(cfg.title || C.title()) + '</h1></div></div>'
        + '<p class="cx-in-lead">' + (cfg.lead || C.lead()) + '</p>'
        + '<div class="cx-in-sec"><h2>이런 걸 알 수 있어요</h2><div class="cx-in-feat"></div></div>'
        + '<div class="cx-in-sec"><h2>어떻게 풀이하나요?</h2><ol class="cx-in-steps">' + cfg.steps.map(function(st, i){ return '<li><em>' + (i + 1) + '</em><p><b>' + st[0] + '</b><span>' + st[1] + '</span></p></li>'; }).join('') + '</ol></div>'
        + (cfg.why ? '<div class="cx-in-sec"><h2>' + cfg.why[0] + '</h2><div class="cx-in-why">' + cfg.why.slice(1).map(function(x){ return '<p>' + x + '</p>'; }).join('') + '</div></div>' : '')
        + '<div class="cx-in-sec"><h2>' + (cfg.formTitle || '내 정보 넣기') + '</h2>' + (cfg.tabs.length > 1 ? '<div class="cx-in-tabs">' + cfg.tabs.map(function(t, i){ return '<button type="button" data-i="' + i + '">' + t.label + '</button>'; }).join('') + '</div>' : '')
        + '<div class="cx-in-form"></div><p class="cx-in-err" role="alert"></p><div class="cx-in-priv"></div>'
        + '<button type="button" class="cx-in-go">알아보기</button><p class="cx-in-note">재미로 보는 운세예요. 중요한 결정은 스스로 판단해 주세요.</p></div></div>';
      el.innerHTML = h; log.appendChild(el);
      IN = { el: el, cfg: cfg, tab: -1, els: [] };
      var pv = $('.privacy', holder); if (pv) $('.cx-in-priv', el).appendChild(pv);
      $$('.cx-in-tabs button', el).forEach(function(b){ b.addEventListener('click', function(){ C.introTab(+b.getAttribute('data-i')); }); });
      $('.cx-in-go', el).addEventListener('click', function(){
        var err = $('.cx-in-err', el), go = this, t = IN.cfg.tabs[IN.tab]; err.textContent = ''; go.disabled = true;
        t.go(function(ok, msg){
          go.disabled = false;
          if (!ok){ err.textContent = msg || '빠진 칸이 있어요. 빨간 글씨로 표시된 칸을 채워 주세요.'; var e = $('.err:not(:empty)', el) || err; try { e.scrollIntoView({ block: 'center' }); } catch (x) {} return; }
          var i = IN.tab; C.introClose(); IN.cfg.done(i);
        });
      });
    }
    return IN;
  };
  C.introTab = function(i){
    var t = IN.cfg.tabs[i], box = $('.cx-in-form', IN.el);
    IN.els.forEach(function(x){ holder.appendChild(x); }); IN.els = [];
    t.els().forEach(function(x){ if (x){ box.appendChild(x); IN.els.push(x); } });
    IN.tab = i;
    $$('.cx-in-tabs button', IN.el).forEach(function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-i') === i)); });
    var menu = $(t.menu);
    $('.cx-in-feat', IN.el).innerHTML = t.feats ? t.feats.map(function(f){ return '<div><i>✦</i><p><b>' + f[0] + '</b><span>' + f[1] + '</span></p></div>'; }).join('') : menu ? $$('button[data-view]', menu).filter(function(b){ return !b.hidden; }).map(function(b){
      var tt = b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent.trim() : b.textContent.trim(), sm = $('small', b);
      return '<div><i>✦</i><p><b>' + C.esc(tt) + '</b><span>' + C.esc(sm ? sm.textContent : '') + '</span></p></div>'; }).join('') : '';
    $('.cx-in-err', IN.el).textContent = '';
  };
  C.introOpen = function(cfg, i, msg){
    C.intro(cfg); C.unpop(true); C.chips([]);
    C.introTab(i || 0);
    log.classList.add('cx-introon'); stage.classList.add('cx-introon');
    IN.el.scrollTop = 0; if (msg) $('.cx-in-err', IN.el).textContent = msg;
  };
  C.introClose = function(){
    if (!IN) return;
    IN.els.forEach(function(x){ holder.appendChild(x); }); IN.els = [];
    log.classList.remove('cx-introon'); stage.classList.remove('cx-introon');
  };
  C.isIntro = function(){ return !!IN && log.classList.contains('cx-introon'); };

  C.start = null;
  C.restart = function(){
    C.unpop(true); C.introClose();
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

  /* ===== 메뉴형 페이지(만남·연애·결혼·점성술·타로) 기본 흐름 =====
     정보 입력은 팝업에서 하고, 팝업은 사용자가 닫기(×)를 눌러야만 닫힙니다. */
  C.menuPage = function(o){
    var out = $(o.out), menu = $(o.menu), priv = null, hint = null;
    function inputEls(){
      var els = o.input.map(function(sel){ return $(sel); });
      if (!priv) priv = C.privacy(); if (priv) els.push(priv);
      if (!hint){ hint = document.createElement('p'); hint.className = 'cx-pop-hint'; hint.textContent = '다 넣으셨으면 오른쪽 위 닫기(×)를 누르고, 아래에서 보고 싶은 운세를 골라 주세요.'; }
      els.push(hint); return els;
    }
    function whoEls(){ return (o.who || []).map(function(sel){ return $(sel); }); }
    var ICFG = o.steps ? { small: o.small, steps: o.steps, why: o.why, formTitle: o.formTitle,
      tabs: [{ label: '', menu: o.menu, els: function(){ return o.input.map(function(sel){ return $(sel); }); }, go: function(cb){
        C.detachOut(out);
        var b = $$('button[data-view]', menu).filter(function(x){ return !x.hidden; })[0];
        out.innerHTML = ''; b.click(); var ok = out.innerHTML.replace(/\s/g, '') !== '';
        out.innerHTML = ''; if (window.SLX) SLX.pick(menu, ''); cb(ok);
      } }],
      done: function(){ var w = C.whoText(whoEls()); C.say([(w ? '이 정보로 볼게요.<br><b>' + w + '</b>' : '좋아요, 시작해 볼게요.'), o.ask || '보고 싶은 운세를 아래에서 골라 주세요.'], showMenu); } } : null;
    function openInput(msg){
      if (ICFG){ C.introOpen(ICFG, 0, typeof msg === 'string' ? msg : ''); return; }
      C.pop(inputEls(), o.popTitle || '내 정보 넣기', function(){
        var w = C.whoText(whoEls());
        if (w) C.say(['이 정보로 볼게요.<br><b>' + w + '</b>', o.ask || '보고 싶은 운세를 아래에서 골라 주세요.'], showMenu);
        else C.say([o.ask || '보고 싶은 운세를 아래에서 골라 주세요. 정보를 아직 안 넣으셨으면 \'정보 넣기·수정\'을 눌러 주세요.'], showMenu);
      });
      showMenu();
    }
    function showMenu(){
      var list = C.menuChips(menu, pick);
      if (o.input) list.push(['정보 넣기·수정', openInput]);
      C.chips(list.concat(C.navChips()));
    }
    function pick(b, t){
      var ok = C.result(out, function(){ b.click(); });
      if (!ok){ if (ICFG){ openInput('빠진 정보가 있어요. 빨간 글씨로 표시된 칸을 채우고 \'알아보기\'를 눌러 주세요.'); return; } C.say(['빠진 정보가 있어요. 팝업에서 빨간 글씨로 표시된 칸을 채우고 닫기(×)를 눌러 주세요.'], openInput); return; }
      showMenu();
    }
    C.init({ root: o.root, reset: function(){ var r = $(o.refresh); if (r) r.click(); }, start: function(){
      out.innerHTML = ''; if (window.SLX) SLX.pick(menu, '');
      var msgs = ['<b>' + C.title() + '</b><br>' + C.lead()];
      if (o.intro) msgs = msgs.concat(o.intro);
      if (ICFG){ openInput(); return; }
      C.say(msgs, function(){
        if (!o.input){ C.say([o.ask || '보고 싶은 것을 골라 주세요.'], showMenu); return; }
        var w = C.whoText(whoEls());
        if (w) C.say(['저장해 둔 정보가 있어요.<br><b>' + w + '</b>', '이 정보로 볼게요. 바꾸려면 \'정보 넣기·수정\'을 눌러 주세요.', o.ask || '보고 싶은 운세를 아래에서 골라 주세요.'], showMenu);
        else C.say([(o.formHint || '먼저 정보를 넣어 주세요.') + ' 팝업에서 넣고 닫기(×)를 누르면 돼요.'], openInput);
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
