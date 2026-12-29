/* By.Seam — client-side app. English UI; company policy in Arabic. Price: selected × 16 + 75 EGP/item. */
(function(){
'use strict';
var D = window.BYSEAM_DATA;
var KEY = 'byseam_v1';
var $ = function(s, r){ return (r||document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
var esc = function(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
var uid = function(p){ return p + Math.random().toString(36).slice(2,8).toUpperCase(); };
var money = function(n){ return Number(n).toLocaleString('en-US'); };
/* Sample orders/points on a fresh device. Off for a live shop: a real customer must never
   open Account and find orders they did not place. Set to true to bring the samples back. */
var SEED_SAMPLES = false;
var RATE=16, FEE=75, DEPOSIT_PCT=50, DELIVERY_FROM=95;
function egpPrice(sel){ return sel==null||sel==='' ? null : Math.round(Number(sel)*RATE+FEE); }
function lineEGP(i){ var e=egpPrice(i.price); return e==null?null:e*i.qty; }
function formulaText(sel){ return 'Selected price '+money(sel)+' × 16 + 75 EGP'; }
function orderMoney(o){
  var items = o.itemsTotal!=null ? o.itemsTotal : o.estimate;
  if(items==null) return null;
  var delivery = o.deliveryFrom!=null ? o.deliveryFrom : DELIVERY_FROM;
  var deposit = o.depositDue!=null ? o.depositDue : Math.round(items/2);
  return { items:items, delivery:delivery, grand:o.estimatedGrandTotal!=null?o.estimatedGrandTotal:items+delivery,
    deposit:deposit, due:o.dueOnDelivery!=null?o.dueOnDelivery:(items-deposit+delivery), location:o.deliveryLocation||'' };
}
function orderMoneyHTML(o){
  var m=orderMoney(o); if(!m) return '';
  return '<br><span class="small muted">Items total: '+money(m.items)+' EGP · Egypt delivery: from '+money(m.delivery)+' EGP'+(m.location?' ('+esc(m.location)+')':'')+' · Estimated grand total: from '+money(m.grand)+' EGP<br>50% deposit on items: '+money(m.deposit)+' EGP · Due on delivery: from '+money(m.due)+' EGP (remaining items balance + delivery)</span>';
}

function whatsappMessage(o){
  var m=orderMoney(o);
  var lines=['Hello, girls. I would like to confirm my By.Seam order '+o.code+'.',''];
  (o.items||[]).forEach(function(i,idx){
    lines.push((idx+1)+'. '+i.name+' × '+i.qty+(i.price!=null?' — '+money(lineEGP(i))+' EGP':' — price on request'));
    if(i.url) lines.push('   '+i.url);
  });
  lines.push('');
  if(m){
    lines.push('Items total: '+money(m.items)+' EGP');
    lines.push('Egypt delivery: from '+money(m.delivery)+' EGP'+(m.location?' ('+m.location+')':'')+' — final fee by exact location');
    lines.push('Estimated grand total: from '+money(m.grand)+' EGP');
    lines.push('50% deposit on items: '+money(m.deposit)+' EGP');
    lines.push('Due on delivery: from '+money(m.due)+' EGP');
  }
  lines.push('Name: '+(o.customer&&o.customer.name||''));
  lines.push('Phone: '+(o.customer&&o.customer.phone||''));
  lines.push('Address: '+((o.customer&&o.customer.city)||'')+' — '+((o.customer&&o.customer.address)||''));
  lines.push('Arrival: 10–15 days from Shein UAE.');
  return lines.join('\n');
}
function whatsappCheckoutHTML(o){
  var num=String(state.whatsappNumber||'').replace(/\D/g,'');
  var msg=whatsappMessage(o);
  return '<div class="panel whatsapp-panel" style="margin-top:18px;text-align:left"><h3>Confirm on WhatsApp</h3>'
    + '<p class="small muted">Review your ready-made order message, then tap Send. WhatsApp will open with the message filled in — you send it yourself.</p>'
    + '<pre class="whatsapp-preview" id="whatsappPreview">'+esc(msg)+'</pre>'
    + '<div style="display:flex;gap:10px;flex-wrap:wrap">'
    + (num ? '<a class="btn btn-primary" href="https://wa.me/'+num+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">Send on WhatsApp <span class="arr" aria-hidden="true">→</span></a>'
           : '<button class="btn btn-primary" disabled aria-disabled="true">WhatsApp unavailable</button>')
    + '<button class="btn btn-ghost" data-action="copyWhatsapp" data-id="'+esc(o.code)+'">Copy message</button></div>'
    + (num?'':'<p class="small muted">The owner’s WhatsApp number has not been added yet. No number is used until it is confirmed.</p>')
    + '</div>';
}
function seed(){
  var now = Date.now();
  return {
    lang:'en', theme:'light', cart:[], wishlist:['p2'], deliveryLocation:'', whatsappNumber:'201117200732',
    products: JSON.parse(JSON.stringify(D.products)),
    profile:{ name:'', phone:'', email:'', city:'', address:'' },
    settings:{ notifs:true, offers:false, personalize:false, consent:false },
    automation:{ autoNotif:true, autoReview:false, lowStock:false, weeklyDigest:false },
    loyalty: SEED_SAMPLES ? { points:120, referrals:0, history:[{t:now-86400000*6, label:'Welcome points', pts:120}] } : { points:0, referrals:0, history:[] },
    tickets:[], messages:[], concierge:[],
    notifications: SEED_SAMPLES ? [{ id:uid('N'), t:now-86400000*2, read:false, en:'Welcome to By.Seam.' }] : [],
    orders: SEED_SAMPLES ? [
      { code:'BS-SAMPLE1', t:now-86400000*5, status:'priced', estimate:2955, itemsTotal:2955, deliveryFrom:95, estimatedGrandTotal:3050, depositDue:1478, dueOnDelivery:1572, deliveryLocation:'Cairo', depositPct:50, demo:true,
        customer:{name:'Sample Customer', phone:'01000000000', email:'sample@example.com', city:'Cairo', address:'Sample address'},
        items:[{name:'Long straight-cut wool coat', qty:1, price:180},{name:'Link request', qty:1, price:null, url:'https://example.com/product'}], notes:'Sample' },
      { code:'BS-SAMPLE2', t:now-86400000*1, status:'review', estimate:null, depositPct:50, demo:true,
        customer:{name:'Sample Customer 2', phone:'01111111111', email:'sample2@example.com', city:'Giza', address:'Sample address'},
        items:[{name:'Luxury oriental fragrance — limited edition', qty:1, price:null}], notes:'Sample' }
    ] : []
  };
}
var state;
try { state = JSON.parse(localStorage.getItem(KEY)) || seed(); }
catch(e){ state = seed(); }
if(!state.products || !state.products.length) state.products = JSON.parse(JSON.stringify(D.products));
if(!state.loyalty) state.loyalty = seed().loyalty;
if(!state.automation) state.automation = seed().automation;
if(!state.tickets) state.tickets = [];
if(!state.concierge) state.concierge = [];
if(state.deliveryLocation==null) state.deliveryLocation='';
if(!state.whatsappNumber) state.whatsappNumber='201117200732';
state.lang='en';
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){} }
function t(k){ return D.i18n.en[k] || k; }
function catName(id){ var c=D.categories.filter(function(x){return x.id===id;})[0]; return c ? c.en : id; }
function prodName(p){ return p.en; }
function prodDesc(p){ return p.descEn; }
function findProduct(id){ return state.products.filter(function(p){return p.id===id;})[0]; }

/* ---------- Real photography (Pexels, see CREDITS.md) — zero 3D imagery ---------- */
var CAT_IMG={fashion:'cat-fashion',beauty:'cat-beauty',tech:'cat-tech',home:'cat-home',accessories:'cat-accessories'};
function photoImg(src, alt, cls, eager, sizes){
  src = ({p2:'hero-perfume',p3:'cat-tech',p4:'cat-accessories'})[src] || src;
  var maxW = (src==='p5'||src==='p11') ? 1600 : 2560;
  var set = 'assets/img/responsive/'+src+'-960.webp 960w, assets/img/responsive/'+src+'-1600.webp 1600w'
    + (maxW>1600 ? ', assets/img/responsive/'+src+'-2560.webp 2560w' : '');
  return '<img class="photo '+(cls||'')+'" src="assets/img/responsive/'+src+'-1600.webp" srcset="'+set+'" sizes="'+esc(sizes||'(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw')+'" alt="'+esc(alt||'')+'" '
    + (eager?'loading="eager" fetchpriority="high"':'loading="lazy"')+' decoding="async">';
}
function productArt(p, variant, fit){
  var src = /^p\d+$/.test(p.id||'') ? p.id : (CAT_IMG[p.cat]||'cta-bag');
  return photoImg(src, prodName(p), 'crop-v'+((variant||0)%3), false, '(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw');
}
function catArt(c){ return photoImg(CAT_IMG[c.id]||'cat-fashion', c.en, '', false, '(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 40vw'); }
function customArt(label){ return photoImg('cta-bag', label||'', '', false, '160px'); }

/* ---------- toast / badges / i18n chrome ---------- */
var toastTimer;
function toast(msg){
  var el = $('#toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(function(){ el.hidden = true; }, 3400);
}
function cartCount(){ return state.cart.reduce(function(a,i){return a+i.qty;},0); }
function badges(){
  [['#cartBadge',cartCount()],['#cartBadge2',cartCount()],['#wishBadge',state.wishlist.length]].forEach(function(pair){
    var el=$(pair[0]); if(el){ el.textContent=pair[1]; el.hidden = !pair[1]; }
  });
}
function syncWhatsappLinks(){
  /* keep every wa.me link on the number saved in Admin, so the float, footer, links hub
     and checkout message can never point at two different numbers */
  var num=String(state.whatsappNumber||'').replace(/\D/g,'');
  if(!num) return;
  $$('a[href*="wa.me/"]').forEach(function(a){
    var href=a.getAttribute('href')||'';
    var next=href.replace(/wa\.me\/\d+/, 'wa.me/'+num);
    if(next!==href) a.setAttribute('href',next);
  });
}
function applyChrome(){
  state.lang='en';
  document.documentElement.lang='en';
  document.documentElement.dir='ltr';
  document.documentElement.setAttribute('data-theme', state.theme);
  $$('[data-i18n]').forEach(function(el){ el.textContent = t(el.getAttribute('data-i18n')); });
  syncWhatsappLinks();
  badges();
}
function notify(a, en){
  state.notifications.unshift({ id:uid('N'), t:Date.now(), read:false, en:en||a });
  save();
}

/* ---------- shared components ---------- */
function priceHTML(p){
  if(p.price==null) return '<span class="price">'+t('priceOnRequest')+'</span>';
  return '<span class="price">'+money(egpPrice(p.price))+' EGP</span><span class="tag tag-demo">Sample</span>'
    + '<span class="formula-note">'+formulaText(p.price)+'</span>';
}
function productCard(p, i){
  var wished = state.wishlist.indexOf(p.id) > -1;
  var plate = 'N° ' + (i+1 < 10 ? '0'+(i+1) : (i+1));
  var arr = '→';
  return '<article class="card reveal" style="transition-delay:'+((i%4)*80)+'ms">'
    + '<div class="card-art-wrap"><span class="card-plate" aria-hidden="true">'+plate+'</span>'
    + '<button class="card-art" data-action="view" data-id="'+p.id+'" aria-label="'+esc(t('viewProduct')+': '+prodName(p))+'">'
    + productArt(p, i%3) + '</button>'
    + '<button class="wish-toggle'+(wished?' on':'')+'" data-action="wish" data-id="'+p.id+'" aria-pressed="'+wished+'" aria-label="Wishlist '+(wished?'♥':'♡')+'">'+(wished?'♥':'♡')+'</button></div>'
    + '<div class="card-body"><span class="card-cat">'+esc(catName(p.cat))+'</span><h3>'+esc(prodName(p))+'</h3>'
    + '<div class="price-row">'+priceHTML(p)+(p.price!=null?'<span class="ready-badge">'+('Ready now')+'</span>':'')+'</div>'
    + '<div class="card-actions"><button class="btn btn-primary" data-action="add" data-id="'+p.id+'">'+t('addCart')+' <span class="arr" aria-hidden="true">'+arr+'</span></button>'
    + '<button class="btn-link" data-action="view" data-id="'+p.id+'">'+t('details')+' <span class="arr" aria-hidden="true">'+arr+'</span></button></div></div></article>';
}
function recommendations(){
  if(!state.settings.personalize || !state.settings.consent) return [];
  var cats = {};
  state.wishlist.forEach(function(id){ var p=findProduct(id); if(p) cats[p.cat]=1; });
  state.orders.forEach(function(o){ o.items.forEach(function(it){
    state.products.forEach(function(p){ if(p.ar===it.name||p.en===it.name) cats[p.cat]=1; });
  });});
  return state.products.filter(function(p){ return cats[p.cat] && state.wishlist.indexOf(p.id)===-1; }).slice(0,4);
}
function sectionHead(eyebrow, title, lead){
  return '<p class="eyebrow reveal">'+eyebrow+'</p><h2 class="reveal">'+title+'</h2>'+(lead?'<p class="lead reveal">'+lead+'</p>':'');
}

/* ---------- HOME ---------- */
function splitWords(s){
  return s.split(' ').map(function(w,i){ return '<span class="w"><span style="animation-delay:'+(i*90)+'ms">'+w+'</span></span>'; }).join(' ');
}
function viewHome(){
  var ar = state.lang==='ar';
  var featured = state.products.slice(0,6);
  var recs = recommendations();
  var arr = '→';
  var steps = ar
    ? [['اكتشف المنتج','تصفّح مختارات مصوّرة بعناية، أو ابحث وصفِّ حسب عالمك المفضل.'],
       ['أرسل رابط المنتج','أي منتج من أي متجر: الصق الرابط وأضف المقاس واللون والتفاصيل.'],
       ['راجِع تفاصيل طلبك','نراجع التوفر يدويًا ونرسل تقديرًا واضحًا قبل أي شراء أو التزام.'],
       ['تابع طلبك','كل مرحلة ظاهرة في خط تتبّع واحد داخل حسابك.'],
       ['استلم تحديثات الطلب','إشعارات عند تغيّر الحالة أو جاهزية التقدير — بلا مفاجآت.']]
    : [['Discover pieces','Browse the selected pieces, or search and filter by category.'],
       ['Choose your favourites','Pick what you love on Shein UAE and send us the link with size, colour and details.'],
       ['Review your items','Check each piece, quantity and price before checkout.'],
       ['Track your order','Follow every stage in your account.'],
       ['Arrives in 10–15 days','We order from Shein UAE and keep you updated until delivery.']];
  var trustIdx = [[t('heroPoint1'),ar?'ترى التكلفة كاملة قبل أن تقرر.':'Your favourites, ordered from Shein UAE.'],
       [t('heroPoint2'),ar?'مراحل طلبك مكشوفة خطوة بخطوة.':'Home within 10–15 days.'],
       [t('heroPoint3'),ar?'لا شراء تلقائي — عين بشرية أولًا.':'Confirm with a 50% deposit.']];
  return ''
  + '<section class="hero"><div class="hero-folio">'
  +   '<aside class="folio-rail" aria-hidden="true"><span class="rail-ch">01</span><span class="rail-line"></span>'
  +     '<span class="rail-word">By.Seam — Shein UAE, Brought Home</span><span class="rail-line"></span>'
  +     '<span class="rail-ch">✦</span></aside>'
  +   '<div class="hero-stage">'
  +     '<div class="hero-photo-wrap" data-parallax="0.05">'+photoImg('hero-main', 'Elegant editorial fashion look','',true,'(max-width: 900px) 100vw, 55vw')
  +       '<span class="hero-caption">'+(ar?'تصوير تحريري حقيقي':'Real editorial photography')+' · Pexels</span></div>'
  +     '<div class="hero-copy"><p class="eyebrow reveal">'+t('heroEyebrow')+'</p>'
  +       '<h1 class="hero-title" aria-label="'+esc(ar?'اطلب ما تحب، ونحن نتولّى الباقي.':'Your favourites. Brought home.')+'">'
  +       (ar ? splitWords('اطلب ما تحب،')+'<span class="line2">'+splitWords('ونحن نتولّى الباقي.')+'</span>'
                : splitWords('Your favourites.')+'<span class="line2">'+splitWords('Brought home.')+'</span>')
  +       '</h1>'
  +       '<div class="hero-cta reveal"><button class="btn btn-primary" data-nav="shop">'+t('heroCta1')+' <span class="arr" aria-hidden="true">'+arr+'</span></button>'
  +       '<button class="btn-link" data-nav="request">'+t('heroCta2')+' <span class="arr" aria-hidden="true">'+arr+'</span></button></div>'
  +     '</div>'
  + '<div class="hero-index quiet-line reveal"><span>'+trustIdx.map(function(x){return x[0];}).join(' &nbsp;·&nbsp; ')+'</span></div>'
  +   '</div></div></section>'
  + '<section class="quick-hub"><div class="wrap"><div class="quick-grid">'
  + [['request','↗',ar?'رابط سلة كاملة':'Whole-cart link',ar?'الصق روابطك مرة واحدة':'Paste your links','coral'],
     ['ready','✦',ar?'جاهز الآن':'Ready now',ar?'قطع بسعر تجريبي ظاهر':'Prices shown','teal'],
     ['track','◎',ar?'تابع بكودك':'Track your order',ar?'حالة طلبك في ثوانٍ':'Use your code','amber'],
     ['links','☰',ar?'كل الروابط':'All links',ar?'كل طرق الطلب في مكان واحد':'Everything in one place','berry']]
     .map(function(x){return '<button class="quick-tile qt-'+x[4]+' reveal" '+(x[0]==='ready'?'data-action="readyNow"':'data-nav="'+x[0]+'"')+'><span class="qt-ic" aria-hidden="true">'+x[1]+'</span><strong>'+x[2]+'</strong><small>'+x[3]+'</small><span class="arr" aria-hidden="true">'+arr+'</span></button>';}).join('')
  + '</div></div></section>'
  + '<section class="philosophy"><div class="wrap"><p class="eyebrow reveal">'+(ar?'فلسفة التسوّق':'By.Seam')+' · <span class="chapter">02</span></p>'
  + '<div class="philo-grid"><p class="statement reveal">'
  + (ar ? '<img class="inline-photo" src="assets/img/hero-perfume.webp" alt="" loading="lazy"> عينٌ ثانية <em>تختار عنك.</em>'
        : '<img class="inline-photo" src="assets/img/responsive/hero-perfume-960.webp" srcset="assets/img/responsive/hero-perfume-960.webp 960w, assets/img/responsive/hero-perfume-1600.webp 1600w" sizes="220px" alt="" loading="lazy" decoding="async"> Shein UAE. <em>Home.</em>')
  + '</p><div class="philo-side reveal"><button class="btn-link" data-nav="how">'+t('navHow')+' <span class="arr" aria-hidden="true">'+arr+'</span></button></div></div></div></section>'
  + '<section class="cats-sec"><div class="wrap"><div class="head-row"><div>'
  + '<p class="eyebrow reveal">'+t('catEyebrow')+' · <span class="chapter">03</span></p></div>'
  + '<button class="btn-link reveal" data-nav="request">'+t('heroCta2')+' <span class="arr" aria-hidden="true">'+arr+'</span></button></div>'
  + '<div class="cat-mosaic">'
  + D.categories.map(function(c,i){
      var n=state.products.filter(function(p){return p.cat===c.id;}).length;
      return '<button class="cat-card reveal-img" style="transition-delay:'+(i*70)+'ms" data-action="cat" data-id="'+c.id+'">'
        + catArt(c) + '<span class="cat-label"><span class="cat-n">0'+(i+1)+'</span><strong>'+esc(c.en)+'</strong><small>'+n+' '+(ar?'قطع تجريبية':'pieces')+' '+arr+'</small></span></button>';
    }).join('')
  + '</div></div></section>'
  + (recs.length ? '<section class="band"><div class="wrap">'+sectionHead(ar?'مخصص لك (محلي)':'For you (local)',
      ar?'بناءً على مفضلتك وطلباتك':'Based on your wishlist & orders',
      ar?'توصيات محلية بموافقتك — يمكنك إيقافها من الإعدادات.':'Local recommendations with your consent — turn them off in Settings.')
    + '<div class="product-grid" style="margin-top:38px">'+recs.map(productCard).join('')+'</div></div></section>' : '')
  + '<section><div class="wrap"><div class="showroom-head"><div>'
  + '<p class="eyebrow reveal">'+t('featuredEyebrow')+' · <span class="chapter">04</span></p></div>'
  + '<span class="rule" aria-hidden="true"></span>'
  + '<button class="btn-link reveal" data-nav="shop">'+t('viewAll')+' <span class="arr" aria-hidden="true">'+arr+'</span></button></div>'
  + '<div class="product-grid editorial-grid" style="margin-top:60px">'+featured.map(productCard).join('')+'</div></div></section>'
  + '<section class="how-sec"><div class="wrap"><div class="head-row"><div>'
  + '<p class="eyebrow reveal">'+t('howEyebrow')+' · <span class="chapter">05</span></p></div>'
  + '<span class="scroll-hint reveal" aria-hidden="true">'+(ar?'مرّر أفقيًا ←':'Scroll →')+'</span></div></div>'
  + '<div class="steps-rail">'
  + steps.map(function(s,i){
      return '<article class="step reveal" style="transition-delay:'+(i*80)+'ms"><span class="num">0'+(i+1)+'</span><h3>'+s[0]+'</h3></article>';
    }).join('')
  + '</div><div class="wrap" style="margin-top:30px"><button class="btn btn-gold" data-nav="request">'+t('heroCta2')+' <span class="arr" aria-hidden="true">'+arr+'</span></button></div></section>'
  + '<section class="story-sec"><div class="wrap story-grid">'
  + '<div class="story-plates"><figure class="story-photo reveal-img" data-parallax="0.04">'+photoImg('story-store','Inside a fashion store','',false,'(max-width: 900px) 100vw, 50vw')+'</figure>'
  + '<figure class="story-photo small reveal-img">'+photoImg('story-rack','Clothes on wooden hangers','',false,'(max-width: 900px) 70vw, 30vw')+'</figure></div>'
  + '<div class="story-copy"><p class="eyebrow reveal">'+(ar?'حكاية الخدمة':'The service story')+' · <span class="chapter">06</span></p>'
  + '<p class="story-sign reveal">By.Seam</p>'
  + '</div></div></section>'
  + '<section class="trust-sec"><div class="wrap"><p class="eyebrow reveal" style="color:var(--gold2)">'+t('trustEyebrow')+' · <span class="chapter">07</span></p>'
  + '<div class="trust-rows">'
  + [[t('trust1T'),t('trust1S')],[t('trust2T'),t('trust2S')],[t('trust3T'),t('trust3S')]].map(function(x,i){
      return '<article class="trust-row reveal" style="transition-delay:'+(i*80)+'ms"><span class="n">0'+(i+1)+' —</span><h3>'+x[0]+'</h3></article>'; }).join('')
  + '</div></div></section>'
  + conciergeTeaser()
  + '<section class="policy-strip"><div class="wrap"><div class="policy-strip-in reveal"><div>'
  + '<p class="eyebrow">Price</p><p class="policy-strip-formula">Selected price × 16 + 75 EGP <span>per item</span></p>'
  + '<p class="small muted">10–15 days · Egypt delivery from 95 EGP · 50% deposit on items</p></div>'
  + '<button class="btn btn-primary" data-nav="policy">Company policy <span class="arr" aria-hidden="true">→</span></button></div></div></section>'
  + '<section class="final-cta"><div class="final-bg" data-parallax="0.08">'+photoImg('cta-bag','Leather handbag','',false,'100vw')+'</div>'
  + '<div class="wrap final-in reveal">'
  + '<h2>'+(ar?'عندك رابط؟':'Send a link.')+'</h2>'
  
  + '<div class="hero-cta" style="justify-content:center"><button class="btn btn-gold" data-nav="request">'+t('heroCta2')+' <span class="arr" aria-hidden="true">'+arr+'</span></button>'
  + '<button class="btn btn-light" data-nav="shop">'+t('heroCta1')+'</button></div></div></section>';
}
function conciergeTeaser(){
  var ar = state.lang==='ar';
  return '<section class="concierge-sec"><div class="wrap"><div class="concierge-banner reveal"><div>'
    + '<p class="eyebrow">'+(ar?'كونسيرج':'Concierge')+'</p><h2 class="quiet-h2">'+(ar?'اسألنا أي شيء.':'Questions?')+'</h2></div>'
    + '<button class="btn btn-primary" data-action="openConcierge">'+(ar?'افتح المحادثة':'Chat')+'</button></div></div></section>';
}

/* ---------- SHOP ---------- */
var shopState = { q:'', cat:'all', sort:'featured', ready:false };
function filteredProducts(){
  var list = state.products.filter(function(p){
    var matchCat = shopState.cat==='all' || p.cat===shopState.cat;
    var q = shopState.q.trim().toLowerCase();
    var matchQ = !q || (p.ar+' '+p.en+' '+catName(p.cat)).toLowerCase().indexOf(q) > -1;
    return matchCat && matchQ && (!shopState.ready || p.price!=null);
  });
  if(shopState.sort==='low') list.sort(function(a,b){ return (a.price==null?1e12:a.price)-(b.price==null?1e12:b.price); });
  if(shopState.sort==='high') list.sort(function(a,b){ return (b.price==null?-1:b.price)-(a.price==null?-1:a.price); });
  if(shopState.sort==='name') list.sort(function(a,b){ return prodName(a).localeCompare(prodName(b)); });
  return list;
}
function viewShop(){
  var list = filteredProducts();
  var ar = state.lang==='ar';
  return '<section><div class="wrap">'+sectionHead(t('shopEyebrow'), t('shopTitle'), t('shopLead'))
  + '<div class="toolbar"><label class="search-box"><span aria-hidden="true">⌕</span>'
  + '<input id="shopSearch" type="search" placeholder="'+esc(t('searchPh'))+'" value="'+esc(shopState.q)+'" aria-label="'+esc(t('searchPh'))+'"></label>'
  + '<label class="small muted">'+t('sortLabel')+' <select class="input" id="shopSort" aria-label="'+t('sortLabel')+'">'
  + [['featured',t('sortFeatured')],['low',t('sortLow')],['high',t('sortHigh')],['name',t('sortName')]].map(function(o){
      return '<option value="'+o[0]+'"'+(shopState.sort===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')
  + '</select></label>'
  + '<button class="btn btn-ghost" data-action="visualSearch">◉ '+(ar?'بحث بصري':'Visual search')+'</button></div>'
  + '<div class="chip-row" role="group" aria-label="Categories">'
  + '<button class="chip'+(shopState.cat==='all'?' active':'')+'" data-action="shopCat" data-id="all">'+t('allCats')+'</button>'
  + D.categories.map(function(c){ return '<button class="chip'+(shopState.cat===c.id?' active':'')+'" data-action="shopCat" data-id="'+c.id+'">'+esc(c.en)+'</button>'; }).join('')
  + '<button class="chip chip-ready'+(shopState.ready?' active':'')+'" data-action="readyToggle" aria-pressed="'+shopState.ready+'">✦ '+(ar?'جاهز الآن':'Ready now')+'</button>'
  + '</div>'
  + '<p class="muted small" style="margin:16px 0" aria-live="polite">'+list.length+' '+t('results')+'</p>'
  + (list.length
      ? '<div class="product-grid editorial-grid">'+list.map(productCard).join('')+'</div>'
      : '<div class="empty"><span class="big" aria-hidden="true">⌕</span><h3>'+t('noResultsT')+'</h3><p class="muted">'+t('noResultsS')+'</p><button class="btn btn-primary" data-action="clearFilters">'+t('clearFilters')+'</button></div>')
  + '</div></section>';
}

/* ---------- REQUEST BY LINK + VISUAL SEARCH ---------- */
function field(id, label, inner, hint, err){
  return '<div class="field" data-field="'+id+'"><label for="'+id+'">'+label+'</label>'+inner
    + (hint?'<span class="hint">'+hint+'</span>':'')+'<span class="error" role="alert">'+(err||t('errRequired'))+'</span></div>';
}
function viewRequest(){
  var ar = state.lang==='ar';
  return '<section class="import-sec"><div class="wrap"><div class="import-panel reveal"><div class="import-copy"><p class="eyebrow">'+(ar?'سلة كاملة مرة واحدة':'Whole cart')+'</p><h2 class="quiet-h2">'+(ar?'الصق الروابط.':'Paste links.')+'</h2><p class="muted small">'+(ar?'رابط سلة مشتركة أو روابط منتجات، كل رابط في سطر. سنحوّلها لقائمة تراجع كمياتها وأسعارها التقديرية بنفسك — بلا جلب تلقائي من أي متجر.':'Paste one Shein UAE link per line. We turn them into a list you can review item by item.')+'</p></div>'
  + '<form id="importForm" novalidate><label for="importLinks" class="small"><strong>'+(ar?'روابط السلة / المنتجات':'Cart / product links')+'</strong></label><textarea class="input" id="importLinks" rows="4" placeholder="https://…\nhttps://…" dir="ltr"></textarea><div id="importAlert"></div><button class="btn btn-primary btn-block" type="submit" style="margin-top:12px">'+(ar?'حوّلها لقائمة':'Continue')+' <span class="arr" aria-hidden="true">'+(ar?'←':'→')+'</span></button><div id="importPreview"></div></form></div></div></section>'
  + '<section><div class="wrap split"><div>'+sectionHead(t('reqEyebrow'), t('reqTitle'), t('reqLead'))
  + '<div class="form-note reveal">'+(ar?'مثال: رابط حذاء أو ساعة من أي متجر عالمي — أضف المقاس واللون في الملاحظات، وسنراجع التوفر والتكلفة الكاملة قبل أي شراء.':'Add the size and colour in the notes. We confirm availability and the final total before ordering.')+'</div>'
  + '<div class="panel reveal" style="margin-top:20px"><h3>'+(ar?'بحث بصري':'Visual search')+'</h3>'
  + '<p class="muted small">'+(ar?'ارفع صورة لمعاينتها محليًا فقط. لا يوجد تعرّف تلقائي على الصورة في هذه النسخة — اختر التصنيف بنفسك وسنعرض منتجات مشابهة من الكتالوج التجريبي.':'Upload an image to preview it on this device. Images are not recognised automatically, so choose a category and we will show similar pieces.')+'</p>'
  + '<div class="form-grid"><div class="field"><label for="vsFile">'+(ar?'صورة المنتج':'Product image')+'</label><input class="input" id="vsFile" type="file" accept="image/*"></div>'
  + '<div class="field"><label for="vsCat">'+t('pCat')+'</label><select class="input" id="vsCat">'
  + D.categories.map(function(c){return '<option value="'+c.id+'">'+esc(c.en)+'</option>';}).join('')+'</select></div></div>'
  + '<div id="vsPreview" style="margin-top:14px"></div>'
  + '<button class="btn btn-ghost" data-action="vsMatch" style="margin-top:14px">'+(ar?'اعرض المشابه من الكتالوج':'Show similar pieces')+'</button>'
  + '<div id="vsResults" style="margin-top:16px"></div></div>'
  + calculatorHTML() + '</div>'
  + '<form class="panel reveal" id="requestForm" novalidate><div class="form-grid">'
  + field('rqUrl', t('fUrl'), '<input class="input" id="rqUrl" type="url" inputmode="url" placeholder="https://…" autocomplete="off">', t('fUrlHint'), t('errUrl'))
  + field('rqName', t('fName'), '<input class="input" id="rqName" type="text" placeholder="'+(ar?'مثال: حذاء رياضي أبيض مقاس 43':'e.g. White sneakers, size 43')+'">')
  + field('rqQty', t('fQty'), '<input class="input" id="rqQty" type="number" min="1" max="99" value="1">', '', t('errQty'))
  + field('rqBudget', t('fBudget'), '<input class="input" id="rqBudget" type="number" min="0" step="any" placeholder="e.g. 120">', t('fBudgetHint'))
  + '<div class="field full"><label for="rqNotes">'+t('fNotes')+'</label><textarea class="input" id="rqNotes" rows="3"></textarea></div>'
  + '</div><div id="rqAlert"></div>'
  + '<button class="btn btn-gold btn-block" type="submit" style="margin-top:18px">'+t('reqSubmit')+'</button>'
  + '<p class="small muted" style="margin:12px 0 0">'+t('cartNote')+'</p></form>'
  + '</div></section>';
}

/* ---------- HOW / TRUST / FAQ / CONTACT / SUPPORT ---------- */
function viewHow(){
  var ar = state.lang==='ar';
  var faqs = [[t('faq1Q'),t('faq1A')],[t('faq2Q'),t('faq2A')],[t('faq3Q'),t('faq3A')],[t('faq4Q'),t('faq4A')],
    ar?['أجيب رابط السلة منين؟','من زر المشاركة داخل سلة المتجر الذي تطلب منه انسخ الرابط والصقه في «اطلب برابط». يمكنك أيضًا لصق روابط منتجات منفصلة، كل رابط في سطر.']:['Where do I get the cart link?','Use the share button inside your Shein UAE cart, copy the link, and paste it under “Request by link”. You can also paste separate Shein UAE product links, one per line.'],
    ar?['الكمية ظهرت غلط، أعمل إيه؟','روابط المشاركة قد لا تحمل الكميات. بعد تحويل الروابط لقائمة عدّل كمية كل قطعة قبل إضافتها للسلة، ويمكنك تعديلها لاحقًا من السلة نفسها.']:['The quantity looks wrong — what now?','Shared links may not carry quantities. After turning links into a list, adjust each quantity before adding to the cart; you can also change it later in the cart.'],
    ar?['إيه فكرة الدفعة الأولى؟','في هذه النسخة التجريبية يمكنك تجربة تقسيم المبلغ التجريبي لنسبة تدفع أولًا وباقٍ لاحقًا. النسبة والطريقة الحقيقيتان يضبطهما المالك قبل الإطلاق، ولا يوجد دفع فعلي هنا.']:['How does the deposit work?','The 50% deposit applies to the items total only. On delivery, you pay the remaining items balance plus Egypt delivery, which starts from 95 EGP depending on your location.'],
    ar?['التوصيل والاسترجاع بيتحسبوا إزاي؟','يضبطهما المالك حسب سياسته ومناطق خدمته. تكلفة الشحن والرسوم تظهر «بعد المراجعة» ولا نعد بمدة أو سياسة غير مؤكدة.']:['How long does delivery take, and what does it cost?','Orders from Shein UAE usually arrive within 10–15 days. Delivery inside Egypt starts from 95 EGP, depending on your location; the final fee is confirmed for your exact address before dispatch.']];
  return '<section><div class="wrap">'+sectionHead(t('howEyebrow'), t('howTitle'))
  + '<div class="steps" style="margin-top:30px">'
  + [[t('step1T'),t('step1S')],[t('step2T'),t('step2S')],[t('step3T'),t('step3S')],[t('step4T'),t('step4S')]].map(function(s,i){
      return '<article class="step reveal"><span class="num">0'+(i+1)+'</span><h3>'+s[0]+'</h3><p class="muted">'+s[1]+'</p></article>'; }).join('')
  + '</div></div></section>'
  + '<section class="band"><div class="wrap">'+sectionHead(t('trustEyebrow'), t('trustTitle'))
  + '<div class="trust-grid" style="margin-top:28px">'
  + [[t('trust1T'),t('trust1S')],[t('trust2T'),t('trust2S')],[t('trust3T'),t('trust3S')]].map(function(s){
      return '<article class="panel reveal"><h3>✦ '+s[0]+'</h3><p class="muted">'+s[1]+'</p></article>'; }).join('')
  + '</div><p class="form-note">'+t('ownerNote')+'</p></div></section>'
  + '<section class="policy-sec"><div class="wrap policy-wrap">'+policyHTML()+'</div></section>'
  + '<section><div class="wrap split"><div><h2 class="reveal">'+t('faqTitle')+'</h2>'
  + faqs.map(function(f,i){
      return '<div class="faq-item reveal"><button data-action="faq" data-id="'+i+'" aria-expanded="false"><span>'+f[0]+'</span><span aria-hidden="true">＋</span></button>'
        + '<div class="faq-body" id="faq-'+i+'" hidden>'+f[1]+'</div></div>'; }).join('')
  + '<div class="panel reveal" style="margin-top:22px"><h3>'+(ar?'تذاكر الدعم':'Support tickets')+'</h3>'
  + '<p class="muted small">'+(ar?'أنشئ تذكرة محلية تجريبية وتابع ردود الإدارة من هنا ومن لوحة الإدارة.':'Create a ticket and follow admin replies here and in the admin panel.')+'</p>'
  + (state.tickets.length ? state.tickets.map(ticketHTML).join('') : '<p class="muted">'+t('noData')+'</p>')
  + '</div></div>'
  + '<div><h2 class="reveal">'+t('contactTitle')+'</h2><p class="lead reveal">'+t('contactLead')+'</p>'
  + '<form class="panel reveal" id="contactForm" novalidate style="margin-top:20px"><div class="form-grid">'
  + field('ctName', t('fFullName'), '<input class="input" id="ctName" type="text">')
  + field('ctEmail', t('fEmail'), '<input class="input" id="ctEmail" type="email">', '', t('errEmail'))
  + '<div class="field full" data-field="ctSubject"><label for="ctSubject">'+t('fSubject')+'</label><input class="input" id="ctSubject" type="text"><span class="error">'+t('errRequired')+'</span></div>'
  + '<div class="field full" data-field="ctMessage"><label for="ctMessage">'+t('fMessage')+'</label><textarea class="input" id="ctMessage" rows="4"></textarea><span class="error">'+t('errRequired')+'</span></div>'
  + '</div><div id="ctAlert"></div><button class="btn btn-primary btn-block" type="submit" style="margin-top:16px">'+t('sendMsg')+'</button></form>'
  + '<button class="btn btn-ghost btn-block" data-action="openWelcome" style="margin-top:14px">View the welcome message</button>'
  + '<a class="btn btn-primary btn-block" href="https://wa.me/201117200732?text=Hello%2C%20girls.%20I%20need%20help%20with%20my%20By.Seam%20order." target="_blank" rel="noopener" style="margin-top:14px">Chat on WhatsApp</a>'
  + '<button class="btn btn-gold btn-block" data-action="openConcierge" style="margin-top:14px">Chat with the concierge</button>'
  + '</div></div></section>';
}
function ticketHTML(tk){
  var ar = state.lang==='ar';
  return '<div class="order-card"><div class="order-head"><strong>'+esc(tk.code)+'</strong>'
    + '<span class="status '+(tk.status==='open'?'s-review':'s-done')+'">'+(tk.status==='open'?(ar?'مفتوحة':'Open'):(ar?'مغلقة':'Closed'))+'</span></div>'
    + '<p style="margin:8px 0 4px"><strong>'+esc(tk.subject)+'</strong></p><p class="muted small" style="margin:0">'+esc(tk.message)+'</p>'
    + (tk.reply?'<p class="form-note">'+(ar?'رد الإدارة: ':'Admin reply: ')+esc(tk.reply)+'</p>':'')
    + '</div>';
}

/* ---------- CART ---------- */
function cartTotals(){
  var items=0, por=0;
  state.cart.forEach(function(i){ if(i.price==null) por+=i.qty; else items+=lineEGP(i); });
  var delivery = state.cart.length ? DELIVERY_FROM : 0;
  var deposit = Math.round(items/2);
  return { demo:items, total:items, items:items, por:por, delivery:delivery,
    grand:items+delivery, deposit:deposit, due:(items-deposit)+delivery };
}
var depositPct = 50;
function deliveryLocationHTML(){
  var loc = state.deliveryLocation||'';
  var opts = [['','Select your area'],['Cairo','Cairo'],['Giza','Giza'],['Alexandria','Alexandria'],['Other governorate','Other governorate']];
  return '<div class="field" style="margin:14px 0"><label for="deliveryLocation">Delivery location in Egypt</label>'
    + '<select class="input" id="deliveryLocation" aria-label="Delivery location in Egypt">'
    + opts.map(function(o){ return '<option value="'+o[0]+'"'+(loc===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')
    + '</select><span class="hint">Delivery starts from 95 EGP. The final fee is confirmed for your exact location.</span></div>';
}
function summaryHTML(){
  var tt = cartTotals();
  return '<div class="summary-items"><p class="eyebrow">Items</p>'
    + state.cart.map(function(i){
        return '<div class="summary-row"><span>'+esc(i.name)+' × '+i.qty
          + (i.price!=null?'<br><span class="small muted">'+formulaText(i.price)+' = '+money(egpPrice(i.price))+' EGP each</span>':'<br><span class="small muted">'+t('priceOnRequest')+'</span>')
          + '</span><strong>'+(i.price==null?'—':money(lineEGP(i))+' EGP')+'</strong></div>';
      }).join('')+'</div>'
    + '<div class="summary-row"><span>Items subtotal</span><strong>'+money(tt.items)+' EGP</strong></div>'
    + (tt.por?'<div class="summary-row"><span>'+t('porItems')+'</span><strong>'+tt.por+' '+(tt.por===1?'item':t('itemsUnit'))+' · '+t('priceOnRequest')+'</strong></div>':'')
    + deliveryLocationHTML()
    + '<div class="summary-row"><span>Egypt delivery</span><strong>From '+money(tt.delivery)+' EGP</strong></div>'
    + '<div class="summary-row"><span>Arrival from Shein UAE</span><strong>10–15 days</strong></div>'
    + '<div class="summary-row total"><span>Estimated grand total</span><span>From '+money(tt.grand)+' EGP'+(tt.por?' + price on request':'')+'</span></div>'
    + '<p class="small muted">Estimated with the minimum delivery fee. Your final delivery fee depends on your exact location and is confirmed before dispatch.</p>'
    + (tt.items?'<div class="deposit-box"><strong>50% deposit on items</strong>'
      + '<div class="deposit-split" aria-hidden="true"><span style="width:50%"></span><span style="width:50%"></span></div>'
      + '<div class="summary-row"><span>Deposit to confirm</span><strong>'+money(tt.deposit)+' EGP</strong></div>'
      + '<div class="summary-row"><span>Due on delivery</span><strong>From '+money(tt.due)+' EGP</strong></div>'
      + '<p class="small muted">Due on delivery = remaining items balance + Egypt delivery.</p></div>':'')
    + '<p class="small muted">'+t('cartNote')+'</p>'
    + '<button class="btn-link" data-nav="policy">Company policy <span class="arr" aria-hidden="true">→</span></button>';
}
function cartLineHTML(i, idx){
  var p = i.productId ? findProduct(i.productId) : null;
  var art = p ? productArt(p, idx%3) : customArt(i.name);
  return '<div class="cart-line"><div class="cart-thumb">'+art+'</div><div>'
    + '<strong>'+esc(i.name)+'</strong>'
    + (i.custom?'<br><span class="tag tag-demo">'+t('customItem')+'</span> <span class="small muted" dir="ltr">'+esc(i.url||'')+'</span>':'')
    + (i.notes?'<br><span class="small muted">'+esc(i.notes)+'</span>':'')
    + '<br><span class="small">'+(i.price==null?t('priceOnRequest'):formulaText(i.price)+' = '+money(egpPrice(i.price))+' EGP / item')+'</span>'
    + '<div style="display:flex;gap:14px;align-items:center;margin-top:8px">'
    + '<span class="qty"><button data-action="qtyMinus" data-id="'+idx+'" aria-label="-">−</button><output aria-label="'+t('qty')+'">'+i.qty+'</output><button data-action="qtyPlus" data-id="'+idx+'" aria-label="+">＋</button></span>'
    + '<button class="link-btn" data-action="removeLine" data-id="'+idx+'">'+t('remove')+'</button></div></div>'
    + '<strong>'+(i.price==null?'—':money(lineEGP(i))+' EGP')+'</strong></div>';
}
function renderCart(){
  var body = $('#cartBody'), foot = $('#cartFoot');
  if(!state.cart.length){
    body.innerHTML = '<div class="empty"><span class="big" aria-hidden="true">🛍</span><h3>'+t('cartEmptyT')+'</h3><p class="muted">'+t('cartEmptyS')+'</p>'
      + '<button class="btn btn-primary" data-action="cartShop">'+t('startShopping')+'</button></div>';
    foot.innerHTML = '';
  } else {
    body.innerHTML = state.cart.map(cartLineHTML).join('');
    foot.innerHTML = summaryHTML()
      + '<button class="btn btn-gold btn-block" data-action="goCheckout" style="margin-top:10px">'+t('checkout')+'</button>'
      + '<button class="btn btn-ghost btn-block" data-action="closeCart" style="margin-top:8px">'+t('continueShopping')+'</button>';
  }
  badges();
}
function openCart(){ renderCart(); $('#scrim').hidden=false; $('#cartDrawer').hidden=false; $('#closeCartBtn').focus(); }
function closeCart(){ $('#scrim').hidden=true; $('#cartDrawer').hidden=true; }
function addToCart(item){
  var existing = null;
  state.cart.forEach(function(i){ if(item.productId && i.productId===item.productId) existing=i; });
  if(existing) existing.qty = Math.min(99, existing.qty + item.qty);
  else state.cart.push(item);
  save(); badges(); toast(t('addedCart'));
  var b=$('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}

/* ---------- CHECKOUT (multi-step: details -> review -> submit) ---------- */
var checkoutStep = 1, checkoutDraft = {};
function stepsBar(step){
  var ar = state.lang==='ar';
  var labels = ar?['بياناتك','مراجعة الطلب','الإرسال']:['Your details','Review order','Submit'];
  return '<ol class="steps-bar">'+labels.map(function(l,i){
    return '<li class="'+(step===i+1?'current':step>i+1?'done':'')+'"><span>'+(i+1)+'</span>'+l+'</li>'; }).join('')+'</ol>';
}
function viewCheckout(){
  if(!state.cart.length){
    return '<section><div class="wrap"><div class="empty"><span class="big">🛍</span><h2>'+t('cartEmptyT')+'</h2><p class="muted">'+t('cartEmptyS')+'</p>'
      + '<button class="btn btn-primary" data-nav="shop">'+t('startShopping')+'</button></div></div></section>';
  }
  var ar = state.lang==='ar';
  var d = Object.assign({}, state.profile, checkoutDraft);
  var left = '';
  if(checkoutStep===1){
    left = '<form class="panel" id="checkoutForm" novalidate><div class="form-grid">'
      + field('coName', t('fFullName'), '<input class="input" id="coName" value="'+esc(d.name||'')+'" autocomplete="name">')
      + field('coPhone', t('fPhone'), '<input class="input" id="coPhone" type="tel" value="'+esc(d.phone||'')+'" autocomplete="tel" placeholder="01xxxxxxxxx">', '', t('errPhone'))
      + field('coEmail', t('fEmail'), '<input class="input" id="coEmail" type="email" value="'+esc(d.email||'')+'" autocomplete="email">', '', t('errEmail'))
      + field('coCity', 'City / governorate *', '<input class="input" id="coCity" value="'+esc(d.city||state.deliveryLocation||'')+'" placeholder="e.g. Cairo">', 'Egypt delivery starts from 95 EGP. The final fee depends on your exact location.')
      + '<div class="field full" data-field="coAddress"><label for="coAddress">'+t('fAddress')+'</label><textarea class="input" id="coAddress" rows="2">'+esc(d.address||'')+'</textarea><span class="error">'+t('errRequired')+'</span></div>'
      + '<div class="field full"><label for="coNotes">'+t('fOrderNotes')+'</label><textarea class="input" id="coNotes" rows="2">'+esc(d.notes||'')+'</textarea></div>'
      + '</div><div id="coAlert"></div>'
      + '<button class="btn btn-primary btn-block" type="submit" style="margin-top:18px">'+(ar?'التالي: مراجعة الطلب':'Next: review order')+' →</button></form>';
  } else {
    left = '<div class="panel"><h3>'+(ar?'راجِع قبل الإرسال':'Review before submitting')+'</h3>'
      + state.cart.map(cartLineHTML).join('')
      + '<div class="form-note"><strong>'+esc(d.name||'')+'</strong> · <span dir="ltr">'+esc(d.phone||'')+'</span><br>'+esc(d.city||'')+' — '+esc(d.address||'')
      + (d.notes?'<br>'+esc(d.notes):'')+'</div>'
      + '<div class="alert alert-ok">'+(ar?'تقديري الآن: مجموع الأسعار التجريبية فقط. المؤكد لاحقًا: التقدير الكامل بعد مراجعة التوفر والشحن والرسوم — ولا يُشترى شيء قبل تأكيدك.':'Each item uses selected price × 16 + 75 EGP. Egypt delivery starts from 95 EGP, depending on location. The 50% deposit applies to the items total; the remaining items balance, plus delivery, is paid on delivery. Arrival takes 10–15 days.')+'</div>'
      + '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-ghost" data-action="coBack">'+(ar?'رجوع للبيانات':'Back to details')+'</button>'
      + '<button class="btn btn-gold" id="submitOrderBtn" data-action="submitOrder" style="flex:1">'+t('submitOrder')+'</button></div></div>';
  }
  return '<section><div class="wrap">'+sectionHead(t('coEyebrow'), t('coTitle'), t('coLead'))
  + stepsBar(checkoutStep)
  + '<div class="checkout-grid" style="margin-top:24px"><div>'+left+'</div>'
  + '<aside class="panel sticky-panel"><h3>'+t('orderSummary')+'</h3>'+summaryHTML()+'</aside></div></div></section>';
}
function viewSuccess(code){
  return '<section><div class="wrap"><div class="panel success-hero reveal in"><div class="seal" aria-hidden="true">✓</div>'
    + '<h2>'+t('successT')+'</h2><p class="lead" style="margin-inline:auto">'+t('successS')+'</p>'
    + '<p class="muted small">'+t('trackCode')+'</p><p><span class="code-box" dir="ltr">'+esc(code)+'</span></p>'
    + (function(){ var o=state.orders.filter(function(x){return x.code===code;})[0]; return o?((o.estimate!=null?'<p>'+orderMoneyHTML(o)+'</p>':'<p class="small muted">Items total confirmed after review. Egypt delivery starts from 95 EGP, depending on location.</p>')+whatsappCheckoutHTML(o)):''; })()
    + '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:18px">'
    + '<button class="btn btn-primary" data-nav="account">'+t('goAccount')+'</button>'
    + '<button class="btn btn-ghost" data-nav="home">'+t('backHome')+'</button></div></div></div></section>';
}

/* ---------- ACCOUNT ---------- */
var accountTab = 'orders', openOrderCode = null;
function statusChip(s){ return '<span class="status s-'+s+'">'+t('st-'+s)+'</span>'; }
function fmtDate(ts){ try{ return new Date(ts).toLocaleDateString(state.lang==='ar'?'ar-EG':'en-GB',{year:'numeric',month:'short',day:'numeric'}); }catch(e){ return ''; } }
function timelineHTML(order){
  var stages = [['new',t('tlPlaced')],['review',t('tlReview')],['priced',t('tlPriced')],['shipping',t('tlShipping')],['done',t('tlDone')]];
  var idx = stages.map(function(s){return s[0];}).indexOf(order.status);
  if(order.status==='cancelled') return '<p class="alert alert-err">'+t('st-cancelled')+'</p>';
  return '<ol class="timeline">'+stages.map(function(s,i){
    return '<li class="'+(i<idx?'done':i===idx?'current done':'')+'"><span class="dot"></span><strong>'+s[1]+'</strong>'
      + (i===idx?'<br><span class="small muted">'+t('st-'+order.status)+'</span>':'')+'</li>';
  }).join('')+'</ol>';
}
function orderCardHTML(o){
  var open = openOrderCode===o.code;
  return '<article class="order-card"><div class="order-head"><div><strong dir="ltr">'+esc(o.code)+'</strong>'
    + (o.demo?' <span class="tag tag-demo">Sample</span>':'')
    + '<br><span class="small muted">'+t('placedOn')+' '+fmtDate(o.t)+'</span></div>'
    + statusChip(o.status)+'</div>'
    + '<p class="small muted" style="margin:10px 0">'+o.items.map(function(i){return esc(i.name)+' × '+i.qty;}).join(' · ')+'</p>'
    + '<p style="margin:0 0 12px">'+(o.estimate==null
        ? '<strong>'+t('estimate')+':</strong> '+t('notYet')
        : orderMoneyHTML(o).replace(/^<br>/,''))+'</p>'
    + '<button class="btn btn-ghost" data-action="toggleOrder" data-id="'+esc(o.code)+'" aria-expanded="'+open+'">'+t('orderDetail')+' '+(open?'▴':'▾')+'</button>'
    + (open?'<div style="margin-top:20px"><h3>'+t('timeline')+'</h3>'+timelineHTML(o)
        + '<h3>'+t('items')+'</h3>'+o.items.map(function(i){
            return '<div class="summary-row"><span>'+esc(i.name)+' × '+i.qty+(i.price!=null?' <span class="small muted">('+formulaText(i.price)+')</span>':'')+(i.url?' <span class="small muted" dir="ltr">'+esc(i.url)+'</span>':'')+'</span><strong>'+(i.price==null?t('priceOnRequest'):money(lineEGP(i))+' EGP')+'</strong></div>';
          }).join('')+'</div>':'')
    + '</article>';
}
function loyaltyHTML(){
  var ar = state.lang==='ar';
  var pts = state.loyalty.points;
  var level = pts>=1000?(ar?'بلاتيني':'Platinum'):pts>=500?(ar?'ذهبي':'Gold'):pts>=200?(ar?'فضي':'Silver'):(ar?'برونزي':'Bronze');
  return '<div class="panel" style="margin-bottom:18px"><div class="order-head"><h3 style="margin:0">'+(ar?'نقاط الولاء':'Loyalty points')+'</h3></div>'
    + '<p><span class="price" style="font-size:2rem">'+money(pts)+'</span> '+(ar?'نقطة':'points')+' · '+(ar?'المستوى':'Level')+': <strong>'+level+'</strong></p>'
    + '<div class="progress" role="progressbar" aria-valuenow="'+Math.min(100,pts/10)+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+Math.min(100,pts/10)+'%"></span></div>'
    + '<p class="small muted">'+(ar?'المكافآت غير مفعّلة حتى يضبط المالك قواعدها (قيمة النقطة، الاستبدال، الإحالة). رمز إحالتك التجريبي:':'Rewards stay inactive until the owner configures the rules (point value, redemption, referral). Your referral code:')+' <strong dir="ltr">BYSEAM</strong> · '+(ar?'إحالات':'Referrals')+': '+state.loyalty.referrals+'</p>'
    + state.loyalty.history.slice(0,5).map(function(h){ return '<div class="summary-row"><span>'+esc(h.label)+' <span class="small muted">'+fmtDate(h.t)+'</span></span><strong>+'+h.pts+'</strong></div>'; }).join('')
    + '</div>';
}
function viewAccount(){
  var ar = state.lang==='ar';
  var tabs = [['orders',t('tabOrders')],['profile',t('tabProfile')],['wishlist',t('tabWishlist')],['notifs',t('tabNotifs')],['settings',t('tabSettings')]];
  var body = '';
  if(accountTab==='orders'){
    body = loyaltyHTML() + (state.orders.length ? state.orders.map(orderCardHTML).join('')
      : '<div class="empty"><span class="big">◎</span><h3>'+t('noOrdersT')+'</h3><p class="muted">'+t('noOrdersS')+'</p><button class="btn btn-primary" data-nav="shop">'+t('startShopping')+'</button></div>');
  } else if(accountTab==='profile'){
    var p = state.profile;
    body = '<form class="panel" id="profileForm" novalidate><div class="form-grid">'
      + field('pfName', t('fFullName'), '<input class="input" id="pfName" value="'+esc(p.name)+'">')
      + field('pfPhone', t('fPhone'), '<input class="input" id="pfPhone" type="tel" value="'+esc(p.phone)+'" placeholder="01xxxxxxxxx">', '', t('errPhone'))
      + field('pfEmail', t('fEmail'), '<input class="input" id="pfEmail" type="email" value="'+esc(p.email)+'">', '', t('errEmail'))
      + field('pfCity', t('fCity'), '<input class="input" id="pfCity" value="'+esc(p.city)+'">')
      + '<div class="field full"><label for="pfAddress">'+t('fAddress')+'</label><textarea class="input" id="pfAddress" rows="2">'+esc(p.address)+'</textarea></div>'
      + '</div><div id="pfAlert"></div><button class="btn btn-primary" type="submit" style="margin-top:16px">'+t('saveProfile')+'</button></form>';
  } else if(accountTab==='wishlist'){
    var items = state.wishlist.map(findProduct).filter(Boolean);
    body = items.length ? '<div class="product-grid">'+items.map(productCard).join('')+'</div>'
      : '<div class="empty"><span class="big">♡</span><h3>'+t('wishEmptyT')+'</h3><p class="muted">'+t('wishEmptyS')+'</p><button class="btn btn-primary" data-nav="shop">'+t('navShop')+'</button></div>';
  } else if(accountTab==='notifs'){
    body = '<div style="margin-bottom:14px"><button class="btn btn-ghost" data-action="markAllRead">'+t('markAllRead')+'</button></div>'
      + (state.notifications.length ? state.notifications.map(function(n){
          return '<div class="notif'+(n.read?'':' unread')+'"><span aria-hidden="true">✦</span><div><p style="margin:0">'+esc(n[state.lang]||n.ar)+'</p><span class="small muted">'+fmtDate(n.t)+'</span></div></div>';
        }).join('') : '<div class="empty"><p class="muted">'+t('noNotifs')+'</p></div>');
  } else {
    var s = state.settings;
    function sw(key, label, val){ return '<div class="switch-row"><span>'+label+'</span><button class="switch" role="switch" aria-checked="'+!!val+'" data-action="setting" data-id="'+key+'" aria-label="'+esc(label)+'"></button></div>'; }
    body = '<div class="panel">'      + '<div class="switch-row"><span>'+t('setTheme')+'</span><button class="pill-btn" data-action="toggleTheme">'+(state.theme==='light'?t('dark'):t('light'))+'</button></div>'
      + sw('notifs', t('setNotifs'), s.notifs) + sw('offers', t('setOffers'), s.offers)
      + sw('consent', ar?'الموافقة على التخصيص المحلي (مفضلة/طلبات على هذا الجهاز فقط)':'Allow local personalisation (wishlist and orders on this device only)', s.consent)
      + sw('personalize', ar?'إظهار توصيات مخصصة محليًا':'Show personalised recommendations on this device', s.personalize)
      + sw('sound', ar?'أصوات واجهة خفيفة (صامت افتراضيًا)':'Soft UI sounds (silent by default)', s.sound)
      + '<p class="small muted">'+(ar?'لا تُرسَل أي بيانات تخصيص لأي خادم في هذه النسخة التجريبية.':'No personalisation data is sent to a server.')+'</p></div>';
  }
  return '<section style="padding:0"><div class="wrap"><div class="dash">'
    + '<aside class="side" aria-label="Account"><p class="eyebrow" style="padding:6px 14px 0">'+t('accEyebrow')+'</p>'
    + tabs.map(function(tb){ return '<button data-action="accTab" data-id="'+tb[0]+'" class="'+(accountTab===tb[0]?'active':'')+'">'+tb[1]+'</button>'; }).join('')
    + '</aside><div><h2>'+t('accTitle')+'</h2>'+body+'</div></div></div></section>';
}

/* ---------- ADMIN ---------- */
var adminTab = 'overview', adminQ = '', adminStatus = 'all', editingProduct = null;
function customers(){
  var map = {};
  state.orders.forEach(function(o){
    var k = o.customer.phone || o.customer.email;
    if(!map[k]) map[k] = { name:o.customer.name, phone:o.customer.phone, email:o.customer.email, city:o.customer.city, orders:0, value:0 };
    map[k].orders++; map[k].value += (o.estimate||0);
  });
  return Object.keys(map).map(function(k){ return map[k]; });
}
function chartSVG(){
  var counts = D.statuses.map(function(s){ return state.orders.filter(function(o){return o.status===s;}).length; });
  var max = Math.max.apply(null, counts.concat([1]));
  var W=720,H=240,bw=72,gap=(W-bw*6)/7;
  var bars = counts.map(function(c,i){
    var h = Math.round((H-70)*c/max), x = gap+i*(bw+gap), y = H-46-h;
    return '<rect x="'+x+'" y="'+y+'" width="'+bw+'" height="'+h+'" rx="10" fill="'+(i===0?'#b08a3e':'#3a3126')+'" opacity="'+(0.55+0.45*c/max)+'"/>'
      + '<text x="'+(x+bw/2)+'" y="'+(y-10)+'" text-anchor="middle" font-size="19" font-weight="700" fill="currentColor">'+c+'</text>'
      + '<text x="'+(x+bw/2)+'" y="'+(H-16)+'" text-anchor="middle" font-size="13" fill="currentColor" opacity=".65">'+esc(t('st-'+D.statuses[i]).split('—')[0].trim())+'</text>';
  }).join('');
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(t('chartTitle'))+'" style="width:100%;height:auto">'+bars+'</svg>';
}
function viewAdmin(){
  var ar = state.lang==='ar';
  var tabs = [['overview',t('tabOverview')],['orders',t('tabAdminOrders')],['customers',t('tabCustomers')],['catalog',t('tabCatalog')],
    ['tickets', ar?'تذاكر الدعم':'Support tickets'],['automation', ar?'الأتمتة':'Automation']];
  var body = '';
  if(adminTab==='overview'){
    var revenue = state.orders.reduce(function(a,o){return a+(o.estimate||0);},0);
    var por = 0, demoItems = 0;
    state.orders.forEach(function(o){ o.items.forEach(function(i){ if(i.price==null) por+=i.qty; else demoItems+=i.qty; }); });
    var avg = state.orders.length ? Math.round(revenue/state.orders.length) : 0;
    body = '<div class="stats">'
      + [[t('statOrders'), state.orders.length],[t('statNew'), state.orders.filter(function(o){return o.status==='new';}).length],
         [t('statRevenue'), money(revenue)+' '+t('currency')],[t('statProducts'), state.products.length]].map(function(s){
          return '<div class="stat"><span class="v">'+s[1]+'</span><span class="muted small">'+s[0]+'</span></div>'; }).join('')
      + '</div><div class="chart-box"><h3>'+t('chartTitle')+' <span class="tag tag-demo">Sample</span></h3>'+chartSVG()+'</div>'
      + '<div class="stats">'
      + [[ar?'متوسط قيمة التقدير':'Average items total', money(avg)+' '+t('currency')],
         [ar?'منتجات بسعر عند الطلب':'Price-on-request items', por],
         [ar?'منتجات بسعر تجريبي':'Priced items', demoItems],
         [ar?'عملاء (محلي)':'Customers (local)', customers().length]].map(function(s){
          return '<div class="stat"><span class="v">'+s[1]+'</span><span class="muted small">'+s[0]+'</span></div>'; }).join('')
      + '</div><p class="form-note">These figures use the data saved on this device only.</p>'
      + '<div class="panel" style="margin-top:18px"><h3>WhatsApp checkout</h3><p class="small muted">Confirmed By.Seam WhatsApp: +20 111 720 0732 (wa.me/201117200732). Customers review a ready-made message and send it themselves.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="input" id="whatsappNumberInput" inputmode="tel" dir="ltr" placeholder="201117200732" value="'+esc(state.whatsappNumber||'')+'" aria-label="By.Seam WhatsApp number" style="flex:1;min-width:220px"><button class="btn btn-primary" data-action="saveWhatsapp">Save number</button></div></div>';
  } else if(adminTab==='orders'){
    var list = state.orders.filter(function(o){
      var q = adminQ.trim().toLowerCase();
      var matchQ = !q || (o.code+' '+o.customer.name+' '+o.customer.phone).toLowerCase().indexOf(q)>-1;
      return matchQ && (adminStatus==='all' || o.status===adminStatus);
    });
    body = '<div class="toolbar"><label class="search-box"><span>⌕</span><input id="adminSearch" type="search" placeholder="'+esc(t('searchOrders'))+'" value="'+esc(adminQ)+'"></label>'
      + '<select class="input" id="adminStatusFilter" aria-label="'+t('filterStatus')+'"><option value="all">'+t('filterStatus')+'</option>'
      + D.statuses.map(function(s){ return '<option value="'+s+'"'+(adminStatus===s?' selected':'')+'>'+t('st-'+s)+'</option>'; }).join('')+'</select></div>'
      + (list.length ? '<div class="table-wrap"><table><thead><tr><th>'+t('thOrder')+'</th><th>'+t('thCustomer')+'</th><th>'+t('thDate')+'</th><th>'+t('thItems')+'</th><th>'+t('thEstimate')+'</th><th>'+t('thStatus')+'</th></tr></thead><tbody>'
        + list.map(function(o){
            return '<tr><td><strong dir="ltr">'+esc(o.code)+'</strong>'+(o.demo?' <span class="tag tag-demo">Sample</span>':'')+'</td>'
              + '<td>'+esc(o.customer.name)+'<br><span class="small muted" dir="ltr">'+esc(o.customer.phone)+'</span></td>'
              + '<td>'+fmtDate(o.t)+'</td><td class="small">'+o.items.map(function(i){return esc(i.name)+' × '+i.qty;}).join('<br>')+'</td>'
              + '<td><div style="display:flex;gap:6px;align-items:center"><input class="input" style="width:110px;padding:8px" type="number" min="0" id="est-'+esc(o.code)+'" value="'+(o.estimate==null?'':o.estimate)+'" placeholder="'+esc(t('estimatePh'))+'" aria-label="'+esc(t('estimatePh'))+'">'
              + '<button class="btn btn-ghost" style="min-height:40px;padding:6px 12px" data-action="saveEstimate" data-id="'+esc(o.code)+'">'+t('setEstimate')+'</button></div></td>'
              + '<td><select class="input" style="width:auto;padding:8px" data-action-change="orderStatus" data-id="'+esc(o.code)+'" aria-label="'+t('thStatus')+'">'
              + D.statuses.map(function(s){ return '<option value="'+s+'"'+(o.status===s?' selected':'')+'>'+t('st-'+s)+'</option>'; }).join('')+'</select></td></tr>';
          }).join('')+'</tbody></table></div>'
        : '<div class="empty"><p class="muted">'+t('noData')+'</p></div>');
  } else if(adminTab==='customers'){
    var cs = customers();
    body = cs.length ? '<div class="table-wrap"><table><thead><tr><th>'+t('thName')+'</th><th>'+t('thPhone')+'</th><th>'+t('thEmail')+'</th><th>'+t('thCity')+'</th><th>'+t('thOrders')+'</th><th>'+t('thEstimate')+'</th></tr></thead><tbody>'
      + cs.map(function(c){ return '<tr><td><strong>'+esc(c.name)+'</strong></td><td dir="ltr">'+esc(c.phone)+'</td><td dir="ltr">'+esc(c.email)+'</td><td>'+esc(c.city)+'</td><td>'+c.orders+'</td><td>'+money(c.value)+' '+t('currency')+'</td></tr>'; }).join('')
      + '</tbody></table></div>' : '<div class="empty"><p class="muted">'+t('noData')+'</p></div>';
  } else if(adminTab==='catalog'){
    var ep = editingProduct ? findProduct(editingProduct) : null;
    body = '<form class="panel" id="productForm" novalidate style="margin-bottom:20px"><h3>'+(ep?t('editProduct'):t('addProduct'))+'</h3><div class="form-grid">'
      + field('prEn', t('pNameEn'), '<input class="input" id="prEn" value="'+esc(ep?ep.en:'')+'">')
      + '<div class="field"><label for="prCat">'+t('pCat')+'</label><select class="input" id="prCat">'
      + D.categories.map(function(c){ return '<option value="'+c.id+'"'+(ep&&ep.cat===c.id?' selected':'')+'>'+esc(c.en)+'</option>'; }).join('')+'</select></div>'
      + '<div class="field"><label for="prPrice">'+t('pPrice')+'</label><input class="input" id="prPrice" type="number" min="0" value="'+(ep&&ep.price!=null?ep.price:'')+'"></div>'
      + '</div><div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn btn-primary" type="submit">'+t('saveProduct')+'</button>'
      + (ep?'<button class="btn btn-ghost" type="button" data-action="cancelEdit">'+t('close')+'</button>':'')+'</div></form>'
      + '<div class="table-wrap"><table><thead><tr><th>'+t('items')+'</th><th>'+t('pCat')+'</th><th>'+t('thEstimate')+'</th><th>'+t('thActions')+'</th></tr></thead><tbody>'
      + state.products.map(function(p){
          return '<tr><td><strong>'+esc(prodName(p))+'</strong></td><td>'+esc(catName(p.cat))+'</td>'
            + '<td>'+(p.price==null?t('priceOnRequest'):formulaText(p.price)+' = '+money(egpPrice(p.price))+' EGP')+'</td>'
            + '<td><button class="btn btn-ghost" style="min-height:38px;padding:5px 13px" data-action="editProduct" data-id="'+p.id+'">'+t('editProduct')+'</button> '
            + '<button class="link-btn" data-action="deleteProduct" data-id="'+p.id+'">'+t('deleteProduct')+'</button></td></tr>';
        }).join('')+'</tbody></table></div>';
  } else if(adminTab==='tickets'){
    body = state.tickets.length ? state.tickets.map(function(tk){
      return '<div class="order-card"><div class="order-head"><strong>'+esc(tk.code)+' — '+esc(tk.subject)+'</strong>'
        + '<span class="status '+(tk.status==='open'?'s-review':'s-done')+'">'+tk.status+'</span></div>'
        + '<p class="muted">'+esc(tk.message)+'</p>'
        + (tk.reply?'<p class="form-note">'+esc(tk.reply)+'</p>':'')
        + '<div style="display:flex;gap:8px;flex-wrap:wrap"><input class="input" style="flex:1;min-width:200px" id="reply-'+esc(tk.code)+'" placeholder="'+(ar?'اكتب رد الإدارة…':'Write your reply…')+'" aria-label="Reply">'
        + '<button class="btn btn-primary" data-action="replyTicket" data-id="'+esc(tk.code)+'">'+(ar?'رد وإغلاق':'Reply and close')+'</button></div></div>';
    }).join('') : '<div class="empty"><p class="muted">'+t('noData')+'</p></div>';
  } else {
    var a = state.automation;
    function asw(key, label, desc){ return '<div class="switch-row"><span><strong>'+label+'</strong><br><span class="small muted">'+desc+'</span></span>'
      + '<button class="switch" role="switch" aria-checked="'+!!a[key]+'" data-action="automation" data-id="'+key+'" aria-label="'+esc(label)+'"></button></div>'; }
    body = '<div class="panel">'
      + asw('autoNotif', ar?'إشعار تلقائي عند تغيّر الحالة':'Notify customers when the status changes', ar?'ينشئ إشعارًا محليًا للعميل عند تحديث حالة الطلب.':'Creates a local notification when an order status changes.')
      + asw('autoReview', ar?'نقل الطلبات الجديدة للمراجعة تلقائيًا':'Move new orders to review automatically', ar?'عند إنشاء طلب يبدأ مباشرة في حالة «قيد المراجعة».':'New orders start directly in “under review”.')
      + asw('lowStock', ar?'تنبيه نفاد/توفر (تجريبي)':'Availability alerts', ar?'مكان مخصص لتنبيهات التوفر بعد ربط مخزون حقيقي.':'Available once real inventory is connected.')
      + asw('weeklyDigest', ar?'ملخص أسبوعي (تجريبي)':'Weekly digest', ar?'يحتاج بريدًا/واتساب حقيقيًا من المالك قبل التفعيل الفعلي.':'Requires the owner’s real email or WhatsApp before activation.')
      + '<p class="small muted">'+(ar?'كل الأتمتة هنا محلية تجريبية داخل المتصفح.':'All automation runs locally in your browser.')+'</p></div>';
  }
  return '<section style="padding:0"><div class="wrap"><div class="dash">'
    + '<aside class="side" aria-label="Admin"><p class="eyebrow" style="padding:6px 14px 0">'+t('adminEyebrow')+'</p>'
    + tabs.map(function(tb){ return '<button data-action="adminTab" data-id="'+tb[0]+'" class="'+(adminTab===tb[0]?'active':'')+'">'+tb[1]+'</button>'; }).join('')
    + '</aside><div><h2>'+t('adminTitle')+'</h2>'+body+'</div></div></div></section>';
}

/* ---------- PRODUCT MODAL with gallery + zoom ---------- */
var modalQty = 1;
function openModal(html){ $('#modalBody').innerHTML = html; $('#modalWrap').hidden = false; $('#closeModalBtn').focus(); }
function closeModal(){ $('#modalWrap').hidden = true; $('#modalBody').innerHTML=''; }
function openProduct(id){
  var p = findProduct(id); if(!p) return;
  modalQty = 1;
  var wished = state.wishlist.indexOf(p.id)>-1;
  openModal('<div class="product-modal"><div class="art zoom-art" id="zoomArt" tabindex="0" role="img" aria-label="'+esc(prodName(p))+' — '+esc(t('zoomHint'))+'">'
    + '<div class="zoom-inner" id="zoomInner">'+productArt(p,0)+'</div><span class="zoom-hint">'+t('zoomHint')+'</span></div>'
    + '<div class="info"><p class="eyebrow">'+esc(catName(p.cat))+'</p><h2 id="modalTitle">'+esc(prodName(p))+'</h2>'
    + '<p class="muted">'+esc(prodDesc(p))+'</p><div class="price-row">'+priceHTML(p)+'</div>'
    + '<p class="small muted" style="margin-top:14px">'+t('gallery')+'</p><div class="thumb-row">'
    + [0,1,2].map(function(v){ return '<button class="thumb'+(v===0?' active':'')+'" data-action="thumb" data-id="'+p.id+'" data-v="'+v+'" aria-label="View '+(v+1)+'">'+productArt(p,v)+'</button>'; }).join('')
    + '</div><div style="display:flex;gap:12px;align-items:center;margin-top:20px;flex-wrap:wrap">'
    + '<span class="qty"><button data-action="modalQtyMinus" aria-label="-">−</button><output id="modalQtyOut">1</output><button data-action="modalQtyPlus" aria-label="+">＋</button></span>'
    + '<button class="btn btn-ghost" data-action="wish" data-id="'+p.id+'" aria-pressed="'+wished+'">'+(wished?'♥':'♡')+' '+t('tabWishlist')+'</button></div>'
    + '<button class="btn btn-gold btn-block" data-action="addModal" data-id="'+p.id+'" style="margin-top:16px">'+t('addCart')+'</button>'
    + '<p class="small muted" style="margin-top:12px">'+t('cartNote')+'</p></div></div>');
  var art = $('#zoomArt'), inner = $('#zoomInner'), zoomed=false;
  function setZoom(on, x, y){
    zoomed = on;
    inner.style.transform = on ? 'scale(1.9)' : 'scale(1)';
    inner.style.transformOrigin = (x||50)+'% '+(y||50)+'%';
  }
  art.addEventListener('pointermove', function(e){
    if(e.pointerType==='touch') return;
    var r = art.getBoundingClientRect();
    setZoom(true, (e.clientX-r.left)/r.width*100, (e.clientY-r.top)/r.height*100);
  });
  art.addEventListener('pointerleave', function(){ setZoom(false); });
  art.addEventListener('click', function(e){
    var r = art.getBoundingClientRect();
    setZoom(!zoomed, (e.clientX-r.left)/r.width*100, (e.clientY-r.top)/r.height*100);
  });
  art.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); setZoom(!zoomed); } });
}

/* ---------- AI CONCIERGE (local rule-based, labelled) ---------- */
function conciergeReply(text){
  var ar = state.lang==='ar';
  var s = text.toLowerCase();
  function has(words){ return words.some(function(w){ return s.indexOf(w)>-1; }); }
  if(has(['shein','uae','شي إن','الإمارات']))
    return 'Hello, girls. Yes — we order your favourites from Shein UAE for you. They arrive within 10–15 days. Each item costs selected price × 16 + 75 EGP. Egypt delivery starts from 95 EGP, depending on location. A 50% deposit on the items total confirms your order.';
  if(has(['سعر','price','كام','تكلفة','cost']))
    return ar?'لا أستطيع تأكيد سعر نهائي هنا — الأسعار المعروضة أمثلة أو «السعر عند الطلب»، والتقدير الكامل يصلك بعد مراجعة الطلب وقبل أي شراء. هل تريد أن أفتح لك صفحة الطلب برابط؟'
             :'Each item costs selected price × 16 + 75 EGP. We use the sale price if shown; otherwise, we use the current listed price. Crossed-out and coupon prices are not included. Egypt delivery starts from 95 EGP, depending on location. Tell me the selected price and I will calculate the item price.';
  if(has(['شحن','توصيل','delivery','shipping','يوصل','متى','when']))
    return ar?'مواعيد الشحن والتسليم تُحدَّد بعد مراجعة الطلب والتوفر، ولا أخترع موعدًا. بعد إرسال الطلب تتابع كل مرحلة من «حسابي».'
             :'Orders from Shein UAE arrive within 10–15 days. Delivery inside Egypt starts from 95 EGP, depending on your location; the final fee is confirmed for your exact address. The 50% deposit applies to the items total, and the rest plus delivery is paid on delivery.';
  if(has(['تتبع','track','طلب','order','حالة','status']))
    return ar?'تجد حالة طلبك وخط التتبّع في «حسابي ← طلباتي». عندك '+state.orders.length+' طلب محلي حاليًا. هل أفتح حسابك؟'
             :'You can follow your order in “Account → My orders”. You currently have '+state.orders.length+' local orders. Would you like me to open your account?';
  if(has(['رابط','link','منتج من','اطلب']))
    return ar?'من صفحة «اطلب برابط» الصق رابط المنتج مع المقاس واللون، وسيُضاف لسلة الطلب بسعر عند الطلب حتى تتم مراجعته.'
             :'Choose your favourites on Shein UAE, then paste each product link under “Request by link” with its size, colour and selected price. We calculate each item at selected price × 16 + 75 EGP.';
  if(has(['بشري','إنسان','human','موظف','دعم','support','مشكلة','problem']))
    return '__ESCALATE__';
  if(has(['مرحبا','سلام','hello','hi','اهلا','أهلا']))
    return ar?'أهلًا بك في سلة الأتيليه ✦ أنا كونسيرج تجريبي بقواعد محلية. اسألني عن الطلب برابط، التتبّع، أو التقدير — ولو احتجت بشرًا اكتب «دعم».'
             :'Hello, girls. Welcome to By.Seam. We bring your Shein UAE favourites home within 10–15 days. Ask me about prices, delivery, link requests or tracking — or type “support” for human help.';
  return ar?'أفهم سؤالك جزئيًا. أقدر أساعدك في: الطلب برابط، تتبّع طلب، شرح التقدير. ولو تريد بشرًا اكتب «دعم» وسأنشئ تذكرة فورًا.'
           :'I can help with prices, Egypt delivery, link requests and order tracking. Type “support” and I will open a ticket for human help.';
}
function openConcierge(){
  var ar = state.lang==='ar';
  if(!state.concierge.length)
    state.concierge.push({ from:'bot', text: conciergeReply('hello') });
  openModal('<div class="concierge"><h2 id="modalTitle">'+(ar?'كونسيرج الأتيليه':'By.Seam concierge')+' <span class="tag tag-demo">'+(ar?'قواعد محلية':'Local rules')+'</span></h2>'
    + '<p class="small muted">'+(ar?'لا يخترع أسعارًا أو توفرًا أو مواعيد. المحادثة محلية على جهازك.':'Answers use the By.Seam policy only. This chat stays on your device.')+'</p>'
    + '<div class="chat-log" id="chatLog" aria-live="polite">'
    + state.concierge.map(function(m){ return '<div class="chat-msg '+m.from+'">'+esc(m.text)+'</div>'; }).join('')+'</div>'
    + '<div class="chip-row" style="margin:12px 0">'
    + (ar?['كيف أطلب برابط؟','كيف أتتبع طلبي؟','كم السعر؟','أريد دعمًا بشريًا']:['How do I order from Shein UAE?','How do I track my order?','What is the price?','I need human support'])
        .map(function(q){ return '<button class="chip" data-action="conciergeQuick" data-q="'+esc(q)+'">'+esc(q)+'</button>'; }).join('')
    + '</div><form id="conciergeForm" style="display:flex;gap:8px"><input class="input" id="conciergeInput" placeholder="Type your question…" aria-label="Message" autocomplete="off">'
    + '<button class="btn btn-primary" type="submit">'+(ar?'إرسال':'Send')+'</button></form></div>');
  var log = $('#chatLog'); log.scrollTop = log.scrollHeight;
  var cf = $('#conciergeForm');
  if(cf) cf.addEventListener('submit', function(e){
    e.preventDefault();
    var v = $('#conciergeInput').value.trim();
    if(v) conciergeSend(v);
  });
  $('#conciergeInput').focus();
}
function conciergeSend(text){
  var ar = state.lang==='ar';
  state.concierge.push({ from:'user', text:text });
  var reply = conciergeReply(text);
  if(reply==='__ESCALATE__'){
    var code = uid('TK-');
    state.tickets.unshift({ code:code, t:Date.now(), status:'open',
      subject: ar?'تصعيد من الكونسيرج':'Concierge escalation', message:text, reply:'' });
    reply = ar?'تم إنشاء تذكرة دعم بشرية برقم '+code+' — تجدها في «كيف يعمل ← تذاكر الدعم» ويرد عليها فريق الإدارة من لوحة التحكّم (تجريبي محلي).'
              :'Your support ticket '+code+' has been created. You can find it under “How it works → Support tickets”.';
    notify('أُنشئت تذكرة دعم '+code, 'Support ticket '+code+' created');
  }
  state.concierge.push({ from:'bot', text:reply });
  save(); openConcierge();
}



/* ---------- COMPANY POLICY (Arabic, RTL — the only Arabic section) ---------- */
function policyHTML(){
  return '<div class="policy-card" dir="rtl" lang="ar">'
  + '<p class="policy-eyebrow">By.Seam</p><h2>سياسة الشركة</h2>'
  + '<div class="policy-block"><h3>من أين نطلب؟</h3>'
  + '<p>نطلب لكِ قطعك المفضلة من Shein UAE، وتصل عادةً خلال 10 إلى 15 يومًا. اختاري ما يعجبك وأرسلي لنا الروابط، ونحن نتولى الطلب.</p></div>'
  + '<div class="policy-block"><h3>حساب السعر</h3>'
  + '<p>نعتمد سعر التخفيض إذا كان ظاهرًا، وإذا لم يكن هناك سعر تخفيض ظاهر نعتمد السعر الحالي المعروض. '
  + 'ونتّجاهل السعر الأصلي المشطوب وأسعار الكوبونات. ويُحوَّل سعر القطعة إلى الجنيه المصري مع إضافة 75 جنيهًا لكل قطعة.</p>'
  + '<p class="policy-formula">سعر القطعة المختار × 16 + 75 جنيهًا لكل قطعة</p>'
  + '<p>وإجمالي القطع هو مجموع أسعار القطع بعد تطبيق المعادلة على كل قطعة حسب الكمية، وتُضاف إليه تكلفة التوصيل داخل مصر.</p></div>'
  + '<div class="policy-block"><h3>الشحن والتوصيل</h3><p>تصل طلبات Shein UAE عادةً خلال 10 إلى 15 يومًا (شحن جوي). أما التوصيل داخل مصر فيبدأ من 95 جنيهًا، ويختلف حسب موقع التسليم، وتُؤكَّد التكلفة النهائية حسب العنوان بالضبط قبل الإرسال.</p></div>'
  + '<div class="policy-block"><h3>تأكيد الطلب والدفع</h3>'
  + '<p>لتأكيد الطلب يلزم دفع 50% من إجمالي القطع مقدمًا. وعند الاستلام يُدفع المتبقي من إجمالي القطع مضافًا إليه تكلفة التوصيل داخل مصر، والتي تبدأ من 95 جنيهًا حسب موقع التسليم.</p>'
  + '<div class="deposit-split" aria-hidden="true"><span style="width:50%"></span><span style="width:50%"></span></div>'
  + '<div class="summary-row"><span>مقدم لتأكيد الطلب (من إجمالي القطع)</span><strong>50%</strong></div>'
  + '<div class="summary-row"><span>المتبقي عند الاستلام</span><strong>50% من القطع + التوصيل</strong></div></div>'
  + '</div>';
}
function viewPolicy(){
  return '<section class="policy-sec"><div class="wrap policy-wrap">'
  + '<p class="eyebrow reveal">By.Seam · Company policy</p>'
  + policyHTML()
  + '<div class="hero-cta reveal" style="margin-top:26px"><button class="btn btn-primary" data-nav="request">Request by link <span class="arr" aria-hidden="true">→</span></button>'
  + '<button class="btn-link" data-nav="home">Back to home <span class="arr" aria-hidden="true">→</span></button>'
  + '<button class="btn-link" data-action="openWelcome">Welcome message <span class="arr" aria-hidden="true">→</span></button></div>'
  + '</div></section>';
}
function calculatorHTML(){
  return '<div class="panel reveal calc-panel" style="margin-top:20px"><h3>Price calculator</h3>'
  + '<p class="muted small">Use the sale price if shown; otherwise, use the current listed price. Crossed-out and coupon prices are not included.</p>'
  + '<div class="form-grid">'
  + '<div class="field"><label for="calcPrice">Selected price / item</label><input class="input" id="calcPrice" type="number" min="0" step="any" placeholder="e.g. 120"></div>'
  + '<div class="field"><label for="calcQty">Quantity</label><input class="input" id="calcQty" type="number" min="1" max="99" value="1"></div></div>'
  + '<div id="calcOut" aria-live="polite"><p class="small muted">Enter a selected price to see your total.</p></div></div>';
}
function bindCalculator(){
  var pr=$('#calcPrice'), qt=$('#calcQty'), out=$('#calcOut');
  if(!pr||!qt||!out) return;
  function upd(){
    var sel=Number(pr.value), qty=Math.max(1,Math.min(99,parseInt(qt.value,10)||1));
    if(pr.value===''||!(sel>=0)){ out.innerHTML='<p class="small muted">Enter a selected price to see your total.</p>'; return; }
    var per=egpPrice(sel), total=per*qty, dep=Math.round(total/2), grand=total+DELIVERY_FROM, due=(total-dep)+DELIVERY_FROM;
    out.innerHTML='<div class="summary-row"><span>'+formulaText(sel)+' / item</span><strong>'+money(per)+' EGP</strong></div>'
      + '<div class="summary-row"><span>Items subtotal × '+qty+'</span><strong>'+money(total)+' EGP</strong></div>'
      + '<div class="summary-row"><span>Egypt delivery</span><strong>From '+money(DELIVERY_FROM)+' EGP</strong></div>'
      + '<div class="summary-row total"><span>Estimated grand total</span><span>From '+money(grand)+' EGP</span></div>'
      + '<div class="summary-row"><span>50% deposit on items</span><strong>'+money(dep)+' EGP</strong></div>'
      + '<div class="summary-row"><span>Due on delivery</span><strong>From '+money(due)+' EGP</strong></div>'
      + '<p class="small muted">Delivery starts from 95 EGP, depending on location. Arrival takes 10–15 days.</p>';
  }
  pr.addEventListener('input',upd); qt.addEventListener('input',upd);
}

/* ---------- TRACK BY CODE + LINKS HUB (reference features, own form) ---------- */
var trackResult = null;
function viewTrack(){
  var ar = state.lang==='ar'; var arr = '→';
  var o = trackResult;
  return '<section class="track-sec"><div class="wrap track-grid"><div class="track-photo reveal-img">'+photoImg('cta-bag','Shopping bag','',false,'(max-width: 900px) 100vw, 50vw')+'</div>'
  + '<div><p class="eyebrow reveal">'+(ar?'تتبّع الطلب':'Order tracking')+'</p><h2 class="quiet-h2 reveal">'+(ar?'كودك بس.':'Just your code.')+'</h2>'
  + '<form class="panel reveal" id="trackForm" novalidate><label for="trackCode"><strong>'+(ar?'كود التتبّع':'Tracking code')+'</strong></label>'
  + '<input class="input" id="trackCode" dir="ltr" placeholder="BS-XXXXXX" autocomplete="off" style="margin-top:8px"><div id="trackAlert"></div>'
  + '<button class="btn btn-primary btn-block" type="submit" style="margin-top:14px">'+(ar?'اعرض الحالة':'Show status')+' <span class="arr" aria-hidden="true">'+arr+'</span></button>'
  + '<p class="small muted">'+(ar?'أدخل الكود من تأكيد طلبك. طلباتك محفوظة على جهازك.':'Enter the code from your order confirmation. Your orders stay on this device.')+'</p></form>'
  + (o ? '<article class="order-card reveal in" style="margin-top:18px"><div class="order-head"><strong dir="ltr">'+esc(o.code)+'</strong>'+statusChip(o.status)+'</div>'
      + timelineHTML(o)
      + '<p class="small muted">'+o.items.map(function(i){return esc(i.name)+' × '+i.qty;}).join(' · ')+'</p>'
      + '<p class="small">Arrival: 10–15 days</p>'+(o.estimate!=null?'<p class="small">'+orderMoneyHTML(o)+'</p>':'')
      + '</article>' : '')
  + '</div></div></section>';
}
function viewLinks(){
  var ar = state.lang==='ar'; var arr = '→';
  var tiles = [
    ['shop','✦',ar?'اكتشف الجاهز':'Browse ready pieces',ar?'مختارات بسعر تجريبي ظاهر':'Picks with a shown price','teal'],
    ['request','↗',ar?'الصق رابط سلة':'Paste a cart link',ar?'روابط كتير، قائمة واحدة':'Many links, one list','coral'],
    ['track','◎',ar?'تابع طلبك':'Track your order',ar?'بالكود فقط':'By code only','amber'],
    ['how','؟',ar?'أسئلة ودعم':'Questions & support',ar?'إجابات وتذاكر وكونسيرج':'Answers, tickets, concierge','berry']];
  var socials = ['Instagram','Facebook','TikTok','Email'];
  return '<section class="links-sec"><div class="wrap links-grid"><div class="links-photo reveal-img">'+photoImg('hero-main','Editorial fashion look','',true,'(max-width: 900px) 100vw, 50vw')
  + '<span class="links-word" aria-hidden="true">By.Seam</span></div><div><p class="eyebrow reveal">'+(ar?'كل الطرق':'By.Seam')+'</p>'
  + '<h2 class="quiet-h2 reveal">'+(ar?'ابدأ من هنا.':'Links.')+'</h2><div class="links-tiles">'
  + tiles.map(function(x){return '<button class="quick-tile qt-'+x[4]+' reveal" data-nav="'+x[0]+'"><span class="qt-ic" aria-hidden="true">'+x[1]+'</span><strong>'+x[2]+'</strong><small>'+x[3]+'</small><span class="arr" aria-hidden="true">'+arr+'</span></button>';}).join('')
  + '</div><p class="eyebrow reveal" style="margin-top:26px">'+'Contact By.Seam'+'</p><div class="social-row reveal">'
  + '<a class="social-chip social-wa" href="https://wa.me/201117200732?text=Hello%2C%20girls.%20I%20would%20like%20to%20order%20from%20Shein%20UAE." target="_blank" rel="noopener">WhatsApp <small>+20 111 720 0732</small></a>'
  + socials.map(function(s){return '<button class="social-chip" disabled aria-disabled="true" title="'+(ar?'يضيفها المالك قبل الإطلاق':'Owner adds before launch')+'">'+s+' <small>'+(ar?'قريبًا':'soon')+'</small></button>';}).join('')
  + '</div><p class="small muted reveal">'+(ar?'روابط التواصل الحقيقية يضيفها المالك قبل الإطلاق — لا نعرض حسابات غير مؤكدة.':'Message By.Seam on WhatsApp for orders and support. Other social accounts will be added by the owner.')+'</p>'
  + '</div></div></section>';
}

/* ---------- ROUTER ---------- */
var route = 'home', successCode = '';
function render(){
  if(route==='checkout' && checkoutStep===1) captureCheckoutDraft();
  applyChrome();
  var views = { home:viewHome, shop:viewShop, request:viewRequest, how:viewHow,
    account:viewAccount, admin:viewAdmin, checkout:viewCheckout, track:viewTrack, links:viewLinks, policy:viewPolicy,
    success:function(){ return viewSuccess(successCode); } };
  var view = $('#view');
  view.classList.remove('route-in'); void view.offsetWidth;
  view.innerHTML = (views[route]||viewHome)();
  view.classList.add('route-in');
  $$('.main-nav button, .bottom-nav button[data-nav]').forEach(function(b){
    b.classList.toggle('active', b.getAttribute('data-nav')===route);
  });
  bindView(); revealInit(); initParallax(); badges(); syncWhatsappLinks();
}
/* keep what the customer typed when the checkout re-renders (delivery area, quantity, remove) */
function captureCheckoutDraft(){
  if(!$('#checkoutForm')) return;
  var v=function(id){ var el=$('#'+id); return el ? el.value : ''; };
  checkoutDraft = { name:v('coName'), phone:v('coPhone'), email:v('coEmail'),
    city:v('coCity'), address:v('coAddress'), notes:v('coNotes') };
}
function go(r){ route=r; try{history.replaceState(null,'','#'+r);}catch(e){} closeCart(); closeModal(); closeFullNav(); window.scrollTo({top:0,behavior:'smooth'}); render(); }
function revealInit(){
  /* clip-path'd images never intersect, so reveal them by rect on scroll */
  var imgs = $$('.reveal-img:not(.in)');
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    imgs.forEach(function(el){ el.classList.add('in'); });
  } else if(imgs.length){
    var checkImgs = function(){
      imgs.forEach(function(el){
        var r = el.getBoundingClientRect();
        if(r.top < window.innerHeight * .94 && r.bottom > 0) el.classList.add('in');
      });
    };
    window.addEventListener('scroll', checkImgs, {passive:true});
    requestAnimationFrame(checkImgs);
  }
  var els = $$('.reveal:not(.in)');
  if(!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    els.forEach(function(el){ el.classList.add('in'); }); return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold:.08 });
  els.forEach(function(el){ io.observe(el); });
}

/* ---------- VALIDATION ---------- */
function setInvalid(id, bad){
  var f = document.querySelector('[data-field="'+id+'"]');
  if(f) f.classList.toggle('invalid', !!bad);
  return !bad;
}
function validUrl(v){ try{ var u=new URL(v); return u.protocol==='http:'||u.protocol==='https:'; }catch(e){ return false; } }
function validEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
function validPhone(v){ return /^[+\d][\d\s-]{7,}$/.test(v); }
function alertBox(id, msg, ok){
  var el = document.getElementById(id);
  if(el) el.innerHTML = '<div class="alert '+(ok?'alert-ok':'alert-err')+'" role="alert">'+esc(msg)+'</div>';
}


var importItems = [];
function renderImportPreview(){
  var ar = state.lang==='ar'; var box = $('#importPreview'); if(!box) return;
  if(!importItems.length){ box.innerHTML=''; return; }
  var total = importItems.reduce(function(a,i){return a+(i.price===''?0:egpPrice(Number(i.price))*i.qty);},0);
  box.innerHTML = '<div class="import-list">'+importItems.map(function(i,idx){
    return '<div class="import-row"><div class="import-meta"><strong>'+esc(i.name)+'</strong><span class="small muted" dir="ltr">'+esc(i.url)+'</span></div>'
      + '<label class="small">'+(ar?'الكمية':'Qty')+'<input class="input imp-qty" data-idx="'+idx+'" type="number" min="1" max="99" value="'+i.qty+'"></label>'
      + '<label class="small">'+(ar?'سعر تقديري / قطعة (ج)':'Selected price / piece')+'<input class="input imp-price" data-idx="'+idx+'" type="number" min="0" placeholder="'+(ar?'عند الطلب':'On request')+'" value="'+esc(i.price)+'"></label>'
      + '<strong>'+(i.price===''?t('priceOnRequest'):money(egpPrice(Number(i.price))*i.qty)+' EGP')+'</strong>'
      + (i.price===''?'' : '<span class="small muted">'+formulaText(Number(i.price))+' / item</span>')
      + '<button type="button" class="link-btn" data-action="importRemove" data-id="'+idx+'">'+t('remove')+'</button></div>';
  }).join('')+'</div>'
  + '<div class="summary-row"><span>Items subtotal</span><strong>'+money(total)+' EGP</strong></div><div class="summary-row"><span>Egypt delivery</span><strong>From 95 EGP</strong></div><div class="summary-row total"><span>Estimated grand total</span><span>From '+money(total+95)+' EGP</span></div>'
  + '<p class="small muted">'+(ar?'الأسعار التي تكتبها تقديرية للتجربة؛ السعر المؤكد بعد مراجعة بشرية. الكمية قابلة للتعديل لأن روابط المشاركة قد لا تحملها.':'Enter the sale price if shown; otherwise, enter the current listed price. Crossed-out and coupon prices are not included. Each item costs selected price × 16 + 75 EGP. Egypt delivery starts from 95 EGP, depending on location.')+'</p>'
  + '<button type="button" class="btn btn-gold btn-block" data-action="importAddAll">'+(ar?'أضف الكل للسلة':'Add all to cart')+' <span class="arr" aria-hidden="true">'+(ar?'←':'→')+'</span></button>';
  $$('.imp-qty').forEach(function(inp){ inp.addEventListener('change', function(){ var i=importItems[Number(inp.getAttribute('data-idx'))]; i.qty=Math.max(1,Math.min(99,parseInt(inp.value,10)||1)); renderImportPreview(); }); });
  $$('.imp-price').forEach(function(inp){ inp.addEventListener('change', function(){ var i=importItems[Number(inp.getAttribute('data-idx'))]; i.price=inp.value; renderImportPreview(); }); });
}

/* ---------- VIEW BINDINGS ---------- */
function bindView(){
  bindCalculator();
  var search = $('#shopSearch');
  if(search) search.addEventListener('input', function(){
    shopState.q = search.value;
    var pos = search.selectionStart;
    render();
    var s2 = $('#shopSearch'); s2.focus(); try{ s2.setSelectionRange(pos,pos); }catch(e){}
  });
  var sort = $('#shopSort');
  if(sort) sort.addEventListener('change', function(){ shopState.sort = sort.value; render(); });
  var adminSearch = $('#adminSearch');
  if(adminSearch) adminSearch.addEventListener('input', function(){
    adminQ = adminSearch.value; var pos = adminSearch.selectionStart; render();
    var s2 = $('#adminSearch'); s2.focus(); try{ s2.setSelectionRange(pos,pos); }catch(e){}
  });
  var asf = $('#adminStatusFilter');
  if(asf) asf.addEventListener('change', function(){ adminStatus = asf.value; render(); });
  $$('[data-action-change="orderStatus"]').forEach(function(sel){
    sel.addEventListener('change', function(){
      var code = sel.getAttribute('data-id');
      var o = state.orders.filter(function(x){return x.code===code;})[0];
      if(o){
        o.status = sel.value; save();
        if(state.automation.autoNotif && state.settings.notifs)
          notify(t('notifStatus')+' «'+t('st-'+o.status)+'» ('+code+')', 'Order '+code+' status: '+t('st-'+o.status));
        toast(t('statusUpdated')); render();
      }
    });
  });
  var vsFile = $('#vsFile');
  if(vsFile) vsFile.addEventListener('change', function(){
    var file = vsFile.files && vsFile.files[0];
    if(!file) return;
    var reader = new FileReader();
    reader.onload = function(){
      $('#vsPreview').innerHTML = '<img src="'+reader.result+'" alt="Uploaded preview (local only)" style="max-width:220px;border-radius:16px;border:1px solid var(--line)">'
        + '<p class="small muted">'+(state.lang==='ar'?'معاينة محلية فقط — لم تُرفع الصورة لأي خادم، ولا يوجد تعرّف تلقائي عليها.':'Local preview only — the image was not uploaded anywhere, and there is no automatic recognition.')+'</p>';
    };
    reader.readAsDataURL(file);
  });


  var imp = $('#importForm');
  if(imp) imp.addEventListener('submit', function(e){
    e.preventDefault();
    var raw = $('#importLinks').value;
    var urls = (raw.match(/https?:\/\/[^\s,]+/g)||[]).filter(function(u,i,a){return a.indexOf(u)===i;}).slice(0,30);
    if(!urls.length){ alertBox('importAlert', state.lang==='ar'?'الصق رابطًا صحيحًا واحدًا على الأقل.':'Paste at least one valid link.'); return; }
    importItems = urls.map(function(u){
      var host=''; try{ host=new URL(u).hostname.replace(/^www\./,''); }catch(err){}
      return { url:u, name:(state.lang==='ar'?'قطعة من ':'Piece from ')+host, qty:1, price:'' };
    });
    alertBox('importAlert', (state.lang==='ar'?'تم العثور على ':'Found ')+urls.length+(state.lang==='ar'?' رابط — راجِع الكمية والسعر التقديري لكل قطعة.':(urls.length===1?' link. Review its quantity and selected price.':' links. Review the quantity and selected price for each piece.')), true);
    renderImportPreview();
  });
  var trk = $('#trackForm');
  if(trk) trk.addEventListener('submit', function(e){
    e.preventDefault();
    var code = $('#trackCode').value.trim().toUpperCase();
    trackResult = state.orders.filter(function(o){return o.code.toUpperCase()===code;})[0] || null;
    if(!trackResult){ alertBox('trackAlert', state.lang==='ar'?'الكود غير موجود في بيانات هذا الجهاز التجريبية.':'Code not found in the orders saved on this device.'); return; }
    render();
  });

  var rq = $('#requestForm');
  if(rq) rq.addEventListener('submit', function(e){
    e.preventDefault();
    var url=$('#rqUrl').value.trim(), name=$('#rqName').value.trim(),
        qty=parseInt($('#rqQty').value,10), budget=$('#rqBudget').value, notes=$('#rqNotes').value.trim();
    var ok = setInvalid('rqUrl', !validUrl(url)) & setInvalid('rqName', !name)
           & setInvalid('rqQty', !(qty>=1&&qty<=99));
    if(!ok){ alertBox('rqAlert', state.lang==='ar'?'راجِع الحقول المميزة بالأحمر.':'Please fix the highlighted fields.'); return; }
    addToCart({ custom:true, name:name, url:url, qty:qty, price:(budget!==''&&Number(budget)>=0?Number(budget):null), notes:notes });
    alertBox('rqAlert', t('reqDone'), true);
    rq.reset(); $('#rqQty').value=1;
    setTimeout(openCart, 650);
  });

  var ct = $('#contactForm');
  if(ct) ct.addEventListener('submit', function(e){
    e.preventDefault();
    var ok = setInvalid('ctName', !$('#ctName').value.trim())
           & setInvalid('ctEmail', !validEmail($('#ctEmail').value.trim()))
           & setInvalid('ctSubject', !$('#ctSubject').value.trim())
           & setInvalid('ctMessage', !$('#ctMessage').value.trim());
    if(!ok){ alertBox('ctAlert', state.lang==='ar'?'راجِع الحقول المميزة بالأحمر.':'Please fix the highlighted fields.'); return; }
    var code = uid('TK-');
    state.tickets.unshift({ code:code, t:Date.now(), status:'open',
      subject:$('#ctSubject').value.trim(), message:$('#ctMessage').value.trim(), reply:'' });
    state.messages.push({ t:Date.now(), name:$('#ctName').value.trim() });
    save(); ct.reset();
    alertBox('ctAlert', t('msgSaved')+' · '+code, true);
    toast(t('msgSaved'));
    setTimeout(render, 900);
  });

  var pf = $('#profileForm');
  if(pf) pf.addEventListener('submit', function(e){
    e.preventDefault();
    var phone=$('#pfPhone').value.trim(), email=$('#pfEmail').value.trim();
    var ok = setInvalid('pfName', !$('#pfName').value.trim())
           & setInvalid('pfPhone', !!phone && !validPhone(phone))
           & setInvalid('pfEmail', !!email && !validEmail(email));
    if(!ok) return;
    state.profile = { name:$('#pfName').value.trim(), phone:phone, email:email,
      city:$('#pfCity').value.trim(), address:$('#pfAddress').value.trim() };
    save(); alertBox('pfAlert', t('profileSaved'), true); toast(t('profileSaved'));
  });

  var co = $('#checkoutForm');
  if(co) co.addEventListener('submit', function(e){
    e.preventDefault();
    var ok = setInvalid('coName', !$('#coName').value.trim())
           & setInvalid('coPhone', !validPhone($('#coPhone').value.trim()))
           & setInvalid('coEmail', !validEmail($('#coEmail').value.trim()))
           & setInvalid('coCity', !$('#coCity').value.trim())
           & setInvalid('coAddress', !$('#coAddress').value.trim());
    if(!ok){ alertBox('coAlert', state.lang==='ar'?'راجِع الحقول المميزة بالأحمر.':'Please fix the highlighted fields.'); return; }
    state.deliveryLocation=$('#coCity').value.trim(); save();
    checkoutDraft = { name:$('#coName').value.trim(), phone:$('#coPhone').value.trim(),
      email:$('#coEmail').value.trim(), city:$('#coCity').value.trim(),
      address:$('#coAddress').value.trim(), notes:$('#coNotes').value.trim() };
    checkoutStep = 2; render(); window.scrollTo({top:0,behavior:'smooth'});
  });

  var pr = $('#productForm');
  if(pr) pr.addEventListener('submit', function(e){
    e.preventDefault();
    var ok = setInvalid('prEn', !$('#prEn').value.trim());
    if(!ok) return;
    var priceVal = $('#prPrice').value;
    var cat = D.categories.filter(function(c){return c.id===$('#prCat').value;})[0];
    var data = { ar:$('#prEn').value.trim(), en:$('#prEn').value.trim(), cat:$('#prCat').value,
      price: priceVal==='' ? null : Number(priceVal),
      descAr:'', descEn:'Product added by the admin.',
      hue: cat.hue, icon: cat.icon };
    if(editingProduct){
      var p = findProduct(editingProduct); Object.assign(p, data); editingProduct=null;
    } else {
      data.id = uid('p'); state.products.unshift(data);
    }
    save(); toast(t('productSaved')); render();
  });

  var cf = $('#conciergeForm');
  if(cf) cf.addEventListener('submit', function(e){
    e.preventDefault();
    var v = $('#conciergeInput').value.trim();
    if(v) conciergeSend(v);
  });
}

/* ---------- GLOBAL ACTIONS ---------- */
function submitOrder(){
  var btn = $('#submitOrderBtn');
  if(btn){ btn.disabled = true; btn.textContent = t('sending'); }
  setTimeout(function(){
    var code = 'BS-' + Math.random().toString(36).slice(2,8).toUpperCase();
    var order = { code:code, t:Date.now(),
      status: state.automation.autoReview ? 'review' : 'new', estimate:(cartTotals().por?null:cartTotals().items), itemsTotal:(cartTotals().por?null:cartTotals().items), deliveryFrom:DELIVERY_FROM, estimatedGrandTotal:(cartTotals().por?null:cartTotals().grand), depositDue:(cartTotals().por?null:cartTotals().deposit), dueOnDelivery:(cartTotals().por?null:cartTotals().due), deliveryLocation:checkoutDraft.city||state.deliveryLocation||'', demo:false,
      customer:{ name:checkoutDraft.name, phone:checkoutDraft.phone, email:checkoutDraft.email,
                 city:checkoutDraft.city, address:checkoutDraft.address },
      items: state.cart.map(function(i){ return { name:i.name, qty:i.qty, price:i.price, url:i.url||'' }; }),
      notes: checkoutDraft.notes||'', depositPct: 50 };
    state.orders.unshift(order);
    state.profile = { name:checkoutDraft.name, phone:checkoutDraft.phone, email:checkoutDraft.email,
                      city:checkoutDraft.city, address:checkoutDraft.address };
    state.loyalty.points += 25;
    state.loyalty.history.unshift({ t:Date.now(), label:'Order '+code, pts:25 });
    state.cart = []; checkoutStep = 1; checkoutDraft = {};
    notify(t('notifOrder')+' '+code, 'Your order '+code+' was created');
    save(); successCode = code; route='success';
    try{ history.replaceState(null,'','#success'); }catch(e){}
    render(); window.scrollTo({top:0});
    playTone(660);
  }, 700);
}
document.addEventListener('change', function(e){
  if(e.target && e.target.id==='deliveryLocation'){
    state.deliveryLocation=e.target.value; save();
    toast(e.target.value ? 'Delivery location saved. Final fee confirmed for your exact address.' : 'Select your delivery area.');
    if(route==='checkout') render(); else renderCart();
  }
});
document.addEventListener('click', function(e){
  var navBtn = e.target.closest('[data-nav]');
  if(navBtn){ go(navBtn.getAttribute('data-nav')); return; }
  var el = e.target.closest('[data-action]');
  if(!el) return;
  var action = el.getAttribute('data-action'), id = el.getAttribute('data-id');
  playTone(520);
  if(action==='cat'){ shopState.cat=id; go('shop'); }
  else if(action==='shopCat'){ shopState.cat=id; render(); }
  else if(action==='clearFilters'){ shopState={q:'',cat:'all',sort:'featured',ready:false}; render(); }
  else if(action==='view'){ openProduct(id); }
  else if(action==='thumb'){
    var p=findProduct(id);
    $('#zoomInner').innerHTML = productArt(p, Number(el.getAttribute('data-v')));
    $$('.thumb').forEach(function(th){ th.classList.toggle('active', th===el); });
  }
  else if(action==='add'){
    var p2=findProduct(id);
    if(p2) addToCart({ productId:p2.id, name:prodName(p2), qty:1, price:p2.price });
  }
  else if(action==='addModal'){
    var p3=findProduct(id);
    if(p3){ addToCart({ productId:p3.id, name:prodName(p3), qty:modalQty, price:p3.price }); closeModal(); openCart(); }
  }
  else if(action==='modalQtyPlus'){ modalQty=Math.min(99,modalQty+1); $('#modalQtyOut').textContent=modalQty; }
  else if(action==='modalQtyMinus'){ modalQty=Math.max(1,modalQty-1); $('#modalQtyOut').textContent=modalQty; }
  else if(action==='wish'){
    var i = state.wishlist.indexOf(id);
    if(i>-1){ state.wishlist.splice(i,1); toast(t('wishRemove')); }
    else { state.wishlist.push(id); toast(t('wishAdd')); }
    save(); badges();
    if(!$('#modalWrap').hidden) openProduct(id); else render();
  }
  else if(action==='qtyPlus'){ state.cart[Number(id)].qty=Math.min(99,state.cart[Number(id)].qty+1); save(); renderCart(); if(route==='checkout') render(); }
  else if(action==='qtyMinus'){ var it=state.cart[Number(id)]; it.qty--; if(it.qty<1) state.cart.splice(Number(id),1); save(); renderCart(); if(route==='checkout') render(); }
  else if(action==='removeLine'){ state.cart.splice(Number(id),1); save(); renderCart(); if(route==='checkout') render(); }
  else if(action==='closeCart'){ closeCart(); }
  else if(action==='cartShop'){ closeCart(); go('shop'); }
  else if(action==='goCheckout'){ checkoutStep=1; go('checkout'); }
  else if(action==='coBack'){ checkoutStep=1; render(); }
  else if(action==='submitOrder'){ submitOrder(); }
  else if(action==='faq'){
    var body=$('#faq-'+id), open=body.hidden;
    body.hidden=!open; el.setAttribute('aria-expanded', open);
    el.lastElementChild.textContent = open?'−':'＋';
  }
  else if(action==='accTab'){ accountTab=id; render(); }
  else if(action==='adminTab'){ adminTab=id; editingProduct=null; render(); }
  else if(action==='toggleOrder'){ openOrderCode = openOrderCode===id?null:id; render(); }
  else if(action==='markAllRead'){ state.notifications.forEach(function(n){n.read=true;}); save(); render(); }
  else if(action==='setting'){
    state.settings[id] = !state.settings[id];
    if(id==='personalize' && state.settings[id]) state.settings.consent = true;
    if(id==='consent' && !state.settings[id]) state.settings.personalize = false;
    save(); render();
  }
  else if(action==='automation'){ state.automation[id]=!state.automation[id]; save(); render(); }
  else if(action==='toggleLang'){ toggleLang(); }
  else if(action==='toggleTheme'){ toggleTheme(); }
  else if(action==='saveEstimate'){
    var input=$('#est-'+CSS.escape(id)), val=input.value;
    var o=state.orders.filter(function(x){return x.code===id;})[0];
    if(o && val!=='' && Number(val)>=0){
      o.estimate=Number(val); o.itemsTotal=Number(val); o.deliveryFrom=DELIVERY_FROM; o.estimatedGrandTotal=Number(val)+DELIVERY_FROM; o.depositDue=Math.round(Number(val)/2); o.dueOnDelivery=(Number(val)-o.depositDue)+DELIVERY_FROM;
      if(o.status==='new'||o.status==='review') o.status='priced';
      save(); notify(t('notifEstimate')+' '+id+': '+money(o.estimate)+' '+t('currency'),
                     'Items total confirmed for '+id+': '+money(o.estimate)+' EGP');
      toast(t('estimateSaved')); render();
    } else toast(state.lang==='ar'?'أدخل تقديرًا صحيحًا' :'Enter a valid items total');
  }
  else if(action==='editProduct'){ editingProduct=id; render(); window.scrollTo({top:0,behavior:'smooth'}); }
  else if(action==='cancelEdit'){ editingProduct=null; render(); }
  else if(action==='deleteProduct'){
    state.products = state.products.filter(function(p){return p.id!==id;});
    state.wishlist = state.wishlist.filter(function(w){return w!==id;});
    save(); toast(t('productDeleted')); render();
  }
  else if(action==='replyTicket'){
    var input2=$('#reply-'+CSS.escape(id)), tk=state.tickets.filter(function(x){return x.code===id;})[0];
    if(tk && input2.value.trim()){
      tk.reply=input2.value.trim(); tk.status='closed'; save();
      notify('رد على تذكرة الدعم '+id, 'Reply on support ticket '+id);
      toast(state.lang==='ar'?'أُرسل الرد محليًا ✓':'Reply saved locally ✓'); render();
    } else toast(state.lang==='ar'?'اكتب الرد أولًا':'Write a reply first');
  }
  else if(action==='visualSearch'){ go('request'); setTimeout(function(){ var f=$('#vsFile'); if(f) f.focus(); },350); }
  else if(action==='vsMatch'){
    var catId=$('#vsCat').value;
    var sims=state.products.filter(function(p){return p.cat===catId;}).slice(0,4);
    $('#vsResults').innerHTML = '<p class="small muted">'+(state.lang==='ar'?'مشابه من الكتالوج التجريبي حسب التصنيف الذي اخترته (بدون تعرّف تلقائي على الصورة):':'Similar pieces in your chosen category (no automatic image recognition):')+'</p>'
      + '<div class="product-grid" style="grid-template-columns:repeat(2,1fr)">'+sims.map(productCard).join('')+'</div>';
    revealInit();
  }
  else if(action==='readyNow'){ shopState.ready=true; shopState.cat='all'; go('shop'); }
  else if(action==='readyToggle'){ shopState.ready=!shopState.ready; render(); }
  else if(action==='importRemove'){ importItems.splice(Number(id),1); renderImportPreview(); }
  else if(action==='importAddAll'){
    importItems.forEach(function(i){ state.cart.push({ custom:true, name:i.name, url:i.url, qty:i.qty, price:i.price===''?null:Number(i.price), notes:state.lang==='ar'?'من رابط سلة — سعر تقديري تجريبي':'From cart link' }); });
    importItems=[]; save(); badges(); toast(t('addedCart')); openCart();
  }
  else if(action==='copyWhatsapp'){
    var ord=state.orders.filter(function(x){return x.code===id;})[0];
    if(ord && navigator.clipboard) navigator.clipboard.writeText(whatsappMessage(ord)).then(function(){ toast('WhatsApp message copied ✓'); });
    else if(ord) toast('Select the message text to copy it.');
  }
  else if(action==='saveWhatsapp'){
    var wn=($('#whatsappNumberInput').value||'').replace(/\D/g,'');
    if(wn && wn.length<10){ toast('Enter the full WhatsApp number, including country code.'); return; }
    state.whatsappNumber=wn; save(); toast(wn?'WhatsApp number saved ✓':'WhatsApp number cleared'); render();
  }
  else if(action==='openWelcome'){ openWelcome(true); }
  else if(action==='openConcierge'){ openConcierge(); }
  else if(action==='conciergeQuick'){ conciergeSend(el.getAttribute('data-q')); }
});
function toggleLang(){ state.lang='en'; save(); render(); }
function toggleTheme(){
  state.theme = state.theme==='light'?'dark':'light'; save(); applyChrome();
  if(route==='account' && accountTab==='settings') render();
}
$('#themeBtn').addEventListener('click', toggleTheme);
$('#cartBtn').addEventListener('click', openCart);
$('#bottomCartBtn').addEventListener('click', openCart);
$('#wishBtn').addEventListener('click', function(){ accountTab='wishlist'; go('account'); });
$('#closeCartBtn').addEventListener('click', closeCart);
$('#scrim').addEventListener('click', closeCart);
$('#closeModalBtn').addEventListener('click', closeModal);
$('#modalWrap').addEventListener('click', function(e){ if(e.target===this) closeModal(); });
$('#resetBtn').addEventListener('click', function(){
  if(window.confirm(t('confirmReset'))){
    localStorage.removeItem(KEY); state=seed(); save();
    shopState={q:'',cat:'all',sort:'featured',ready:false}; checkoutStep=1; checkoutDraft={};
    go('home'); toast(t('resetDone'));
  }
});
document.addEventListener('keydown', function(e){
  if(e.key==='Escape'){ closeCart(); closeModal(); closeFullNav(); }
});

/* ---------- 2D MOTION LAYER: parallax, magnetic, sound, full nav ---------- */
var audioCtx=null;
function playTone(freq){
  if(!state.settings || !state.settings.sound) return;
  try{
    audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
    var o=audioCtx.createOscillator(), g=audioCtx.createGain();
    o.frequency.value=freq||520; o.type='sine';
    g.gain.setValueAtTime(.0001,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.05,audioCtx.currentTime+.02);
    g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.18);
    o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime+.2);
  }catch(e){}
}
/* 2D parallax (transform only, reduced-motion safe) */
var parallaxRAF=null;
function initParallax(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els=$$('[data-parallax]'); if(!els.length) return;
  function frame(){
    parallaxRAF=null;
    els.forEach(function(el){
      if(!document.body.contains(el)) return;
      var r=el.getBoundingClientRect();
      if(r.bottom<0||r.top>window.innerHeight) return;
      var f=parseFloat(el.getAttribute('data-parallax'))||0;
      var off=Math.max(-36,Math.min(36,(r.top+r.height/2-window.innerHeight/2)*-f));
      el.style.transform='translateY('+off.toFixed(1)+'px)';
    });
  }
  function onScroll(){ if(!parallaxRAF) parallaxRAF=requestAnimationFrame(frame); }
  window.removeEventListener('scroll',initParallax._s||function(){});
  initParallax._s=onScroll;
  window.addEventListener('scroll',onScroll,{passive:true});
  frame();
}
/* magnetic primary buttons (desktop pointer only) */
document.addEventListener('pointermove', function(e){
  if(e.pointerType==='touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var b=e.target.closest && e.target.closest('.btn-gold,.btn-primary');
  $$('.magnetic').forEach(function(x){ if(x!==b){x.classList.remove('magnetic');x.style.transform='';} });
  if(b){
    var r=b.getBoundingClientRect();
    b.classList.add('magnetic');
    b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.12)+'px,'+((e.clientY-r.top-r.height/2)*.22-2)+'px)';
  }
});
/* fullscreen creative nav */
var fullNav=document.createElement('div');
fullNav.className='full-nav'; fullNav.hidden=true;
fullNav.setAttribute('role','dialog'); fullNav.setAttribute('aria-modal','true'); fullNav.setAttribute('aria-label','Menu');
document.body.appendChild(fullNav);
function openFullNav(){
  var items=[['home',t('navHome')],['shop',t('navShop')],['request',t('navRequest')],['how',t('navHow')],['account',t('navAccount')],['track','Track'],['links','Links'],['policy','Company policy'],['admin',t('navAdmin')]];
  fullNav.innerHTML='<button class="icon-btn full-nav-close" data-action="closeFullNav" aria-label="Close">✕</button>'
    + '<p class="eyebrow">By.Seam</p>'
    + items.map(function(it,i){ return '<button class="full-nav-link" data-nav="'+it[0]+'" style="transition-delay:'+(i*60)+'ms"><span>0'+(i+1)+'</span>'+it[1]+'</button>'; }).join('');
  fullNav.hidden=false;
  requestAnimationFrame(function(){ fullNav.classList.add('open'); });
  var first=fullNav.querySelector('.full-nav-link'); if(first) first.focus();
}
function closeFullNav(){ fullNav.classList.remove('open'); fullNav.hidden=true; }
var menuBtn=document.createElement('button');
menuBtn.className='icon-btn'; menuBtn.id='menuBtn'; menuBtn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h10M4 17h16"/></svg>';
menuBtn.setAttribute('aria-label','Open menu');
menuBtn.addEventListener('click', openFullNav);
$('.header-actions').insertBefore(menuBtn, $('.header-actions').firstChild);
document.addEventListener('click', function(e){
  if(e.target.closest('[data-action="closeFullNav"]')) closeFullNav();
});
/* branded loader: instant, no artificial delay */
var loader=document.createElement('div');
loader.className='loader'; loader.setAttribute('aria-hidden','true');
loader.innerHTML='<img src="assets/img/byseam-logo-mark.webp" alt="" width="720" height="452">';
document.body.appendChild(loader);
requestAnimationFrame(function(){ setTimeout(function(){ loader.classList.add('done'); setTimeout(function(){loader.remove();},450); },60); });


/* ---------- WELCOME POPUP (first open, remembered) ---------- */
var WELCOME_KEY='byseam_welcome_seen_v1', welcomeReturnFocus=null;
function openWelcome(force){
  var wrap=$('#welcomeWrap'); if(!wrap) return;
  if(!force){ try{ if(localStorage.getItem(WELCOME_KEY)) return; }catch(e){} }
  welcomeReturnFocus=document.activeElement;
  wrap.hidden=false; document.body.classList.add('welcome-open');
  requestAnimationFrame(function(){ wrap.classList.add('in'); var b=$('#welcomeStartBtn'); if(b) b.focus(); });
}
function closeWelcome(){
  var wrap=$('#welcomeWrap'); if(!wrap||wrap.hidden) return;
  try{ localStorage.setItem(WELCOME_KEY,'1'); }catch(e){}
  wrap.classList.remove('in'); wrap.hidden=true; document.body.classList.remove('welcome-open');
  if(welcomeReturnFocus && welcomeReturnFocus.focus) welcomeReturnFocus.focus();
}
$('#welcomeCloseBtn').addEventListener('click', closeWelcome);
$('#welcomeWrap').addEventListener('click', function(e){ if(e.target===this) closeWelcome(); });
$('#welcomeStartBtn').addEventListener('click', function(){ closeWelcome(); go('shop'); });
$('#welcomeLinkBtn').addEventListener('click', function(){ closeWelcome(); go('request'); });
document.addEventListener('keydown', function(e){
  var wrap=$('#welcomeWrap'); if(!wrap||wrap.hidden) return;
  if(e.key==='Escape'){ closeWelcome(); return; }
  if(e.key==='Tab'){
    var f=$$('button',wrap).filter(function(b){return !b.disabled;});
    if(!f.length) return;
    var first=f[0], last=f[f.length-1];
    if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
  }
});

/* deep links and back/forward: follow the hash when it changes from outside the app */
var ROUTE_NAMES=['home','shop','request','how','account','admin','checkout','track','links','policy'];
window.addEventListener('hashchange', function(){
  var h=(location.hash||'').replace('#','');
  if(ROUTE_NAMES.indexOf(h)===-1 || h===route) return;
  route=h; closeCart(); closeModal(); closeFullNav();
  window.scrollTo({top:0}); render();
});

/* ---------- INIT + SELF TEST (?test=1) ---------- */
save();
var _h=(location.hash||'').replace('#','');
if(ROUTE_NAMES.indexOf(_h)>-1) route=_h;
render();
if(/[?&]welcome=1/.test(location.search)) openWelcome(true);
else if(!/[?&]test=1/.test(location.search)) setTimeout(function(){ openWelcome(false); }, 450);
if(/[?&]test=1/.test(location.search)){
  var results=[];
  function check(name, cond){ results.push((cond?'PASS':'FAIL')+' '+name); }
  try{
    var before=state.orders.length;
    addToCart({productId:state.products[0].id,name:prodName(state.products[0]),qty:1,price:state.products[0].price});
    check('cart-add', cartCount()>0);
    check('valid-url', validUrl('https://example.com/x') && !validUrl('not a url'));
    check('valid-email-phone', validEmail('a@b.com') && validPhone('01012345678') && !validEmail('x'));
    checkoutDraft={name:'Test',phone:'01012345678',email:'a@b.com',city:'Cairo',address:'Street 1',notes:''};
    submitOrder();
    setTimeout(function(){
      check('checkout-creates-order', state.orders.length===before+1);
      var o=state.orders[0]; o.status='shipping'; save();
      check('admin-status-update', state.orders[0].status==='shipping');
      check('concierge-formula', conciergeReply('what is the price?').indexOf('× 16 + 75')>-1);
      check('formula-120', egpPrice(120)===1995 && egpPrice(180)===2955);
      check('deposit-50-fixed', DEPOSIT_PCT===50 && depositPct===50);
      check('english-ui', state.lang==='en' && document.documentElement.dir==='ltr');
      check('policy-arabic', policyHTML().indexOf('سياسة الشركة')>-1 && policyHTML().indexOf('50%')>-1);
      check('brand-byseam', document.title.indexOf('By.Seam')===0);
      check('shein-uae-concierge', conciergeReply('Do you order from Shein UAE?').indexOf('10–15 days')>-1);
      check('shein-uae-policy', policyHTML().indexOf('Shein UAE')>-1);
      check('welcome-popup', !!$('#welcomeWrap') && $('#welcomeWrap').textContent.indexOf('Hello, girls.')>-1 && $('#welcomeWrap').textContent.indexOf('from 95 EGP')>-1);
      check('delivery-from-95', DELIVERY_FROM===95 && policyHTML().indexOf('95 جنيهًا')>-1);
      check('deposit-items-only', (function(){ var m=orderMoney({estimate:2955}); return m.deposit===1478 && m.grand===3050 && m.due===1572; })());
      check('whatsapp-number', state.whatsappNumber==='201117200732' && whatsappCheckoutHTML(state.orders[0]).indexOf('https://wa.me/201117200732?text=')>-1 && whatsappMessage(state.orders[0]).indexOf('Egypt delivery: from 95 EGP')>-1);
      check('concierge-escalation', conciergeReply('I need human support')==='__ESCALATE__');
      check('no-horizontal-overflow', document.documentElement.scrollWidth<=window.innerWidth+1);
      check('products-12', state.products.length>=12);
      check('ready-filter', state.products.some(function(p){return p.price!=null;}));
      check('track-code-input', viewTrack().indexOf('id="trackCode"')>-1);
      check('order-deposit-total', state.orders[0].estimate===null || state.orders[0].depositPct===50);
      var el=$('#testResults'); el.hidden=false;
      el.textContent='TEST-RESULTS '+results.join(' | ');
      document.title='TESTS '+results.filter(function(r){return r.indexOf('PASS')===0;}).length+'/'+results.length;
    }, 900);
  }catch(err){
    var el2=$('#testResults'); el2.hidden=false; el2.textContent='TEST-ERROR '+err.message;
  }
}
})();
