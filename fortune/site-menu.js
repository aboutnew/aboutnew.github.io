/* 셀렉 운세 전체 메뉴 (모든 페이지 공통)
   data-menu 버튼을 누르면 오른쪽에서 밀려 들어오고, 닫기(×)나 바깥 어두운 곳을 눌러야 닫힙니다. */
(function(){
  var IMG = 'https://select-link.com/wp-content/uploads/2026/11/SL_logo-150x150.png';
  var css = ''
    + '.smw,.smw *{box-sizing:border-box}.smw{position:fixed;inset:0;z-index:100000;visibility:hidden;transition:visibility 0s linear .4s;font-family:Pretendard,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}'
    + '.smw.on{visibility:visible;transition:none}'
    + '.sm-bg{position:absolute;inset:0;background:rgba(6,4,12,.62);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;transition:opacity .35s ease}'
    + '.smw.on .sm-bg{opacity:1}'
    + '.sm-p{position:absolute;top:0;right:0;bottom:0;width:100%;max-width:440px;display:flex;flex-direction:column;overflow-y:auto;color:#f3f0fa;'
    + 'background:radial-gradient(120% 60% at 100% 0%,rgba(139,108,240,.28),transparent 60%),radial-gradient(90% 50% at 0% 100%,rgba(233,196,124,.12),transparent 60%),#120f1c;'
    + 'border-left:1px solid rgba(233,196,124,.22);padding:12px 22px calc(26px + env(safe-area-inset-bottom));transform:translateX(100%);transition:transform .4s cubic-bezier(.22,.8,.2,1)}'
    + '.smw.on .sm-p{transform:none}'
    + '.sm-top{display:flex;align-items:center;justify-content:space-between;min-height:56px}'
    + '.sm-logo{display:inline-flex;align-items:center;gap:9px;font-size:21px;font-weight:800;color:#fff;text-decoration:none}'
    + '.sm-logo img{width:32px;height:32px;border-radius:8px;display:block}'
    + '.sm-x{width:48px;height:48px;border-radius:50%;border:1px solid rgba(233,196,124,.35);background:rgba(26,23,36,.7);color:#e9c47c;font-size:28px;line-height:1;cursor:pointer;transition:transform .3s ease}'
    + '.sm-x:active{transform:rotate(90deg)}'
    + '.sm-l{list-style:none;margin:14px 0 0;padding:0}.sm-l li::before{content:none!important}.smw a{box-shadow:none}'
    + '.sm-l > li{padding:16px 0;border-bottom:1px solid rgba(233,196,124,.14);opacity:0;transform:translateY(12px);transition:opacity .35s ease,transform .35s ease}'
    + '.smw.on .sm-l > li{opacity:1;transform:none}'
    + '.sm-g{display:flex;align-items:center;justify-content:space-between;min-height:44px;font-size:24px;font-weight:800;letter-spacing:-.02em;color:#f3f0fa;text-decoration:none}'
    + '.sm-g::after{content:"›";font-size:26px;color:#e9c47c;font-weight:400}'
    + '.sm-g.on{color:#e9c47c}'
    + '.sm-s{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.sm-s:empty{display:none}'
    + '.sm-s a{display:inline-flex;align-items:center;min-height:44px;padding:0 17px;border-radius:999px;border:1px solid rgba(139,108,240,.45);background:rgba(139,108,240,.14);font-size:16px;font-weight:600;color:#ece6ff;text-decoration:none;transition:background .2s,color .2s,border-color .2s}'
    + '.sm-s a:active{background:#e9c47c;color:#1a1205;border-color:#e9c47c}'
    + '.sm-s a.on{background:linear-gradient(135deg,#f3d89c,#d4a257);color:#1a1205;border-color:transparent}'
    + '.sm-ft{margin-top:auto;padding-top:22px;opacity:0;transition:opacity .4s ease .35s}'
    + '.smw.on .sm-ft{opacity:1}'
    + '.sm-fl{display:flex;flex-wrap:wrap;gap:8px}'
    + '.sm-fl a{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 15px;border-radius:999px;border:1px solid rgba(233,196,124,.35);font-size:15px;font-weight:700;color:#e9c47c;text-decoration:none}'
    + '.sm-fl svg{width:18px;height:18px}'
    + '.sm-brand{margin-top:20px;padding-top:16px;border-top:1px solid rgba(233,196,124,.14)}'
    + '.sm-brand p{margin:0 0 4px;font-size:14px;color:rgba(243,240,250,.6)}'
    + '.sm-brand a{display:inline-flex;align-items:center;min-height:44px;font-size:15px;font-weight:800;letter-spacing:.06em;color:#fff;text-decoration:none}'
    + 'html.sm-lock,html.sm-lock body{overflow:hidden}'
    + '@media (prefers-reduced-motion:reduce){.sm-p,.sm-bg,.sm-l > li,.sm-ft{transition:none!important}}';
  var V1 = !!(document.currentScript && document.currentScript.getAttribute('data-variant') === 'v1');
  var menu = V1 ? [
    ['MBTI 연애 운세', 'fortune-love.html', [['만남', 'fortune-love-meet.html'], ['연애', 'fortune-love-dating.html'], ['결혼·재물', 'fortune-love-marry.html']]],
    ['정통 운세', 'fortune-classic.html', [['타로', 'fortune-classic-tarot.html'], ['사주', 'fortune-classic-saju.html'], ['점성술', 'fortune-classic-star.html']]],
    ['오늘의 행운', 'fortune-lucky.html', [['포춘쿠키', 'fortune-lucky.html#cookie'], ['운세 제비뽑기', 'fortune-lucky.html#omikuji'], ['동전 점', 'fortune-lucky.html#coin'], ['해답의 책', 'fortune-lucky.html#book'], ['행운 번호', 'fortune-lucky.html#number'], ['주사위 행운', 'fortune-lucky.html#dice'], ['화살표 돌리기', 'fortune-lucky.html#arrow'], ['원판 돌리기', 'fortune-lucky.html#wheel']]],
    ['모아 보기', 'fortune-classic-tarot-cards.html', [['타로 카드 뜻', 'fortune-classic-tarot-cards.html'], ['12별자리', 'fortune-classic-star-signs.html'], ['MBTI 16유형', 'fortune-love-mbti.html']]]
  ] : [
    ['MBTI 연애 운세', 'love-chat.html', [['만남', 'meet-chat.html'], ['연애', 'couple-chat.html'], ['결혼·재물', 'marry-chat.html']]],
    ['정통 운세', 'classic-chat.html', [['사주', 'saju-chat.html'], ['토정비결', 'tojeong-chat.html'], ['타로', 'tarot-chat.html'], ['점성술', 'star-chat.html']]],
    ['오늘의 행운', 'lucky-chat.html', [['포춘쿠키', 'lucky-chat.html#cookie'], ['운세 제비뽑기', 'lucky-chat.html#omikuji'], ['동전 점', 'lucky-chat.html#coin'], ['해답의 책', 'lucky-chat.html#book'], ['행운 번호', 'lucky-chat.html#number'], ['주사위 행운', 'lucky-chat.html#dice'], ['화살표 돌리기', 'lucky-chat.html#arrow'], ['원판 돌리기', 'lucky-chat.html#wheel']]],
    ['꿈 해몽', 'dream-chat.html', []],
    ['모아 보기', 'tarot-cards-chat.html', [['타로 카드 뜻', 'tarot-cards-chat.html'], ['12별자리', 'star-signs-chat.html'], ['MBTI 16유형', 'mbti-chat.html']]]
  ];
  var IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>';
  var here = location.pathname.split('/').pop() || 'index.html';
  function build(){
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var el = document.createElement('div'); el.className = 'smw'; el.setAttribute('aria-hidden', 'true');
    var h = '<div class="sm-bg"></div><nav class="sm-p" aria-label="전체 메뉴"><div class="sm-top"><a class="sm-logo" href="index.html"><img src="' + IMG + '" alt="" width="32" height="32">셀렉 운세</a><button type="button" class="sm-x" aria-label="메뉴 닫기">×</button></div><ul class="sm-l">';
    menu.forEach(function(g, i){
      h += '<li style="transition-delay:' + (0.08 + i * 0.06).toFixed(2) + 's"><a class="sm-g' + (g[1] === here && g[0] !== '모아 보기' ? ' on' : '') + '" href="' + g[1] + '">' + g[0] + '</a><div class="sm-s">';
      g[2].forEach(function(s){ h += '<a href="' + s[1] + '"' + (s[1] === here + location.hash || (s[1] === here && s[1].indexOf('#') < 0 && !location.hash) ? ' class="on" aria-current="page"' : '') + '>' + s[0] + '</a>'; });
      h += '</div></li>';
    });
    h += '</ul><div class="sm-ft"><div class="sm-fl">'
      + '<a href="https://fortune.select-link.com/">오늘의 운세 모음</a>'
      + '<a href="https://www.instagram.com/about_mbti_" target="_blank" rel="noopener">' + IG + '인스타그램</a>'
      + (V1 ? '<a href="../index.html">대화형으로 보기</a>' : '<a href="v1/index.html">페이지형으로 보기</a>')
      + '</div><div class="sm-brand"><p>슬기로운 선택, 셀렉 운세</p><a href="https://select-link.com/">SELECT-LINK</a></div></div></nav>';
    el.innerHTML = h; document.body.appendChild(el);
    var opener = null;
    function mark(){ var cur = here + location.hash; [].forEach.call(el.querySelectorAll('.sm-s a'), function(a){ var h = a.getAttribute('href'); var on = h === cur || (h === here && !location.hash); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
    function open(e){ if (e) e.preventDefault(); mark(); opener = document.activeElement; el.classList.add('on'); el.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('sm-lock'); setTimeout(function(){ var x = el.querySelector('.sm-x'); if (x) x.focus({ preventScroll: true }); }, 50); }
    function close(){ el.classList.remove('on'); el.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('sm-lock'); if (opener && opener.focus) opener.focus({ preventScroll: true }); }
    el.querySelector('.sm-x').addEventListener('click', close);
    el.querySelector('.sm-bg').addEventListener('click', close);
    el.querySelector('.sm-p').addEventListener('click', function(e){ if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && el.classList.contains('on')) close(); });
    document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-menu]'); if (b) open(e); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
