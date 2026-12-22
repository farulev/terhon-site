(function(){
  // Mobile menu
  var nav=document.getElementById('nav'),bg=document.querySelector('.burger');
  if(nav&&bg){
    bg.addEventListener('click',function(){
      var o=nav.classList.toggle('open');
      bg.setAttribute('aria-expanded',o);
    });
    nav.addEventListener('click',function(e){
      if(e.target.tagName==='A'){
        nav.classList.remove('open');
        bg.setAttribute('aria-expanded','false');
      }
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&nav.classList.contains('open')){
        nav.classList.remove('open');
        bg.setAttribute('aria-expanded','false');
      }
    });
  }

  // Lightbox
  var links=[].slice.call(document.querySelectorAll('.gal a')),lb=document.querySelector('.lb');
  if(lb&&links.length){
    var img=lb.querySelector('img'),i=0;
    function vis(){return links.filter(function(a){return a.offsetParent!==null})}
    function show(n){
      var v=vis();
      if(!v.length) return;
      i=(n+v.length)%v.length;
      img.src=v[i].href;
      var im=v[i].querySelector('img');
      img.alt=im?im.alt:'';
      lb.classList.add('on');
      document.body.style.overflow='hidden';
    }
    function close(){
      lb.classList.remove('on');
      document.body.style.overflow='';
    }
    links.forEach(function(a){
      a.addEventListener('click',function(e){e.preventDefault();show(vis().indexOf(a))});
    });
    lb.querySelector('.x').addEventListener('click',close);
    lb.querySelector('.pv').addEventListener('click',function(){show(i-1)});
    lb.querySelector('.nx').addEventListener('click',function(){show(i+1)});
    lb.addEventListener('click',function(e){if(e.target===lb) close()});
    document.addEventListener('keydown',function(e){
      if(!lb.classList.contains('on')) return;
      if(e.key==='Escape') close();
      else if(e.key==='ArrowLeft') show(i-1);
      else if(e.key==='ArrowRight') show(i+1);
    });
  }

  // Terhon Zen Apple scroll-reveal & 60fps hero parallax
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var groups=[
    {sel:'.tz-statement h2, .tz-statement p',step:80,max:2},
    {sel:'.tz-h2',step:0},
    {sel:'.tz-rail',step:0},
    {sel:'.tz-poster-vis a',step:90,max:2},
    {sel:'.tz-poster-copy',step:120},
    {sel:'.tz-bento-grid',step:0},
    {sel:'.tz-end h2, .tz-end-sub, .tz-end .tz-pills-cta',step:75,max:3}
  ];
  var targets=[];
  groups.forEach(function(g){
    var els=[].slice.call(document.querySelectorAll(g.sel));
    els.forEach(function(el,idx){
      el.classList.add('tz-r');
      var slot=g.max?(idx%g.max):idx;
      el.style.setProperty('--tz-d',(slot*g.step)+'ms');
      targets.push(el);
    });
  });
  if(!targets.length) return;
  document.documentElement.classList.add('tz-anim');
  function showEl(el){el.classList.add('in')}
  function sweep(){
    var h=window.innerHeight||800;
    for(var j=0;j<targets.length;j++){
      if(targets[j].classList.contains('in')) continue;
      var r=targets[j].getBoundingClientRect();
      if(r.top<h*0.97&&r.bottom>-40) showEl(targets[j]);
    }
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){showEl(en.target);io.unobserve(en.target)}
      });
    },{threshold:0.06,rootMargin:'0px 0px -4% 0px'});
    targets.forEach(function(el){io.observe(el)});
  } else {
    targets.forEach(showEl);
  }
  sweep();
  window.addEventListener('load',sweep,{once:true});

  var hero=document.querySelector('.tz-hero-apple'),phones=document.querySelector('.tz-hero-phones'),bg=document.querySelector('.tz-hero-bg img'),ticking=false;
  function onScroll(){
    sweep();
    if(!hero||ticking) return;
    ticking=true;
    requestAnimationFrame(function(){
      ticking=false;
      var y=window.scrollY||0,hh=hero.offsetHeight||800;
      if(y<=hh*1.2){
        if(phones) phones.style.setProperty('--tz-py',(-Math.min(y,hh)*0.07).toFixed(1)+'px');
        if(bg) bg.style.setProperty('--tz-by',(Math.min(y,hh)*0.12).toFixed(1)+'px');
      }
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});

  // Apple-style horizontal swipeable carousel (dots, desktop chevrons, drag-to-swipe)
  (function(){
    var rails=[].slice.call(document.querySelectorAll('.tz-rail, .tz-bento-grid'));
    rails.forEach(function(rail){
      var cards=[].slice.call(rail.querySelectorAll('a'));
      if(cards.length<2) return;
      var isBento=rail.classList.contains('tz-bento-grid');
      var ctrl=document.createElement('div');
      ctrl.className='tz-rail-ctrl'+(isBento?' tz-bento-ctrl':'');
      var dotsWrap=document.createElement('div');
      dotsWrap.className='tz-dots';
      dotsWrap.setAttribute('role','tablist');
      var dots=cards.map(function(card,idx){
        var b=document.createElement('button');
        b.type='button';
        b.className='tz-dot'+(idx===0?' on':'');
        b.setAttribute('aria-label','Slide '+(idx+1));
        b.addEventListener('click',function(){
          rail.scrollTo({left:card.offsetLeft-parseFloat(getComputedStyle(rail).paddingLeft||0),behavior:'smooth'});
        });
        dotsWrap.appendChild(b);
        return b;
      });
      ctrl.appendChild(dotsWrap);
      var prevBtn=null,nextBtn=null;
      if(!isBento){
        var btns=document.createElement('div');
        btns.className='tz-nav-btns';
        prevBtn=document.createElement('button');
        prevBtn.type='button';prevBtn.className='tz-nav-btn';prevBtn.setAttribute('aria-label','Previous');prevBtn.innerHTML='&#8249;';
        nextBtn=document.createElement('button');
        nextBtn.type='button';nextBtn.className='tz-nav-btn';nextBtn.setAttribute('aria-label','Next');nextBtn.innerHTML='&#8250;';
        prevBtn.addEventListener('click',function(){rail.scrollBy({left:-316,behavior:'smooth'})});
        nextBtn.addEventListener('click',function(){rail.scrollBy({left:316,behavior:'smooth'})});
        btns.appendChild(prevBtn);btns.appendChild(nextBtn);
        ctrl.appendChild(btns);
      }
      rail.parentNode.insertBefore(ctrl,rail.nextSibling);

      function sync(){
        var pad=parseFloat(getComputedStyle(rail).paddingLeft||0);
        var sl=rail.scrollLeft,maxSl=Math.max(0,rail.scrollWidth-rail.clientWidth);
        var best=0,bestDist=1e9;
        for(var k=0;k<cards.length;k++){
          var dist=Math.abs((cards[k].offsetLeft-pad)-sl);
          if(dist<bestDist){bestDist=dist;best=k}
        }
        if(maxSl>0&&sl>=maxSl-4) best=cards.length-1;
        dots.forEach(function(d,idx){d.classList.toggle('on',idx===best)});
        if(prevBtn) prevBtn.disabled=sl<=4;
        if(nextBtn) nextBtn.disabled=sl>=maxSl-4;
      }
      var st=false;
      rail.addEventListener('scroll',function(){
        if(st) return;
        st=true;
        requestAnimationFrame(function(){st=false;sync()});
      },{passive:true});
      window.addEventListener('resize',sync,{passive:true});
      sync();

      // Desktop mouse drag-to-swipe without triggering lightbox click
      var down=false,startX=0,startL=0,moved=false;
      rail.addEventListener('mousedown',function(e){
        if(e.button!==0) return;
        down=true;moved=false;startX=e.pageX;startL=rail.scrollLeft;
        rail.classList.add('dragging');
      });
      window.addEventListener('mousemove',function(e){
        if(!down) return;
        var dx=e.pageX-startX;
        if(Math.abs(dx)>6) moved=true;
        if(moved) rail.scrollLeft=startL-dx;
      });
      window.addEventListener('mouseup',function(){
        if(!down) return;
        down=false;
        rail.classList.remove('dragging');
        if(moved){
          rail.dataset.dragged='1';
          setTimeout(function(){delete rail.dataset.dragged},120);
        }
      });
      rail.addEventListener('click',function(e){
        if(rail.dataset.dragged){e.preventDefault();e.stopPropagation()}
      },true);
    });
  })();

})();
