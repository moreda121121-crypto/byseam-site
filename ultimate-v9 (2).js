/* By.Seam v9 — premium interaction layer. Preserves all existing logic. */
(function(){
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('.site-header');
  var view = document.getElementById('view');
  var ticking = false;

  function onScroll(){
    if(ticking) return; ticking = true;
    requestAnimationFrame(function(){
      if(header) header.classList.toggle('scrolled', window.scrollY > 12);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  function syncRoute(){
    var route = (location.hash || '#home').slice(1) || 'home';
    document.body.dataset.route = route;
    document.querySelectorAll('.main-nav button[data-nav], .bottom-nav button[data-nav]').forEach(function(btn){
      var active = btn.getAttribute('data-nav') === route;
      if(active) btn.setAttribute('aria-current','page');
      else btn.removeAttribute('aria-current');
    });
    /* Editorial images below the hero should never block first paint. */
    document.querySelectorAll('#view img').forEach(function(img, i){
      img.decoding = 'async';
      if(i > 0 && !img.closest('.hero')) img.loading = 'lazy';
    });
    /* Meaningful names for icon-only controls created by templates. */
    document.querySelectorAll('button').forEach(function(btn){
      if(!btn.getAttribute('aria-label') && !btn.textContent.trim()) btn.setAttribute('aria-label','Action');
    });
  }

  if(view && 'MutationObserver' in window){
    var pending = false;
    new MutationObserver(function(){
      if(pending) return; pending = true;
      requestAnimationFrame(function(){ pending = false; syncRoute(); });
    }).observe(view, {childList:true});
  }
  window.addEventListener('hashchange', syncRoute);
  syncRoute();

  /* Refined press feedback without layout shift. */
  document.addEventListener('pointerdown', function(e){
    if(reduced) return;
    var btn = e.target.closest && e.target.closest('.btn,.chip,.icon-btn,.quick-tile');
    if(btn) btn.classList.add('is-pressed');
  }, {passive:true});
  ['pointerup','pointercancel','pointerleave'].forEach(function(type){
    document.addEventListener(type, function(){
      document.querySelectorAll('.is-pressed').forEach(function(el){ el.classList.remove('is-pressed'); });
    }, {passive:true});
  });

  /* Prevent duplicate submits visually while existing handlers complete. */
  document.addEventListener('submit', function(e){
    var form = e.target;
    var submit = form.querySelector('[type="submit"]');
    if(!submit || submit.disabled) return;
    submit.setAttribute('aria-busy','true');
    setTimeout(function(){ submit.removeAttribute('aria-busy'); }, 900);
  }, true);
})();
