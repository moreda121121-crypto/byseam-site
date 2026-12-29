/* SAMAS CART — MOTION v3 (animation-only). Counters + reveal stagger.
   Final rendered text/layout is identical to v2; reduced-motion = instant. */
(function(){
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function toAr(n){ return String(n).replace(/\d/g, function(d){ return AR[+d]; }); }
  function parseNum(s){
    var norm = s.replace(/[٠-٩]/g, function(d){ return AR.indexOf(d); }).replace(/[,٬\s]/g,'');
    var n = parseInt(norm, 10);
    return isNaN(n) ? null : n;
  }
  function animateCounter(el){
    if(el.dataset.mCounted) return;
    el.dataset.mCounted = '1';
    var original = el.textContent;
    var m = original.match(/^(\D*)([\d٠-٩,٬]+)(\D*)$/);
    if(!m || reduced) return;
    var target = parseNum(m[2]);
    if(target === null || target === 0) return;
    var arabic = /[٠-٩]/.test(m[2]);
    var pad = /^0\d$/.test(m[2]) ? 2 : 0;
    var grouped = /[,٬]/.test(m[2]);
    var dur = 1100, start = null;
    function fmt(v){
      var s = grouped ? v.toLocaleString(arabic ? 'ar-EG' : 'en-US') : String(v);
      if(pad && !arabic) while(s.length < pad) s = '0' + s;
      if(arabic && !grouped) s = toAr(s);
      return m[1] + s + m[3];
    }
    function frame(ts){
      if(!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = p >= 1 ? original : fmt(Math.round(target * eased));
      if(p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    setTimeout(function(){ el.textContent = original; }, dur + 250);
  }
  function scan(){
    /* stagger reveals that have no inline delay, per section */
    document.querySelectorAll('section, .dash').forEach(function(sec){
      var els = sec.querySelectorAll('.reveal:not(.in)');
      els.forEach(function(el, i){
        if(!el.style.transitionDelay)
          el.style.transitionDelay = Math.min(i, 6) * 70 + 'ms';
      });
    });
    var counters = document.querySelectorAll('.stat .v');
    if(reduced || !('IntersectionObserver' in window)){
      counters.forEach(animateCounter); return;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ animateCounter(e.target); io.unobserve(e.target); }
      });
    }, { threshold: .4 });
    counters.forEach(function(el){ if(!el.dataset.mCounted) io.observe(el); });
  }
  /* re-scan after each SPA render (view content is replaced) */
  var view = document.getElementById('view');
  if(view && 'MutationObserver' in window){
    var pending = false;
    new MutationObserver(function(){
      if(pending) return; pending = true;
      requestAnimationFrame(function(){ pending = false; scan(); });
    }).observe(view, { childList: true });
  }
  scan();
})();
