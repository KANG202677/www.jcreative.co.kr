(function(){
  // header on scroll
  var hd = document.getElementById('hd');
  function onScroll(){ hd.classList.toggle('scrolled', window.scrollY > 20); }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // mobile menu
  var burger = document.getElementById('burger');
  burger.addEventListener('click', function(){ document.body.classList.toggle('menu-open'); });
  document.querySelectorAll('#nav a').forEach(function(a){
    a.addEventListener('click', function(){ document.body.classList.remove('menu-open'); });
  });

  // active nav
  var links = Array.prototype.slice.call(document.querySelectorAll('#nav a'));
  var secs = links.map(function(a){ return document.querySelector(a.getAttribute('href')); });
  window.addEventListener('scroll', function(){
    var y = window.scrollY + 200, idx = -1;
    secs.forEach(function(s,i){ if (s && s.offsetTop <= y) idx = i; });
    links.forEach(function(a,i){ a.classList.toggle('on', i === idx); });
  }, {passive:true});

  // rotating word
  var words = document.querySelectorAll('#rot b'), w = 0;
  setInterval(function(){
    var cur = words[w]; cur.classList.remove('on'); cur.classList.add('out');
    setTimeout(function(){ cur.classList.remove('out'); }, 600);
    w = (w + 1) % words.length; words[w].classList.add('on');
  }, 2400);

  // ===== content: loaded from /content/*.json (managed via /admin) =====
  function esc(s){ return String(s||'').replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function paras(s){ return String(s||'').split(/\n\s*\n/).map(function(p){ return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>'; }).join(''); }
  function getJSON(p){ return fetch(p + '?v=' + Date.now()).then(function(r){ if(!r.ok) throw 0; return r.json(); }); }

  // texts
  getJSON('content/texts.json').then(function(t){
    document.querySelectorAll('[data-t]').forEach(function(el){
      var v = t[el.dataset.t]; if (v == null || v === '') return;
      if (el.hasAttribute('data-p')) el.innerHTML = paras(v);
      else if (el.hasAttribute('data-ml')) el.innerHTML = esc(v).replace(/\n/g,'<br>');
      else el.textContent = v;
    });
  }).catch(function(){});

  // company info
  getJSON('content/company.json').then(function(c){
    document.querySelectorAll('[data-co]').forEach(function(el){
      var k = el.dataset.co, v = c[k]; if (!v) return;
      el.textContent = v;
      if (el.tagName === 'A' && k === 'email') el.href = 'mai'+'lto:' + v;
      if (el.tagName === 'A' && k === 'tel') el.href = 'tel:' + v.replace(/[^0-9+]/g,'');
    });
    if (c.email) MAIL_TO = c.email;
  }).catch(function(){});

  // clients
  var clGrid = document.getElementById('clGrid');
  getJSON('content/clients.json').then(function(d){
    var items = (d && d.items) || []; if (!items.length || !clGrid) return;
    clGrid.innerHTML = items.map(function(c){
      var src = String(c.logo||'').replace(/^\//,'');
      return '<div class="cl"><img src="'+esc(src)+'" alt="'+esc(c.name)+'"></div>';
    }).join('');
  }).catch(function(){});

  // news + detail modal
  var newsList = document.getElementById('newsList');
  var NEWS = [];
  getJSON('content/news.json').then(function(d){
    NEWS = (d && d.items) || [];
    if (!newsList) return;
    newsList.insertAdjacentHTML('beforeend', NEWS.map(function(n, i){
      return '<button type="button" class="news" data-i="'+i+'"><span class="d">'+esc(n.date)+'</span><span class="c">'+esc(n.cat)+'</span><h4>'+esc(n.title)+'</h4><span class="arr"></span></button>';
    }).join(''));
  }).catch(function(){});
  var nm = document.getElementById('newsModal');
  function openNews(i){
    var n = NEWS[i]; if (!n) return;
    document.getElementById('nmDate').textContent = n.date || '';
    document.getElementById('nmCat').textContent = n.cat || '';
    document.getElementById('nmTitle').textContent = n.title || '';
    document.getElementById('nmBody').innerHTML = paras(n.body);
    var img = document.getElementById('nmImg'); if (n.image){ img.src = String(n.image).replace(/^\//,''); img.style.display='block'; } else { img.removeAttribute('src'); img.style.display='none'; }
    var ln = document.getElementById('nmLink'); if (n.link){ ln.href = n.link; ln.style.display='inline-flex'; } else { ln.style.display='none'; }
    nm.classList.add('open'); nm.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
  }
  function closeNews(){ nm.classList.remove('open'); nm.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }
  if (newsList) newsList.addEventListener('click', function(e){ var b = e.target.closest('.news'); if (b) openNews(+b.dataset.i); });
  if (nm){
    nm.addEventListener('click', function(e){ if (e.target.closest('[data-close]')) closeNews(); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && nm.classList.contains('open')) closeNews(); });
  }

  // email link default (overwritten by company.json)
  var MAIL_TO = 'jcreative' + String.fromCharCode(64) + 'jcreative.co.kr';
  document.querySelectorAll('.js-mail').forEach(function(a){ a.href = 'mai' + 'lto:' + MAIL_TO; });

  // reveal
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:.12, rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.rv').forEach(function(el, i){
    el.style.transitionDelay = ((i % 4) * 70) + 'ms';
    io.observe(el);
  });

  // service accordion
  document.querySelectorAll('.svc-row').forEach(function(btn){
    btn.addEventListener('click', function(){
      var item = btn.parentElement, open = item.classList.contains('open');
      document.querySelectorAll('.svc').forEach(function(s){ s.classList.remove('open'); });
      if (!open) item.classList.add('open');
    });
  });

  // contact form -> mailto (정적 호스팅용; 폼 서비스 연결 시 교체)
  var form = document.getElementById('ctForm'), msg = document.getElementById('formMsg');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var d = new FormData(form);
    var req = ['company','name','email','message'];
    for (var i=0;i<req.length;i++){ if(!String(d.get(req[i])||'').trim()){ msg.textContent = '필수 항목(*)을 입력해 주세요.'; return; } }
    if (!document.getElementById('f-ag').checked){ msg.textContent = '개인정보 수집 및 이용에 동의해 주세요.'; return; }
    var types = d.getAll('type').join(', ') || '-';
    var body = '[문의 분야] ' + types + '\n[회사명] ' + d.get('company') + '\n[담당자] ' + d.get('name') +
      '\n[이메일] ' + d.get('email') + '\n[연락처] ' + (d.get('phone')||'-') + '\n[예산] ' + (d.get('budget')||'-') +
      '\n\n' + d.get('message');
    window.location.href = 'mai'+'lto:' + MAIL_TO + '?subject=' +
      encodeURIComponent('[홈페이지 문의] ' + d.get('company')) + '&body=' + encodeURIComponent(body);
    msg.textContent = '메일 앱이 열립니다. 전송을 완료해 주세요.';
  });
})();
