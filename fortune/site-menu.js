/* 셀렉 운세 전체 메뉴 (모든 페이지 공통)
   data-menu 속성이 있는 버튼을 누르면 오른쪽에서 전체 메뉴가 열리고, 닫기(×)나 바깥을 누르면 닫힙니다. */
(function(){
  var css = ''
    + '.sm-sheet{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.6);display:none}'
    + '.sm-sheet.open{display:block}'
    + '.sm-in{position:absolute;top:0;right:0;bottom:0;width:min(86%,380px);background:#13101c;padding:14px 20px 30px;overflow-y:auto;font-family:Pretendard,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#f3f0fa;border-left:1px solid rgba(233,196,124,.2)}'
    + '.sm-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}'
    + '.sm-logo{display:inline-flex;align-items:center;gap:8px;font-size:21px;font-weight:800;color:#e9c47c;text-decoration:none}.sm-logo img{width:30px;height:30px;border-radius:8px}'
    + '.sm-x{width:46px;height:46px;border:0;background:none;color:#fff;font-size:30px;line-height:1;cursor:pointer}'
    + '.sm-in h4{margin:20px 0 4px;font-size:14px;color:#e9c47c;font-weight:700}'
    + '.sm-in a.sm-a{display:block;padding:12px 0;font-size:18px;font-weight:600;color:#f3f0fa;text-decoration:none;border-bottom:1px solid rgba(255,255,255,.09)}'
    + '.sm-in a.sm-a.on{color:#e9c47c}';
  var groups = [
    ['홈', [['셀렉 운세 메인', 'index.html'], ['대화로 운세 고르기', 'home-chat.html']]],
    ['매일 보는 운세', [['오늘의 행운', 'lucky-chat.html'], ['꿈 해몽', 'dream-chat.html']]],
    ['연애 운세', [['MBTI 연애 운세', 'love-chat.html'], ['만남 운세', 'meet-chat.html'], ['연애 운세', 'couple-chat.html'], ['결혼·재물 운세', 'marry-chat.html']]],
    ['정통 운세', [['정통 운세', 'classic-chat.html'], ['사주 보기', 'saju-chat.html'], ['타로 보기', 'tarot-chat.html'], ['점성술 보기', 'star-chat.html']]],
    ['모아 보기', [['타로 카드 78장 뜻', 'tarot-cards-chat.html'], ['12별자리 성격', 'star-signs-chat.html'], ['MBTI 16유형 성격', 'mbti-chat.html']]],
    ['소식', [['오늘의 운세 모음', 'https://fortune.select-link.com/'], ['인스타그램', 'https://www.instagram.com/about_mbti_']]],
    ['보는 방식 바꾸기', [['페이지형으로 보기', 'v1/index.html']]]
  ];
  var base = (document.currentScript && document.currentScript.getAttribute('data-base')) || '';
  var here = location.pathname.split('/').pop() || 'index.html';
  function build(){
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var sh = document.createElement('div'); sh.className = 'sm-sheet'; sh.setAttribute('aria-hidden', 'true');
    var h = '<div class="sm-in" role="dialog" aria-label="전체 메뉴"><div class="sm-top"><a class="sm-logo" href="' + base + 'index.html"><img src="https://select-link.com/wp-content/uploads/2026/11/SL_logo-150x150.png" alt="" width="30" height="30">셀렉 운세</a><button type="button" class="sm-x" aria-label="닫기">×</button></div>';
    groups.forEach(function(g){
      h += '<h4>' + g[0] + '</h4>';
      g[1].forEach(function(it){
        var ext = /^https?:/.test(it[1]);
        h += '<a class="sm-a' + (!ext && it[1] === here ? ' on' : '') + '" href="' + (ext ? it[1] : base + it[1]) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + it[0] + '</a>';
      });
    });
    sh.innerHTML = h + '</div>';
    document.body.appendChild(sh);
    function open(e){ if (e) e.preventDefault(); sh.classList.add('open'); sh.setAttribute('aria-hidden', 'false'); }
    function close(){ sh.classList.remove('open'); sh.setAttribute('aria-hidden', 'true'); }
    sh.querySelector('.sm-x').addEventListener('click', close);
    sh.addEventListener('click', function(e){ if (e.target === sh) close(); });
    document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-menu]'); if (b){ open(e); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
