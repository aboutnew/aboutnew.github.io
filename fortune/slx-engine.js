/* ===== 셀렉링크 운세 공통 엔진: 사주 계산 · 입력 폼 · 저장 ===== */
var SLX = (function(){
  var X = {};
  X.ST = ['갑','을','병','정','무','기','경','신','임','계'];
  X.STH = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  X.BR = ['자','축','인','묘','진','사','오','미','신','유','술','해'];
  X.BRH = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  X.EL = ['목','화','토','금','수'];
  X.ELH = ['木','火','土','金','水'];
  X.BR_EL = [4,2,0,0,2,1,1,2,3,3,2,4];
  X.BR_MAIN = [9,5,0,1,4,2,3,5,6,7,4,8];
  X.DDI = ['쥐','소','범','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
  X.SIGNS = ['양자리','황소자리','쌍둥이자리','게자리','사자자리','처녀자리','천칭자리','전갈자리','사수자리','염소자리','물병자리','물고기자리'];
  X.MBTIS = ['ISTJ','ISFJ','INFJ','INTJ','ISTP','ISFP','INFP','INTP','ESTP','ESFP','ENFP','ENTP','ESTJ','ESFJ','ENFJ','ENTJ'];
  X.HOURS = ['모름','자시 (23:30~01:29)','축시 (01:30~03:29)','인시 (03:30~05:29)','묘시 (05:30~07:29)','진시 (07:30~09:29)','사시 (09:30~11:29)','오시 (11:30~13:29)','미시 (13:30~15:29)','신시 (15:30~17:29)','유시 (17:30~19:29)','술시 (19:30~21:29)','해시 (21:30~23:29)'];
  X.TG_SCORE = {'정관':10,'정인':9,'정재':8,'식신':8,'편재':6,'편인':4,'비견':3,'상관':1,'편관':-1,'겁재':-2};

  X.$ = function(id){ return document.getElementById(id); };
  X.esc = function(t){ var d=document.createElement('div'); d.textContent = t==null?'':String(t); return d.innerHTML; };
  X.clamp = function(v,lo,hi){ return Math.max(lo==null?45:lo, Math.min(hi==null?95:hi, Math.round(v))); };

  /* 날짜 */
  X.todayKST = function(){
    try{ var s=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul'}).format(new Date()).split('-'); return {y:+s[0],m:+s[1],d:+s[2]}; }
    catch(e){ var d=new Date(); return {y:d.getFullYear(),m:d.getMonth()+1,d:d.getDate()}; }
  };
  X.dateKey = function(s){ return s.y+'-'+(s.m<10?'0':'')+s.m+'-'+(s.d<10?'0':'')+s.d; };
  X.validSolar = function(y,m,d){ var t=new Date(Date.UTC(y,m-1,d)); return t.getUTCFullYear()===y&&t.getUTCMonth()===m-1&&t.getUTCDate()===d; };
  X.toSolar = function(y,m,d,lunar,leap){
    if (!lunar) return X.validSolar(y,m,d)?{y:y,m:m,d:d}:null;
    if (typeof KoreanLunarCalendar==='undefined') return 'nolib';
    var c=new KoreanLunarCalendar(); if(!c.setLunarDate(y,m,d,!!leap)) return null;
    var s=c.getSolarCalendar(); return {y:s.year,m:s.month,d:s.day};
  };
  X.dayIndex = function(s){ var diff=Math.round((Date.UTC(s.y,s.m-1,s.d)-Date.UTC(2000,0,1))/86400000); return ((54+diff)%60+60)%60; }; /* 2000-01-01 = 戊午 */
  X.dayPillar = function(s){ var i=X.dayIndex(s); return [i%10, i%12]; };
  var TERM_DAY = [6,4,6,5,6,6,7,8,8,8,7,7];   /* 절기 시작일 평균값 (하루 차이 날 수 있음) */
  X.sajuYear = function(s){ return (s.m<2 || (s.m===2 && s.d<4)) ? s.y-1 : s.y; };
  X.pillars = function(s, hourIdx){
    var sy = X.sajuYear(s), yS=((sy-4)%10+10)%10, yB=((sy-4)%12+12)%12;
    var mB = s.d>=TERM_DAY[s.m-1] ? s.m%12 : (s.m+11)%12;
    var mS = ((yS%5)*2 + 2 + (mB-2+12)%12) % 10;
    var dp = X.dayPillar(s);
    var p = {y:[yS,yB], m:[mS,mB], d:dp, sajuYear:sy};
    if (hourIdx!=null && hourIdx>=0) p.h = [((dp[0]%5)*2 + hourIdx)%10, hourIdx];
    return p;
  };
  X.monthPillarOf = function(s){ return X.pillars(s,-1).m; };
  X.elCount = function(p){
    var cnt=[0,0,0,0,0], ch=[p.y,p.m,p.d]; if (p.h) ch.push(p.h);
    ch.forEach(function(c){ cnt[Math.floor(c[0]/2)]++; cnt[X.BR_EL[c[1]]]++; });
    return cnt;
  };
  X.tenGod = function(me, other){
    var a=Math.floor(me/2), b=Math.floor(other/2), same=(me%2)===(other%2), r=(b-a+5)%5;
    return [['비견','겁재'],['식신','상관'],['편재','정재'],['편관','정관'],['편인','정인']][r][same?0:1];
  };
  X.TG_GROUP = {'비견':'비겁','겁재':'비겁','식신':'식상','상관':'식상','편재':'재성','정재':'재성','편관':'관성','정관':'관성','편인':'인성','정인':'인성'};
  X.rel = function(x, y){
    var pair=[x,y].sort(function(a,b){return a-b;}).join('-');
    if ({'0-6':1,'1-7':1,'2-8':1,'3-9':1,'4-10':1,'5-11':1}[pair]) return '충';
    if ({'0-1':1,'2-11':1,'3-10':1,'4-9':1,'5-8':1,'6-7':1}[pair]) return '합';
    var SAM=[[8,0,4],[2,6,10],[11,3,7],[5,9,1]];
    for (var i=0;i<SAM.length;i++) if (x!==y && SAM[i].indexOf(x)>-1 && SAM[i].indexOf(y)>-1) return '합';
    if ({'0-7':1,'1-6':1,'2-5':1,'3-4':1,'8-11':1,'9-10':1}[pair]) return '해';
    if ({'1-10':1,'7-10':1}[pair] || (x===y && [4,6,9,11].indexOf(x)>-1)) return '형';
    return '';
  };
  X.stemRel = function(a, b){   /* 두 천간의 관계 */
    if (Math.abs(a-b)===5) return '합';
    var ea=Math.floor(a/2), eb=Math.floor(b/2);
    if (ea===eb) return '같음';
    if ((ea+1)%5===eb || (eb+1)%5===ea) return '생';
    return '극';
  };
  X.signIdx = function(s){
    var md=s.m*100+s.d;
    if (md>=321&&md<=419) return 0; if (md>=420&&md<=520) return 1; if (md>=521&&md<=621) return 2;
    if (md>=622&&md<=722) return 3; if (md>=723&&md<=822) return 4; if (md>=823&&md<=922) return 5;
    if (md>=923&&md<=1022) return 6; if (md>=1023&&md<=1121) return 7; if (md>=1122&&md<=1221) return 8;
    if (md>=1222||md<=119) return 9; if (md>=120&&md<=218) return 10; return 11;
  };
  X.ddiIdx = function(y){ return ((y-4)%12+12)%12; };
  X.ilganName = function(stem){ return X.ST[stem] + X.EL[Math.floor(stem/2)]; };

  /* 저장 */
  X.load = function(key){ try{ return JSON.parse(localStorage.getItem(key)); }catch(e){ return null; } };
  X.save = function(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch(e){} };
  X.remove = function(key){ try{ localStorage.removeItem(key); }catch(e){} };
  X.PROFILE_KEY = 'sl_fortune_profile_v1';

  /* 저장한 사람: 결과를 본 사람을 이 브라우저에 최대 8명까지 기억해 두고, 입력란 위에서 눌러 바로 불러옵니다 */
  X.PEOPLE_KEY = 'sl_fortune_people_v1'; X.PEOPLE_MAX = 8;
  X.people = function(){ var a=X.load(X.PEOPLE_KEY); return (a&&a.length)?a.filter(function(p){ return p&&p.solar&&p.gender&&p.y; }):[]; };
  X.personKey = function(p){ return [String(p.name||'').trim(),p.cal||'solar',p.leap?1:0,p.y,p.m,p.d,(p.hour==null?-1:p.hour),p.gender].join('|'); };
  X.peopleAdd = function(p){ if (!p||!p.solar) return; var k=X.personKey(p), a=X.people().filter(function(x){ return X.personKey(x)!==k; });
    a.unshift({name:String(p.name||'').trim(),cal:p.cal||'solar',leap:!!p.leap,y:p.y,m:p.m,d:p.d,hour:(p.hour==null?-1:p.hour),gender:p.gender,mbti:p.mbti||'',solar:p.solar});
    X.save(X.PEOPLE_KEY, a.slice(0,X.PEOPLE_MAX)); X.pplRefresh(); };
  X.peopleDel = function(k){ X.save(X.PEOPLE_KEY, X.people().filter(function(x){ return X.personKey(x)!==k; })); X.pplRefresh(); };
  X._ppl = [];   /* 화면에 있는 '저장한 사람' 줄들 */
  X.pplRefresh = function(){ X._ppl.forEach(function(f){ f(); }); };
  X.personLabel = function(p){ return String(p.name||'').trim() || ((p.cal==='lunar'?'음력 ':'')+p.y+'.'+p.m+'.'+p.d+'생'); };
  X.personSub = function(p){ return (p.cal==='lunar'?'음 ':'')+p.y+'.'+p.m+'.'+p.d+' · '+(p.gender==='M'?'남성':'여성')+(p.mbti?' · '+p.mbti:''); };
  X._pplRefreshBound = false;

  X.summary = function(p){
    var s=p.solar, sy=X.sajuYear(s), dp=X.dayPillar(s);
    return (p.name ? p.name + ' · ' : '') + String(sy).slice(2) + '년생 ' + X.DDI[X.ddiIdx(sy)] + '띠 · ' + X.SIGNS[X.signIdx(s)] + ' · ' + X.ilganName(dp[0]) + ' 일간' + (p.mbti ? ' · ' + p.mbti : '');
  };

  /* 입력 폼: container 안에 폼을 만들고 값을 읽고 쓰는 함수를 돌려줍니다 */
  X.form = function(container, pre, opts){
    opts = opts || {};
    var h = '<div class="ppl" id="'+pre+'-ppl" hidden></div>';
    var mbtiOpen = true;   /* MBTI는 접지 않고 바로 보여 줍니다 */
    var nameH = '<label class="f" for="'+pre+'-name">'+(opts.nameLabel||'이름 또는 닉네임 (선택)')+'</label><input type="text" id="'+pre+'-name" maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+(opts.placeholder||'예: 셀렉')+'">';
    var mbtiH = '<label class="f" for="'+pre+'-mbti">MBTI'+(opts.mbtiRequired?'':' (선택)')+'</label><select id="'+pre+'-mbti"></select><div class="err" id="'+pre+'-errm"></div>';
    h += nameH;
    h += '<label class="f">생년월일</label><div style="margin-bottom:8px"><span class="seg seg2" role="group" aria-label="양력 음력 선택" id="'+pre+'-cal"><button type="button" data-v="solar" aria-pressed="true">양력</button><button type="button" data-v="lunar" aria-pressed="false">음력</button></span><label class="check" id="'+pre+'-leapw" hidden><input type="checkbox" id="'+pre+'-leap"> 윤달</label></div>';
    h += '<div class="row"><select id="'+pre+'-y" aria-label="태어난 해"></select><select id="'+pre+'-m" aria-label="태어난 달"></select><select id="'+pre+'-d" aria-label="태어난 날"></select></div><div class="err" id="'+pre+'-errd"></div>';
    h += '<p class="f-hint" id="'+pre+'-hint">생년월일을 고르면 다음 항목이 나타나요.</p>';
    h += '<div class="f-rest" id="'+pre+'-rest" hidden>';
    h += '<label class="f" for="'+pre+'-h">태어난 시간</label><div class="hrow"><select id="'+pre+'-h"></select><button type="button" class="hunk" id="'+pre+'-hunk" aria-pressed="false">모름</button></div>';
    h += '<label class="f">성별</label><span class="seg seg2" role="group" aria-label="성별 선택" id="'+pre+'-g"><button type="button" data-v="F" aria-pressed="false">여성</button><button type="button" data-v="M" aria-pressed="false">남성</button></span><div class="err" id="'+pre+'-errg"></div>';
    if (mbtiOpen) h += mbtiH;
    if (!mbtiOpen) h += '<button type="button" class="f-opt" id="'+pre+'-optb" aria-expanded="false">MBTI 더하기 <small>(선택)</small></button><div class="f-optbox" id="'+pre+'-opt" hidden>'+mbtiH+'</div>';
    h += '</div>';
    container.innerHTML = h;
    var $ = function(s){ return X.$(pre+'-'+s); };
    var cal='solar', g='';
    function opt(sel,v,t){ var o=document.createElement('option'); o.value=v; o.textContent=t; sel.appendChild(o); }
    var ty = X.todayKST().y;
    opt($('y'),'','년'); for (var y=ty;y>=1930;y--) opt($('y'),y,y+'년');
    opt($('m'),'','월'); for (var m=1;m<=12;m++) opt($('m'),m,m+'월');
    opt($('d'),'','일'); for (var d=1;d<=31;d++) opt($('d'),d,d+'일');
    for (var i=0;i<X.HOURS.length;i++) opt($('h'),i-1,X.HOURS[i]);
    opt($('mbti'),'',opts.mbtiRequired?'MBTI 선택':'선택 안 함'); X.MBTIS.forEach(function(t){ opt($('mbti'),t,t); });
    function seg(box,v){ var bs=box.querySelectorAll('button'); for (var i=0;i<bs.length;i++) bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-v')===v?'true':'false'); }
    $('cal').addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; cal=b.getAttribute('data-v'); seg(this,cal); $('leapw').hidden=cal!=='lunar'; $('errd').textContent=''; });
    $('g').addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; g=b.getAttribute('data-v'); seg(this,g); $('errg').textContent=''; });
    ['y','m','d'].forEach(function(k){ $(k).addEventListener('change',function(){ $('errd').textContent=''; }); });
    $('mbti').addEventListener('change',function(){ $('errm').textContent=''; });
    /* 한 단계씩: 생년월일을 다 고르면 시간·성별이 나타납니다 */
    function reveal(){ if ($('rest').hidden){ $('rest').hidden=false; $('hint').hidden=true; } }
    function openOpt(o){ if (!$('opt')) return; $('opt').hidden=!o; $('optb').setAttribute('aria-expanded', o?'true':'false'); $('optb').classList.toggle('on',o); }
    function hunkSet(on){ $('hunk').setAttribute('aria-pressed', on?'true':'false'); if (on) $('h').value='-1'; $('h').classList.toggle('dim', on); }
    ['y','m','d'].forEach(function(k){ $(k).addEventListener('change',function(){ if ($('y').value&&$('m').value&&$('d').value) reveal(); }); });
    $('hunk').addEventListener('click', function(){ hunkSet(this.getAttribute('aria-pressed')!=='true'); });
    $('h').addEventListener('change', function(){ hunkSet(this.value==='-1' && $('hunk').getAttribute('aria-pressed')==='true'); });
    if ($('optb')) $('optb').addEventListener('click', function(){ openOpt($('opt').hidden); });
    /* 저장한 사람 줄 */
    var pplBox=$('ppl'), pplSel='';
    function pplDraw(){
      var a=X.people(); pplBox.hidden=!a.length; if (!a.length){ pplBox.innerHTML=''; return; }
      pplBox.innerHTML='<div class="ppl-h"><span>저장한 사람</span><small>누르면 바로 채워집니다</small></div><div class="ppl-list">'+a.map(function(p){ var k=X.personKey(p);
        return '<span class="ppl-item"><button type="button" class="ppl-pick" data-k="'+X.esc(k)+'" aria-pressed="'+(k===pplSel?'true':'false')+'"><b>'+X.esc(X.personLabel(p))+'</b><small>'+X.esc(X.personSub(p))+'</small></button><button type="button" class="ppl-del" data-k="'+X.esc(k)+'" aria-label="'+X.esc(X.personLabel(p))+' 지우기">×</button></span>'; }).join('')+'</div>';
    }
    pplBox.addEventListener('click', function(e){
      var d=e.target.closest('.ppl-del'); if (d){ var dk=d.getAttribute('data-k'); if (dk===pplSel) pplSel=''; X.peopleDel(dk); return; }
      var b=e.target.closest('.ppl-pick'); if (!b) return; var k=b.getAttribute('data-k'), p=X.people().filter(function(x){ return X.personKey(x)===k; })[0]; if (!p) return;
      pplSel=k; api.write(p); container.querySelectorAll('.err').forEach(function(x){ x.textContent=''; }); pplDraw();
    });
    X._ppl.push(pplDraw); pplDraw();
    if (!X._pplRefreshBound){ X._pplRefreshBound=true;   /* ↻ 새로고침을 누르면 저장한 사람도 함께 지웁니다 (개인정보 안내와 같게) */
      document.addEventListener('click', function(e){ var r=e.target.closest&&e.target.closest('[id$="-refresh"]'); if (r){ X.remove(X.PEOPLE_KEY); X.pplRefresh(); } }, true); }
    var api = {
      read: function(){
        var y=+$('y').value, m=+$('m').value, d=+$('d').value, ok=true, sol=null;
        if (!y||!m||!d){ $('errd').textContent='생년월일을 모두 선택해 주십시오.'; ok=false; }
        else {
          sol = X.toSolar(y,m,d,cal==='lunar',$('leap').checked);
          if (sol==='nolib'){ $('errd').textContent='음력 변환 기능을 불러오지 못했습니다. 새로고침 후 다시 시도해 주십시오.'; ok=false; }
          else if (!sol){ $('errd').textContent = cal==='lunar' ? '없는 음력 날짜입니다. 윤달 여부를 확인해 주십시오.' : '없는 날짜입니다. 다시 확인해 주십시오.'; ok=false; }
        }
        if (!g){ $('errg').textContent='성별을 선택해 주십시오.'; ok=false; }
        if (opts.mbtiRequired && !$('mbti').value){ $('errm').textContent='MBTI를 선택해 주십시오.'; ok=false; }
        if (!ok){ reveal(); var e=container.querySelector('.err:not(:empty)'); if (e) e.scrollIntoView({block:'center',behavior:'smooth'}); return null; }
        var res={name:$('name').value.trim(), cal:cal, leap:$('leap').checked, y:y, m:m, d:d, hour:+$('h').value, gender:g, mbti:$('mbti').value, solar:sol};
        pplSel=X.personKey(res); X.peopleAdd(res); return res;
      },
      write: function(p){
        if (!p) return;
        $('name').value=p.name||''; cal=p.cal||'solar'; seg($('cal'),cal); $('leapw').hidden=cal!=='lunar'; $('leap').checked=!!p.leap;
        $('y').value=p.y; $('m').value=p.m; $('d').value=p.d; $('h').value=(p.hour==null?-1:p.hour); g=p.gender||''; seg($('g'),g); $('mbti').value=p.mbti||'';
        reveal(); hunkSet(p.hour==null||p.hour<0); if (!mbtiOpen&&p.mbti) openOpt(true);
      },
      reset: function(){ container.querySelectorAll('select').forEach(function(s){ s.selectedIndex=0; }); $('name').value=''; cal='solar'; seg($('cal'),'solar'); g=''; seg($('g'),''); $('leapw').hidden=true; $('leap').checked=false; $('h').value='-1'; hunkSet(false); openOpt(false); $('rest').hidden=true; $('hint').hidden=false; container.querySelectorAll('.err').forEach(function(x){ x.textContent=''; }); }
    };
    return api;
  };

  /* 결과 고르는 버튼 묶음 */
  X.menu = function(box, onPick){
    box.addEventListener('click', function(e){
      var b=e.target.closest('button[data-view]'); if(!b) return;
      X.pick(box, b.getAttribute('data-view')); onPick(b.getAttribute('data-view'));
    });
  };
  X.pick = function(box, v){ var bs=box.querySelectorAll('button[data-view]'); for (var i=0;i<bs.length;i++) bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-view')===v?'true':'false'); };

  /* "자세히 보기" 펼치기 */
  X.bindMore = function(root){
    root.addEventListener('click', function(e){
      var b=e.target.closest('.more'); if(!b) return;
      if (e.slMoreDone) return; e.slMoreDone=true;   /* 영역이 겹쳐 있어도 한 번만 열고 닫습니다 */
      var open=b.getAttribute('aria-expanded')!=='true';
      b.setAttribute('aria-expanded', open?'true':'false');
      X.$(b.getAttribute('data-target')).hidden=!open;
      b.textContent = open ? b.textContent.replace('자세히 보기','접기') : b.textContent.replace('접기','자세히 보기');
    });
  };
  X.more = function(id, label){ return '<button type="button" class="more" aria-expanded="false" data-target="'+id+'">'+label+' 자세히 보기</button><div class="detail" id="'+id+'" hidden></div>'; };
  X.bar = function(label, score, text){ return '<div><div class="bar-head"><span>'+label+'</span><b>'+score+'점</b></div><div class="bar"><i style="width:'+score+'%"></i></div>'+(text?'<div class="bar-text">'+text+'</div>':'')+'</div>'; };
  X.hlist = function(rows, opt){
    opt = opt||{};
    var best = rows.reduce(function(a,b){ return b.v>a.v?b:a; }), bad = rows.reduce(function(a,b){ return b.v<a.v?b:a; });
    return '<div class="hlist">' + rows.map(function(r){
      var cls = opt.mark===false ? '' : (r===best?' best':r===bad?' bad':'');
      return '<div class="hrow'+cls+'"><span class="lab'+(opt.wide?' wide':'')+'">'+r.l+'</span><span class="trk"><i style="width:'+Math.max(6,(r.v-30)*1.45)+'%"></i></span><span class="val">'+r.v+'</span></div>';
    }).join('') + '</div>';
  };
  /* 행운 숫자·컬러를 크게 보여 주는 타일. items: [[라벨, 값, 'num'|'color'|'text'], ...] */
  var COLOR_HEX={'로즈핑크':'#f4a6b8','스카이블루':'#8fc8f0','민트':'#9fe3cf','라벤더':'#b9a6e8','코랄':'#ff8a70','네이비':'#1f2f5c','레몬옐로':'#f7e36b','올리브그린':'#7c8a3c','버건디':'#7d1f35','아이보리':'#f6f0dc','실버':'#c7ccd3','골드':'#d4af37',
    '옐로':'#f2d14b','노랑':'#f2d14b','베이지':'#e3cfae','블루':'#3a6ee0','파랑':'#3a6ee0','블랙':'#111111','검정':'#111111','화이트':'#ffffff','흰색':'#ffffff','레드':'#d9373b','빨강':'#d9373b','그린':'#3a9a5b','초록':'#3a9a5b','퍼플':'#7d4bc2','보라':'#7d4bc2',
    '오렌지':'#f08a24','주황':'#f08a24','핑크':'#f29bb8','브라운':'#8a5a35','그레이':'#9aa0a8','회색':'#9aa0a8','와인':'#722f37','카키':'#6b6b3a','하늘':'#8fc8f0','청록':'#1f9e9a','남색':'#1f2f5c','연두':'#a6d65a','크림':'#f7ecc8','차콜':'#36393f','피치':'#ffbe9e'};
  X.lucky = function(items, cls){
    return '<div class="lucky'+(cls?' '+cls:'')+'">'+items.map(function(it){
      var v=String(it[1]), body;
      if (it[2]==='color'){
        var sw=v.split(/[·,\/]/).map(function(n){ var hex=COLOR_HEX[n.replace(/\s/g,'')]; return hex?'<i style="background:'+hex+'"></i>':''; }).join('');
        body=(sw?'<span class="sw">'+sw+'</span>':'')+'<b class="lv-text">'+X.esc(v)+'</b>';
      } else if (it[2]==='num') body='<b class="lv-num">'+X.esc(v)+'</b>';
      else body='<b class="lv-text">'+X.esc(v)+'</b>';
      return '<div class="lt"><span class="ll">'+X.esc(it[0])+'</span>'+body+'</div>';
    }).join('')+'</div>';
  };

  X.band = function(v,hi,mid,lo){ return v>=82?hi:v>=70?mid:lo; };

  /* 우주 배경: 셀렉링크(select-link.com) 메인과 같은 WebGL 행성·별 배경 */
  /* 배경 행성 색 테마: 기본(gold) / 연애(love: 핑크 #FF0080 + 퍼플 #BA00FD) */
  X.PALETTES = {blue:[['vec3(.004,.003,.002)','vec3(.0015,.0025,.0055)'],['vec3(1.,.95,.84)','vec3(.71,.82,1.)'],['vec3(.12,.08,.03)','vec3(.018,.10,.52)'],['vec3(.50,.38,.18)*exp(-edge','vec3(.05,.23,.87)*exp(-edge'],['vec3(.043,.031,.02),vec3(.227,.165,.078)','vec3(.007,.013,.041),vec3(.045,.145,.43)'],['vec3(.30,.22,.10),vec3(.55,.43,.24)','vec3(.045,.18,.56),vec3(.27,.49,.76)'],['vec3(.478,.353,.165)','vec3(.083,.23,.75)'],['vec3(.50,.38,.18)*exp(edge','vec3(.32,.63,1.)*exp(edge']], love:[
    ['vec3(.004,.003,.002)','vec3(.004,.002,.004)'],['vec3(1.,.95,.84)','vec3(1.,.9,.97)'],
    ['vec3(.12,.08,.03)','vec3(.20,.0,.16)'],['vec3(.50,.38,.18)*exp(-edge','vec3(.62,.04,.38)*exp(-edge'],
    ['vec3(.043,.031,.02),vec3(.227,.165,.078)','vec3(.05,.01,.06),vec3(.30,.04,.30)'],['vec3(.30,.22,.10),vec3(.55,.43,.24)','vec3(.42,.04,.40),vec3(.80,.30,.66)'],
    ['vec3(.478,.353,.165)','vec3(.73,.0,.99)'],['vec3(.50,.38,.18)*exp(edge','vec3(.68,.02,.36)*exp(edge']]};

  /* 등장 애니메이션: 항목 페이드인 + 숫자 카운트업 + 막대 그래프 차오르기 */
  X.anim = function(root){
    if (!root || root.__slxAnim) return; root.__slxAnim = 1;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;
    var REVEAL = '.box,.pick,.bn,.stp-i,.steps li,.hrow,.lt,.tl li,.kw,.who-bar,.today,.sum,.tip,.how h3,.more-fortune h3,.stage-h,.two > div,.bar-head,.legend';
    var COUNT = '.score-big b,.two > div > b,.val,.bar-head b,.lv-num';
    var BARS = '.bar i,.trk i';
    var SKIP = '.stage,.space,.refresh,.back,form,.formbox';
    function skip(el){ return el.closest(SKIP); }
    function prepCount(el){
      var m = el.textContent.match(/^(\D*)(\d{1,4})(\D*)$/); if (!m || +m[2] < 2) return;
      el.__slxC = m; el.textContent = m[1] + '0' + m[3];
    }
    function count(el){
      var m = el.__slxC; if (!m || el.__slxN) return; el.__slxN = 1;
      var to = +m[2], t0 = null, dur = 900 + Math.min(to, 100) * 4;
      function step(t){ if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = m[1] + Math.round(to * e) + m[3]; if (k < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    }
    function bar(el){
      var w = el.__slxW; if (!w || el.__slxB) return; el.__slxB = 1;
      el.style.transition = 'width 1.1s cubic-bezier(.2,.7,.2,1)'; el.style.width = w;
    }
    var batch = [], timer = 0;
    var io = new IntersectionObserver(function(list){
      list.forEach(function(en){ if (!en.isIntersecting) return; io.unobserve(en.target); batch.push(en.target); });
      if (!timer) timer = requestAnimationFrame(function(){
        timer = 0;
        batch.sort(function(a,b){ return a.compareDocumentPosition(b) & 2 ? 1 : -1; });
        batch.forEach(function(el, i){
          if (el.classList.contains('slx-rv')){ el.style.setProperty('--slx-d', Math.min(i, 6) * 70 + 'ms'); el.classList.add('slx-in'); }
          setTimeout(function(){
            if (el.matches(COUNT)) count(el);
            if (el.matches(BARS)) bar(el);
          }, Math.min(i, 6) * 70 + 120);
        });
        batch = [];
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    function scan(node){
      if (!node || node.nodeType !== 1) return;
      var list = [];
      if (node.matches && (node.matches(REVEAL) || node.matches(COUNT) || node.matches(BARS))) list.push(node);
      Array.prototype.push.apply(list, node.querySelectorAll(REVEAL + ',' + COUNT + ',' + BARS));
      list.forEach(function(el){
        if (el.__slxSeen || skip(el)) return; el.__slxSeen = 1;
        if (el.matches(BARS) && el.style.width){ el.__slxW = el.style.width; el.style.transition = 'none'; el.style.width = '0%'; }
        if (el.matches(COUNT)) prepCount(el);
        if (el.matches(REVEAL)) el.classList.add('slx-rv');
        io.observe(el);
      });
    }
    scan(root);
    new MutationObserver(function(ms){ ms.forEach(function(m){ Array.prototype.forEach.call(m.addedNodes, scan); }); })
      .observe(root, { childList: true, subtree: true });
  };
  X.space = function(root, videoUrl, theme){
    try { X.anim(root); } catch (e) {}
    var wrap=document.createElement('div'); wrap.className='space'; wrap.setAttribute('aria-hidden','true');
    wrap.innerHTML='<div class="space-in"><canvas class="sl-fluid"></canvas></div>';
    root.insertBefore(wrap, root.firstChild);
    if (videoUrl){
      var inner=wrap.firstChild, v=document.createElement('video'); v.src=videoUrl; v.muted=true; v.autoplay=true; v.loop=true; v.playsInline=true; v.setAttribute('playsinline','');
      inner.insertBefore(v, inner.firstChild); wrap.classList.add('has-video'); v.play && v.play().catch(function(){});
      return;
    }
    (function(document){
    (()=>{
     const canvas=document.querySelector('.sl-fluid');
     const gl=canvas?.getContext('webgl',{alpha:false,antialias:false});
     if(!gl)return;
     const vert='attribute vec2 point;void main(){gl_Position=vec4(point,0.,1.);}';
     let frag=`precision mediump float;
     uniform vec2 resolution;
     uniform float time;
     uniform float progress;
     uniform vec2 pointer;
     float hash(vec2 p){p=fract(p*vec2(.1031,.11369));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
     float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
     float fb(vec2 p){float v=0.,a=.52;for(int i=0;i<6;i++){v+=a*n(p);p=mat2(1.62,1.21,-1.21,1.62)*p+3.;a*=.49;}return v;}
     void main(){
       vec2 uv=gl_FragCoord.xy/resolution;
       float aspect=resolution.x/resolution.y;
       float radius=max(1.08,aspect*.78);
       vec2 d=vec2((uv.x-.5-pointer.x*.025)*aspect,uv.y-.235+radius-pointer.y*.019)/radius;
       float r=length(d);
       vec2 star=uv*vec2(180.,120.)+vec2(time*.48,-time*.22)+pointer*1.35;vec2 cell=floor(star);vec2 f=fract(star)-.5;
       float speck=step(.987,hash(cell))* (1.-smoothstep(.027,.19,length(f)));
       vec2 distant=uv*vec2(235.,160.)+vec2(-time*.19,time*.11)-pointer*.67;
       float far=step(.983,hash(floor(distant)+31.))*(1.-smoothstep(.035,.22,length(fract(distant)-.5)));
       vec3 col=vec3(.004,.003,.002)+(speck*(.21+.66*hash(cell+7.))+far*.22)*vec3(1.,.95,.84);
       float tint=(.76+.24*exp(-abs(d.x-pointer.x*.42)*abs(d.x-pointer.x*.42)*13.))*(.06+1.67*progress);
       float edge=(r-1.)*radius;
       float halo=1.+progress*progress;if(edge>0.){col+=.25*tint*halo*(vec3(.12,.08,.03)*exp(-edge*43./halo)+vec3(.50,.38,.18)*exp(-edge*154./halo));}
       else {
         float z=sqrt(max(0.,1.-r*r));
         vec2 p=vec2(atan(d.x,z)+time*.11,asin(clamp(d.y,-1.,1.)))*13.;
         vec2 warp=vec2(fb(p*.69+2.),fb(p*.68-6.));
         float land=fb(p*1.13+warp*4.1);
         float ragged=fb(p*2.2+warp*6.3);
         float grains=fb(p*6.4+warp*5.);
         float ridges=1.-abs(2.*ragged-1.);
         float cloud=smoothstep(.48,.66,land*.44+ragged*.38+grains*.18);
         float topo=smoothstep(.37,.67,land)*.45+ridges*ridges*ridges*.26;
         float sunlight=exp(edge*12.5)*tint;
         vec3 surface=mix(vec3(.043,.031,.02),vec3(.227,.165,.078),topo);
         surface+=cloud*mix(vec3(.30,.22,.10),vec3(.55,.43,.24),grains);
         col=.25*surface*sunlight*(.3+progress*1.37);
         col+=.25*tint*halo*(vec3(.478,.353,.165)*exp(edge*24./halo)*.22+vec3(.50,.38,.18)*exp(edge*145./halo));
       }
       gl_FragColor=vec4(col,1.);
     }`;
     (X.PALETTES[theme]||[]).forEach(function(r){ frag=frag.split(r[0]).join(r[1]); });
     const program=gl.createProgram();
     for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
       const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
       if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return;
       gl.attachShader(program,shader);gl.deleteShader(shader);
     }
     gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
     gl.useProgram(program);
     const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
     gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
     const point=gl.getAttribLocation(program,'point');gl.enableVertexAttribArray(point);gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
     const resolution=gl.getUniformLocation(program,'resolution'),time=gl.getUniformLocation(program,'time'),progress=gl.getUniformLocation(program,'progress');
     const reduced=matchMedia('(prefers-reduced-motion: reduce)');
     const pointer=gl.getUniformLocation(program,'pointer');
     let targetX=0,targetY=0,currentX=0,currentY=0;
     addEventListener('pointermove',event=>{if(event.pointerType!=='mouse'||reduced.matches)return;targetX=event.clientX/innerWidth*2-1;targetY=1-event.clientY/innerHeight*2;},{passive:true});
     document.documentElement.addEventListener('pointerleave',()=>{targetX=0;targetY=0;});
     addEventListener('blur',()=>{targetX=0;targetY=0;});
     let frame=0,last=-100;
     function draw(now){
       const sc=matchMedia('(max-width:620px)').matches?.6:1;const w=Math.max(1,Math.min(800,Math.round(canvas.clientWidth*sc)));
       const h=Math.max(1,Math.round(w*canvas.clientHeight/Math.max(1,canvas.clientWidth)));
       if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
       gl.viewport(0,0,w,h);gl.uniform2f(resolution,w,h);
       const rotation=reduced.matches?0:now*.001;
       const glow=Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
       canvas.dataset.rotation=rotation.toFixed(2);canvas.dataset.glow=glow.toFixed(3);
       currentX=reduced.matches?0:currentX+(targetX-currentX)*.16;
       currentY=reduced.matches?0:currentY+(targetY-currentY)*.16;
       gl.uniform2f(pointer,currentX,currentY);
       canvas.dataset.pointer=currentX.toFixed(3)+","+currentY.toFixed(3);
       gl.uniform1f(time,rotation);gl.uniform1f(progress,glow);
       gl.drawArrays(gl.TRIANGLES,0,3);
     }
     function animate(now){if(now-last>50){last=now;draw(now);}frame=requestAnimationFrame(animate);}
     function sync(){cancelAnimationFrame(frame);if(document.hidden)return;draw(performance.now());if(!reduced.matches)frame=requestAnimationFrame(animate);}
     addEventListener('resize',()=>draw(performance.now()),{passive:true});
     addEventListener('scroll',()=>{if(reduced.matches)draw(0);},{passive:true});
     document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);sync();
    })();
    })({ querySelector:function(){ return wrap.querySelector('canvas'); }, documentElement:document.documentElement, addEventListener:function(a,b,c){ document.addEventListener(a,b,c); }, get hidden(){ return document.hidden; } });
  };

  /* 2027 정미년 점수 (A그룹 신년운세와 같은 계산) */
  X.MONTHS27 = [[7,1],[8,2],[9,3],[0,4],[1,5],[2,6],[3,7],[4,8],[5,9],[6,10],[7,11],[8,0]];
  X.year27 = function(p){
    var me=p.d[0], cnt=X.elCount(p), tgS=X.tenGod(me,3), tgB=X.tenGod(me,X.BR_MAIN[7]);
    var brs=[p.y[1],p.m[1],p.d[1]]; if (p.h) brs.push(p.h[1]);
    var rels={}; brs.forEach(function(b){ var r=X.rel(b,7); if(r) rels[r]=1; });
    var bal=(cnt[1]<=1?4:cnt[1]>=4?-4:0)+(cnt[2]<=1?4:cnt[2]>=4?-4:0);
    var rs=(rels['합']?5:0)-(rels['충']?7:0)-(rels['형']?4:0)-(rels['해']?3:0);
    var total=X.clamp(52+X.TG_SCORE[tgS]+X.TG_SCORE[tgB]*0.8+rs+bal);
    var months=X.MONTHS27.map(function(mp,i){ var tg=X.tenGod(me,mp[0]); var r=X.rel(p.d[1],mp[1])||X.rel(p.y[1],mp[1]); return {m:i+1,tg:tg,rel:r,score:X.clamp(total+X.TG_SCORE[tg]*1.1-4+(r==='합'?5:r==='충'?-8:r==='형'?-4:r==='해'?-3:0))}; });
    return {total:total, months:months, dayRel:X.rel(p.d[1],7)};
  };
  /* 특정 날짜의 개인 점수 (A그룹 길일 달력과 같은 계산) */
  X.dayScore = function(p, s){
    var dp=X.dayPillar(s), tg=X.tenGod(p.d[0],dp[0]), r=X.rel(p.d[1],dp[1]);
    return {dp:dp, tg:tg, rel:r, score:X.clamp(70+X.TG_SCORE[tg]*1.6+(r==='합'?6:r==='충'?-12:r==='형'?-6:r==='해'?-5:0),40,98)};
  };
  return X;
})();
