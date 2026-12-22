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
    {sel:'.tz-h2',step:0},
    {sel:'.tz-about-lead',step:60},
    {sel:'.tz-about-card',step:70,max:4},
    {sel:'.tz-rail a',step:65,max:4},
    {sel:'.tz-poster-vis a',step:90,max:2},
    {sel:'.tz-poster-copy',step:120},
    {sel:'.tz-bento-grid a',step:55,max:4},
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
})();
