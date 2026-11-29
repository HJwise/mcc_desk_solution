/* ============================================================
   mcc_desk 랜딩 공통 스크립트
   - 모바일 햄버거 내비 토글
   - "오픈 예정" 알림 모달 (상담/이메일 등 준비중 CTA)
   - 인터랙티브 데모(비전→모션) : 해당 요소가 있을 때만 작동
   ============================================================ */
(function(){
  "use strict";

  /* ---- 햄버거 내비 ---- */
  var toggle = document.querySelector('.nav-toggle');
  var links  = document.querySelector('.nav-links');
  if(toggle && links){
    var setMenu = function(open){
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    setMenu(false);
    toggle.addEventListener('click', function(){
      setMenu(!links.classList.contains('open'));
    });
    // 링크 클릭 시 메뉴 닫기(모바일)
    links.addEventListener('click', function(e){
      if(e.target.tagName === 'A') setMenu(false);
    });
  }

  /* ---- 오픈 예정 모달 ---- */
  // 네이티브 dialog: 포커스 이동·복귀와 Esc 닫기는 브라우저가 처리한다
  var dlg = document.createElement('dialog');
  dlg.className = 'modal';
  dlg.setAttribute('aria-labelledby', 'cm-title');
  dlg.setAttribute('closedby', 'any');
  dlg.innerHTML =
    '<div class="mi" aria-hidden="true">✉️</div>' +
    '<h1 id="cm-title">곧 오픈합니다</h1>' +
    '<p>상담 및 연락 이메일 채널은 현재 준비 중입니다.<br>오픈 시 이곳에서 안내해 드리겠습니다.</p>' +
    '<form method="dialog"><button class="mbtn" autofocus>확인</button></form>';
  document.body.appendChild(dlg);

  // closedby 미지원 브라우저: 바깥을 눌렀다 떼면 닫기
  if(!('closedBy' in HTMLDialogElement.prototype)){
    var outside = function(e){
      var r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    var pressedOutside = false;
    dlg.addEventListener('pointerdown', function(e){ pressedOutside = outside(e); });
    dlg.addEventListener('pointerup', function(e){ if(pressedOutside && outside(e)) dlg.close(); });
  }

  // data-coming 속성이 있는 CTA 만 모달 표시
  document.addEventListener('click', function(e){
    if(!e.target.closest('[data-coming]')) return;
    e.preventDefault();
    if(!dlg.open) dlg.showModal();
  });

  /* ---- 비전→모션 드래그 데모 (존재할 때만) ---- */
  var vp = document.getElementById('vp');
  var tg = document.getElementById('tg');
  if(vp && tg){
    var px=document.getElementById('px'), py=document.getElementById('py');
    var score=document.getElementById('score'), status=document.getElementById('status'), cmd=document.getElementById('cmd');
    var rx=document.getElementById('rx'), ry=document.getElementById('ry'), rt=document.getElementById('rt'), cr=document.getElementById('cr'), ms=document.getElementById('ms');
    var dragging=false;
    function place(cx,cy){
      var r=vp.getBoundingClientRect(), tw=tg.offsetWidth, th=tg.offsetHeight;
      var x=Math.max(0,Math.min(r.width-tw, cx-r.left-tw/2));
      var y=Math.max(0,Math.min(r.height-th, cy-r.top-th/2));
      tg.style.left=x+'px'; tg.style.top=y+'px';
      var nx=(x+tw/2)/r.width, ny=(y+th/2)/r.height;
      var ang=(nx*40-20);
      tg.style.transform='rotate('+ang.toFixed(1)+'deg)';
      var mmX=(nx*200-100), mmY=(100-ny*200);
      if(px) px.textContent=mmX.toFixed(2);
      if(py) py.textContent=mmY.toFixed(2);
      if(rx) rx.textContent=(nx*120).toFixed(2)+' mm';
      if(ry) ry.textContent=(ny*75).toFixed(2)+' mm';
      if(rt) rt.textContent=ang.toFixed(1)+'°';
      var dist=Math.hypot(nx-0.5,ny-0.5), s=Math.max(0.90,0.995-dist*0.12);
      if(score) score.textContent=s.toFixed(3);
      if(cr) cr.textContent=(s*100).toFixed(1)+'%';
      if(ms) ms.textContent=(10+Math.random()*6).toFixed(1)+' ms';
      if(status){ if(s>=0.95){status.textContent='● MATCH LOCKED';status.style.color='#17a05a';if(cmd)cmd.textContent='MOVE_ABS';}
        else{status.textContent='○ REFINING…';status.style.color='#d9741c';if(cmd)cmd.textContent='ALIGN';} }
    }
    function pt(e){ return e.touches?e.touches[0]:e; }
    vp.addEventListener('mousedown',function(e){dragging=true;var p=pt(e);place(p.clientX,p.clientY);});
    window.addEventListener('mousemove',function(e){if(!dragging)return;var p=pt(e);place(p.clientX,p.clientY);});
    window.addEventListener('mouseup',function(){dragging=false;});
    vp.addEventListener('mousemove',function(e){if(!dragging){var p=pt(e);place(p.clientX,p.clientY);}});
    vp.addEventListener('touchstart',function(e){dragging=true;var p=pt(e);place(p.clientX,p.clientY);e.preventDefault();},{passive:false});
    window.addEventListener('touchmove',function(e){if(!dragging)return;var p=pt(e);place(p.clientX,p.clientY);e.preventDefault();},{passive:false});
    window.addEventListener('touchend',function(){dragging=false;});
  }
})();
