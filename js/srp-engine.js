(function(){if(document.getElementById('srp-engine-styles'))return;var s=document.createElement('style');s.id='srp-engine-styles';s.textContent=".car-card .listing-image-wrapper{position:relative}.bs-ev{position:absolute;left:10px;top:10px;z-index:2;display:inline-flex;align-items:center;gap:5px;background:#fff;color:#155539;font-family:inherit;font-size:12px;line-height:1;font-weight:700;border-radius:999px;padding:6px 10px 6px 8px;box-shadow:0 1px 4px rgba(0,0,0,.25);pointer-events:none} .bs-bar { width: 100%; padding: 8px 0 4px; min-height: 77px; font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif; }\n@media (max-width: 600px) { .bs-bar { min-height: 90px; } }\n.bs-progress { position:fixed; top:0; left:0; right:0; height:3px; background:transparent; z-index:99999; pointer-events:none; opacity:0; transition:opacity .25s ease; overflow:hidden; }\n.bs-progress.bs-show { opacity:1; }\n.bs-progress-fill { height:100%; width:0%; background:#217b49; transition:width .35s cubic-bezier(.25,.46,.45,.94); box-shadow:0 0 8px rgba(33,123,73,.5); }\n.bs-progress.bs-indeterminate .bs-progress-fill { width:30%; animation:bs-progress-slide 1.4s ease-in-out infinite; transition:none; }\n@keyframes bs-progress-slide { 0% { transform:translateX(-100%); } 100% { transform:translateX(400%); } }\n.bs-pills { display:flex; align-items:center; gap:8px; overflow-x:auto; padding-bottom:4px; scrollbar-width:none; }\n.bs-pills::-webkit-scrollbar { display:none; }\n.bs-pw { position:relative; flex-shrink:0; }\n.bs-pill { display:inline-flex; align-items:center; gap:5px; padding:5px 11px; border:1px solid #d0d0d0; border-radius:20px; font-size:11px; color:#1a1a1a; background:#fff; white-space:nowrap; cursor:pointer; user-select:none; transition:border-color .15s,background .15s; }\n.bs-pill:hover { border-color:#999; }\n.bs-pill.bs-active { background:#1a1a1a; color:#fff; border-color:#1a1a1a; }\n.bs-meta { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px 14px; line-height:1.4; margin-top:6px; min-height:16px; } @media (max-width: 767px) { .bs-meta { justify-content:space-between; } }\n.bs-count { font-size:11px; color:#6b7280; opacity:0; transition:opacity .2s ease; white-space:nowrap; }\n.bs-count.bs-ready { opacity:1; }\n.bs-clearall { display:none; flex-shrink:0; font-family:inherit; font-size:11px; font-weight:500; line-height:1.15; color:#6b7280; cursor:pointer; background:none; border:none; padding:0 2px 0 0; margin:0; text-align:left; text-decoration:none; white-space:nowrap; }\n.bs-clearall:hover { color:#1a1a1a; }\n.bs-clearall.bs-vis { display:inline-block; }\n.bs-chips { display:contents; }\n.bs-chip { display:inline-flex; align-items:center; gap:5px; flex-shrink:0; padding:5px 11px; border:1px solid #217b49; background:#e8f5ee; color:#155539; font-family:inherit; font-size:11px; font-weight:600; line-height:normal; border-radius:20px; white-space:nowrap; cursor:pointer; }\n.bs-chip:hover { border-color:#155539; }\n.bs-chip .bs-chip-x { font-size:10px; line-height:1; }\n.bs-pw.bs-hidden { display:none; }\n.bs-drop { position:fixed; background:#fff; border:1px solid #e0e0e0; border-radius:12px; padding:16px; min-width:240px; max-width:320px; z-index:9999; box-shadow:0 4px 16px rgba(0,0,0,.08); display:none; }\n.bs-drop.bs-open { display:block; }\n.bs-drop-segment { min-width:300px; max-width:380px; }\n.bs-drop-title { font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:.06em; color:#6b7280; margin:0 0 10px; }\n.bs-opts { display:grid; grid-auto-flow:column; grid-template-columns:1fr 1fr; grid-template-rows:repeat(12,auto); gap:4px 12px; max-height:260px; overflow-y:auto; overflow-x:hidden; }\n@media (max-width:600px){ .bs-opts { grid-template-columns:1fr; grid-template-rows:none; grid-auto-flow:row; } }\n.bs-opts.bs-1col { column-count:1; }\n.bs-opt { display:flex; align-items:flex-start; gap:7px; font-size:13px; color:#1a1a1a; cursor:pointer; padding:3px 0; line-height:1.4; break-inside:avoid; -webkit-column-break-inside:avoid; }\n.bs-opt input { width:14px; height:14px; cursor:pointer; flex-shrink:0; margin-top:2px; accent-color:#1a1a1a; }\n.bs-opt.bs-disabled { opacity:.35; cursor:not-allowed; pointer-events:none; }\n.bs-opt.bs-hidden { display:none; }\n.bs-eg { font-size:11px; color:#6b7280; display:block; }\n.bs-model-group, .bs-seg-group { font-size:10px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:#6b7280; padding:8px 0 4px; border-bottom:1px solid #f0f0f0; margin-bottom:2px; }\n.bs-model-group:first-child, .bs-seg-group:first-child { padding-top:0; }\n.bs-empty-msg { font-size:12px; color:#6b7280; padding:8px 4px; line-height:1.5; }\n.bs-foot { margin-top:12px; display:flex; gap:8px; }\n.bs-apply { flex:1; padding:8px; background:#1a1a1a; color:#fff; border:none; border-radius:8px; font-size:13px; font-weight:500; cursor:pointer; }\n.bs-reset { padding:8px 12px; background:none; color:#6b7280; border:1px solid #e0e0e0; border-radius:8px; font-size:13px; cursor:pointer; }\n.bs-sort-opt { padding:9px 10px; font-size:13px; color:#1a1a1a; cursor:pointer; border-radius:6px; transition:background .1s; display:flex; align-items:center; gap:8px; }\n.bs-sort-opt:hover { background:#f5f5f5; }\n.bs-sort-opt.bs-sel { font-weight:600; }\n.bs-sort-opt.bs-sel::before { content:'\\2713  '; }\n.bs-pag { display:flex; align-items:center; justify-content:center; gap:6px; margin-top:32px; padding-bottom:16px; flex-wrap:wrap; width:100%; }\n.bs-pbtn { min-width:36px; height:36px; padding:0 10px; border:1px solid #e0e0e0; border-radius:8px; background:#fff; font-size:13px; color:#1a1a1a; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:border-color .15s; }\n.bs-pbtn:hover { border-color:#999; }\n.bs-pbtn.bs-cur { background:#1a1a1a; color:#fff; border-color:#1a1a1a; }\n.bs-pbtn:disabled { opacity:.35; cursor:default; }\n.bs-pbtn.bs-ellipsis { border:none; cursor:default; min-width:20px; }\n.bs-pbtn.bs-ellipsis:hover { border:none; }\n.bs-proof { margin:8px 0 2px; font:600 12.5px/1.45 Montserrat,sans-serif; color:#155539; }\n.bs-proof span { display:block; font-weight:500; color:#4a5160; }\n.bs-more { display:block; width:100%; max-width:320px; padding:12px; border:1px solid #e0e0e0; border-radius:8px; background:#fff; font-size:14px; color:#1a1a1a; cursor:pointer; margin:24px auto 0; }\n.bs-more:hover { border-color:#999; }\n.w-pagination-wrapper { display:none !important; }\n.bs-total-count { display:none !important; }\n.w-dyn-list { width:100% !important; }\n.w-dyn-items { width:100% !important; min-width:0 !important; grid-template-columns:repeat(3,1fr) !important; }\n@media (max-width:767px) { .w-dyn-items { grid-template-columns:repeat(2,1fr) !important; } }\n@media (max-width:479px) { .w-dyn-items { grid-template-columns:1fr !important; } }\n.w-dyn-item { min-width:0 !important; display:flex !important; flex-direction:column !important; }\n.w-dyn-item.bs-hidden { display:none !important; }\n.car-card { height:100% !important; box-sizing:border-box !important; min-width:0 !important; cursor:pointer !important; }\n.listing-image { aspect-ratio: 4 / 3; object-fit: cover; width: 100%; height: 100%; background: #f0f0f0; }\n.car-card .w-button { width:100% !important; box-sizing:border-box !important; white-space:normal !important; }\n.car-listing-button { background:#217b49 !important; }\n";(document.head||document.documentElement).appendChild(s);})();
// Early image hydration for the server-rendered first-page cards: runs immediately on
// script execute (post-HTML-parse via defer). The server markup ships a placeholder SVG in
// the <img> and the real Cloudinary URL in a sibling .hero_image_url text node, so swap the
// real (w_480) URL in NOW and eager/high-priority the first card. This gives a real LCP image
// painting at parse time, before the feed fetch + render pipeline runs.
// 11/14: the templates now ship the real photo in the <img> (bound src + alt), so only the old placeholder
// markup still needs its URL swapped in; a real src is left as served, so the engine's page-1 cards reuse it.
(function(){var items=document.querySelectorAll('.collection-list-2 .w-dyn-item');if(!items.length)return;Array.prototype.forEach.call(items,function(item,idx){var img=item.querySelector('.listing-image');if(!img)return;var placeholder=!img.getAttribute('src')||/placeholder/.test(img.getAttribute('src'));if(placeholder){var urlEl=item.querySelector('.hero_image_url');var url=urlEl?urlEl.textContent.trim():'';if(url)img.src=url.replace(/w_\d+/,'w_480');else if(img.src)img.src=img.src.replace(/w_\d+/,'w_480');}img.decoding='async';if(idx===0){img.loading='eager';img.setAttribute('fetchpriority','high');}else{img.loading='lazy';}});})();
(function(){
  // ── Inventory feed ──────────────────────────────────────────────────────────
  // Single compact JSON of every synced listing, built by build_inventory_json.py and
  // hosted at a stable short-TTL URL. Replaces the old 55-request native-pagination
  // scrape: fetch ONE file, filter/sort in memory, render only the visible page.
  // Cloudflare feed Worker (bestest-inventory-feed, KV-backed, CORS *, 5-min cache).
  // window.BS_FEED_URL lets a staging page point at a staging feed without editing this file.
  var FEED_URL=(typeof window.BS_FEED_URL==='string'&&window.BS_FEED_URL)||'https://bestest-inventory-feed.sweet-paper-5a21.workers.dev/';
  // Preconnect to the feed origin at script-execute (before the inject() setTimeout fires the
  // fetch) so the TLS/connection handshake overlaps the render-blocking CSS/font chain. ~330ms.
  (function(){try{var u=new URL(FEED_URL);var l=document.createElement('link');l.rel='preconnect';l.href=u.origin;l.crossOrigin='anonymous';(document.head||document.documentElement).appendChild(l);}catch(e){}})();
  var CACHE_VERSION='v3', CACHE_TTL_MS=60*60*1000, FEED_CACHE_KEY='bestest_feed_cache_'+CACHE_VERSION;
  var NATIVE_SEGMENT=null, IS_SRP=false, EDITORIAL_OWNS_SEGMENT=false;
  function resolveModeFromWindow(){NATIVE_SEGMENT=typeof window.BS_SEGMENT==='string'&&window.BS_SEGMENT.trim()?window.BS_SEGMENT.trim():null;IS_SRP=!!NATIVE_SEGMENT;EDITORIAL_OWNS_SEGMENT=IS_SRP||!!window.BS_BROAD;}
  resolveModeFromWindow();
  // Long "Related" links on model and year pages ran past the edge of a phone (2027-01-02). Before the return: year pages have no grid.
  (function(){if(!document.querySelector('.bs-related'))return;var st=document.createElement('style');st.textContent='nav.bs-related a{max-width:100%;box-sizing:border-box;white-space:normal}';document.head.appendChild(st);})();
  if(!document.querySelector('.collection-list-2'))return;
  var PER_PAGE=24, MOBILE_PER_PAGE=PER_PAGE, BROAD_USED_CARS_PATH='/used-cars';
  // Server card order (Webflow's list: photos updated, newest first), read before any re-render. On the default,
  // unfiltered view page 1 keeps these cars in this order and the server cards stay in place, so the first paint
  // is the settled page (11/14: no card swap, no second photo download; crawlers and shoppers see the same page 1).
  var SERVER_RANK={}, SERVER_COUNT=0, firstRender=true;
  // ── Hybrid scroll + return-to-place (2026-11-23, Jason) ─────────────────────
  // Phones: more cards load on their own as the shopper nears the end of the list, for the first AUTO_BATCHES
  // batches (72 cars); after that the "Show N more" button takes over, so the content under the grid stays
  // reachable. New cards are appended, never re-rendered, so nothing above them moves or reloads.
  // Back from a car page (browser Back or the VDP's "Search results" crumb, which is history.back()) lands on
  // the same card at the same height: the list depth, page and the card's position are saved on the way out.
  var AUTO_BATCHES=3, appendFrom=-1, moreObserver=null, userScrolled=false, lastWidth=window.innerWidth;
  var RETURN_KEY='bs_return_v1', RETURN_TTL_MS=30*60*1000, pendingReturn=null;
  function returnPath(){return window.location.pathname+window.location.search;}
  function navType(){try{var n=performance.getEntriesByType('navigation')[0];return n?n.type:'';}catch(e){return '';}}
  function readReturn(){try{var raw=sessionStorage.getItem(RETURN_KEY);if(!raw)return null;var p=JSON.parse(raw);if(!p||p.path!==returnPath()||Date.now()-p.t>RETURN_TTL_MS)return null;return p;}catch(e){return null;}}
  function saveReturn(href,top){try{sessionStorage.setItem(RETURN_KEY,JSON.stringify({path:returnPath(),href:href||'',top:typeof top==='number'?Math.round(top):null,shown:state.shown,page:state.page,y:Math.round(window.pageYOffset),t:Date.now()}));}catch(e){}}
  function clearReturn(){try{sessionStorage.removeItem(RETURN_KEY);}catch(e){}}
  function restorePlace(p){
    var container=getInventoryGrid(), target=null;
    if(container&&p.href){var items=container.querySelectorAll('.w-dyn-item');for(var i=0;i<items.length;i++){if(cardHref(items[i])===p.href){target=items[i];break;}}}
    var touched=false, stop=function(){touched=true;};
    window.addEventListener('touchstart',stop,{passive:true,once:true});window.addEventListener('wheel',stop,{passive:true,once:true});
    function go(){
      if(touched)return;
      if(target&&document.body.contains(target)){var y=target.getBoundingClientRect().top+window.pageYOffset-(typeof p.top==='number'?p.top:120);window.scrollTo(0,Math.max(0,y));}
      else window.scrollTo(0,p.y||0);
    }
    go();
    if(window.requestAnimationFrame)window.requestAnimationFrame(go);
    setTimeout(go,350);   // once more after images and late blocks above the grid settle
  }
  function loadMore(){appendFrom=state.shown;state.shown+=MOBILE_PER_PAGE;render();}
  // Card proof lines (decision hubs, 2026-11-23). A hub's server HTML carries a list of every car it covers
  // (#bs-hub-list): the list's data-lines holds the distinct lines, each row's data-p the indexes of that car's
  // lines ("0,7"). The same facts the no-JS list carries go on the card, under the name. Pages without the list
  // are untouched.
  var proofMap=null;
  function loadProof(){
    proofMap={};
    var t=document.getElementById('bs-hub-list');if(!t)return;
    var lines;try{lines=JSON.parse(t.getAttribute('data-lines')||'[]');}catch(e){return;}
    var rows=t.querySelectorAll('[data-p]');
    for(var i=0;i<rows.length;i++){
      var a=rows[i].querySelector('a[href^="/used/"]');if(!a)continue;
      var out=[];rows[i].getAttribute('data-p').split(',').forEach(function(x){var l=lines[parseInt(x,10)];if(l)out.push(l);});
      if(out.length)proofMap[a.getAttribute('href')]=out;
    }
  }
  // Certified label + one-tap Certified button + filter bar font (2027-01-02, Jason: "build both. while you're in the filter
  // bar, ditch the serif font"). ON at level 2 (his go 2027-01-02: "all live, including 2025"). ?bstbar=0 shows the old
  // bar, ?bstbar=1 leaves out the cleanup (Year menu that reaches the newest cars, phone menus kept on screen, one font, green Apply, one-line Clear all).
  // window.BS_BAR_V2 sets it from a page. The label names the maker ("Toyota Certified") so it does not read as Bestest's
  // own approval; the feed's cpo flag is maker-certified only. Left off when every car in the result is certified.
  var BAR_V2=(function(){var m=/[?&]bstbar=([0123])\b/.exec(window.location.search);return m?+m[1]:(typeof window.BS_BAR_V2==='number'?window.BS_BAR_V2:3);})();
  if(BAR_V2)(function(){
    var F="Montserrat,'Montserrat Fallback',sans-serif", css=
      ".bs-drop-title{font-family:"+F+"!important}"+
      ".car-card .price.bs-haslabel{display:flex;justify-content:space-between;align-items:center;gap:8px}"+
      ".bs-cert{display:inline-flex;align-items:center;gap:5px;min-width:0;font-family:"+F+";font-size:13px;line-height:1.2;font-weight:600;letter-spacing:0;color:#155539;text-align:left}"+
      ".bs-cert svg{flex:none}"+
      ".bs-pill.bs-toggle.bs-active{background:#e8f5ee;color:#155539;border-color:#217b49;font-weight:600}"+
      ".bs-pill:focus-visible{outline:2px solid #217b49;outline-offset:2px}";
    if(BAR_V2>1)css+=
      ".bs-bar,.bs-bar button{font-family:"+F+"}"+
      ".bs-pill,.bs-chip{font-size:12px;font-weight:600;line-height:18px;padding:8px 13px}"+
      ".bs-clearall{font-size:12px;font-weight:600;text-decoration:underline}"+
      ".bs-count{font-size:12px}"+
      ".bs-opt{font-weight:500}.bs-opt input{accent-color:#217b49}"+
      ".bs-apply{background:#217b49;font-weight:600}.bs-drop-title{letter-spacing:.04em}";
    var st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);
  })();
  var CERT_SHIELD='<svg width="13" height="14" viewBox="0 0 24 26" aria-hidden="true"><path d="M12 1 2 5v8c0 6 4.300 10 10 12 5.700-2 10-6 10-12V5z" fill="#217b49"/><path d="m7 13 3.500 3.500L17 9.500" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>', certByHref=null;
  function decorateCert(cards){
    if(!BAR_V2||!feedReady)return;
    if(certByHref===null){certByHref={};allItems.forEach(function(d){if(d.certified)certByHref[d.href]=d.make+' Certified';});}
    var mixed=filtered.some(function(d){return !d.certified;});
    for(var i=0;i<cards.length;i++){
      var price=cards[i].querySelector('.price');if(!price)continue;
      var old=price.querySelector('.bs-cert'), text=mixed&&certByHref[cardHref(cards[i])]||'';
      if(old&&old.textContent!==text){price.removeChild(old);price.classList.remove('bs-haslabel');old=null;}
      if(!text||old)continue;
      var el=document.createElement('span');el.className='bs-cert';el.innerHTML=CERT_SHIELD+'<span>'+escHtml(text)+'</span>';
      var amount=document.createElement('span');while(price.firstChild)amount.appendChild(price.firstChild);
      price.appendChild(el);price.appendChild(amount);price.classList.add('bs-haslabel');
    }
  }
  // Certified as a one-tap button: how many certified cars the other filters leave, hidden when there are none.
  function certCount(){
    var bodyVals=expandFilterValues(getFilterByKey('body_style'),state.body_style), ptVals=expandFilterValues(getFilterByKey('powertrain'),state.powertrain), n=0;
    allItems.forEach(function(d){if(d.certified&&matchList(d.make,state.make)&&matchList(d.model,state.model)&&segMatch(d)&&matchList(d.body_type,bodyVals)&&matchList(d.powertrain,ptVals)&&matchRange(d.price,state.price)&&matchRange(d.miles,state.miles)&&matchList(d.year,state.year))n++;});
    return n;
  }
  function updateCertButton(){
    var b=document.getElementById('bsp-certified');if(!b||!BAR_V2)return;
    var on=state.certified.length>0, n=feedReady?certCount():0, pw=b.closest('.bs-pw');
    b.textContent='Certified'+(feedReady?' ('+fmt(n)+')':'')+(on?' \u2715':'');
    b.classList.toggle('bs-active',on);b.setAttribute('aria-pressed',on?'true':'false');
    if(pw)pw.classList.toggle('bs-hidden',feedReady&&!n&&!on);
  }
  function toggleCert(){bsLock=false;closeAll(true);state.certified=state.certified.length?[]:['cpo'];applyFilters();}
  // EV marker (12/28, Jason: "i like pill on photo"): a small "Electric" pill on the photo of battery-electric cars, so
  // they stand out on a mixed page. Skipped when every car in the current result is electric (the EVs page, a Tesla
  // or Ioniq 5 page, or the Electric filter), where it would say nothing. Drawn from the feed's powertrain, after the
  // feed is in, onto server-kept and engine-built cards alike. window.BS_EV_PILL=false turns it off.
  var EV_PT=['BEV','EV'], evByHref=null;
  var EV_BOLT='<svg width="11" height="13" viewBox="0 0 11 13" aria-hidden="true"><path d="M6.6 0 0 7.4h4L3.4 13 11 5.2H6.4z" fill="currentColor"/></svg>';
  // Hybrid marker (12/28, Jason: "build the pill, i'm thinking like the Electric one"): the same pill for hybrids and
  // plug-in hybrids whose card name does not already say so (Sienna, Crown, Niro, Prius, RAV4 Prime, BMW 330e), since
  // most hybrids carry "Hybrid" in the name. Left off the Land Cruiser (Jason: "lc is not a true hybrid") and the
  // power-first trucks the naming rule leaves unlabeled. Skipped when every car in the result is a hybrid or plug-in
  // (the Hybrids page, a Sienna page). Mild hybrids never get it. window.BS_HYBRID_PILL=false turns it off.
  var HY_PT={'Hybrid':'Hybrid','HEV':'Hybrid','PHEV':'Plug-in hybrid'}, hyByHref=null;
  var HY_SKIP=['Land Cruiser','Tundra','Tacoma','Sequoia','F-150'];
  var HY_LEAF='<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 11C1 4.9 4.9 1 11 1c0 6.1-3.9 10-10 10z" fill="currentColor"/></svg>';
  function hybridLabel(d){
    var label=HY_PT[d.powertrain];
    if(!label||HY_SKIP.indexOf(d.model)!==-1)return '';
    return /hybrid|plug-in/i.test(d.title||'')?'':label;
  }
  function decorateEV(cards){
    if(!feedReady)return;
    var evOn=window.BS_EV_PILL!==false, hyOn=window.BS_HYBRID_PILL!==false;
    if(!evOn&&!hyOn)return;
    if(evByHref===null){
      evByHref={};hyByHref={};
      for(var n=0;n<allItems.length;n++){
        var d=allItems[n];
        if(EV_PT.indexOf(d.powertrain)!==-1)evByHref[d.href]=true;
        else{var hl=hybridLabel(d);if(hl)hyByHref[d.href]=hl;}
      }
    }
    var evMixed=false, hyMixed=false;
    for(var f=0;f<filtered.length;f++){            // a blank powertrain is unknown, not gas
      var pt=filtered[f].powertrain;if(!pt)continue;
      if(EV_PT.indexOf(pt)===-1)evMixed=true;
      if(!HY_PT[pt])hyMixed=true;
      if(evMixed&&hyMixed)break;
    }
    for(var i=0;i<cards.length;i++){
      var c=cards[i], old=c.querySelector('.bs-ev'), href=cardHref(c);
      var text=evOn&&evMixed&&evByHref[href]===true?'Electric':(hyOn&&hyMixed&&hyByHref[href])||'';
      if(old&&old.getAttribute('data-pt')!==text){old.parentNode.removeChild(old);old=null;}
      if(!text||old)continue;
      var wrap=c.querySelector('.listing-image-wrapper');if(!wrap)continue;
      var pill=document.createElement('span');pill.className='bs-ev';pill.setAttribute('data-pt',text);
      pill.innerHTML=(text==='Electric'?EV_BOLT:HY_LEAF)+' '+text;
      wrap.appendChild(pill);
    }
  }
  function decorateProof(cards){
    if(proofMap===null)loadProof();
    for(var i=0;i<cards.length;i++){
      var c=cards[i];if(c.querySelector('.bs-proof'))continue;
      var p=proofMap[cardHref(c)];if(!p)continue;
      var before=c.querySelector('.text-block-4')||c.querySelector('.price');if(!before)continue;
      var el=document.createElement('div');el.className='bs-proof';el.appendChild(document.createTextNode(p[0]+' '));
      if(p.length>1){var sp=document.createElement('span');sp.textContent=p.slice(1).join(' · ');el.appendChild(sp);}
      before.parentNode.insertBefore(el,before);
    }
  }
  // Watch the "more" button and load the next batch as it nears the screen. Only inside the first AUTO_BATCHES
  // batches, and never before the shopper has scrolled at all (the first scroll calls this again).
  function watchMore(){
    if(moreObserver){moreObserver.disconnect();moreObserver=null;}
    var btn=document.getElementById('bs-more');
    if(!btn||!userScrolled||state.shown>=AUTO_BATCHES*MOBILE_PER_PAGE||!('IntersectionObserver' in window))return;
    moreObserver=new IntersectionObserver(function(entries){
      for(var i=0;i<entries.length;i++){if(entries[i].isIntersecting){loadMore();return;}}
    },{rootMargin:'0px 0px 900px 0px'});
    moreObserver.observe(btn);
  }
  (function(){var seen={};[].forEach.call(document.querySelectorAll('.collection-list-2 .w-dyn-item'),function(it){var a=it.querySelector('a[href^="/used/"]');var h=a&&a.getAttribute('href');if(h&&!(h in seen)){seen[h]=1;SERVER_RANK[h]=SERVER_COUNT++;}});})();
  function cardHref(it){var a=it.querySelector('a[href^="/used/"]');return a?a.getAttribute('href'):'';}
  var SEGMENT_TO_SLUG={'Compact Car':'/used-cars/best-used-compact-cars','Midsize/Full-size Car':'/used-cars/best-used-midsize-cars','Subcompact SUV':'/used-cars/best-used-subcompact-suvs','Compact SUV':'/used-cars/best-used-compact-suvs','Midsize SUV':'/used-cars/best-used-midsize-suvs','Full-Size SUV':'/used-cars/best-used-full-size-suvs','Compact/Midsize Truck':'/used-cars/best-used-midsize-trucks','Full-Size Truck':'/used-cars/best-used-full-size-trucks',Minivan:'/used-cars/best-used-minivans','Electric Vehicles':'/used-cars/best-used-electric-vehicles',Hybrids:'/used-cars/best-used-hybrids','Luxury Small Car':'/used-cars/best-used-luxury-small-cars','Luxury Midsize Car':'/used-cars/best-used-luxury-midsize-cars','Luxury Full-Size Car':'/used-cars/best-used-luxury-full-size-cars','Luxury Subcompact SUV':'/used-cars/best-used-luxury-subcompact-suvs','Luxury Compact SUV':'/used-cars/best-used-luxury-compact-suvs','Luxury Midsize SUV':'/used-cars/best-used-luxury-midsize-suvs','Luxury Full-Size SUV':'/used-cars/best-used-luxury-full-size-suvs'};
  var state={make:[],model:[],segment:[],body_style:[],powertrain:[],price:[],miles:[],year:[],certified:[],page:1,shown:MOBILE_PER_PAGE};
  var sortKey='', defaultSortKey='', allItems=[], filtered=[], bsLock=false, loadComplete=false, hasActiveQuery=false, urlSyncReady=false;
  // SRP streamline (2026-11-05, SRP-STREAMLINE-SPEC): the page's scope (BS_PREFILTER) and the shopper's make / model /
  // powertrain / body-style picks render as active chips (`Toyota ✕`) at the front of the pill row; the pill for a key
  // is hidden while its chip is up. On a scoped landing page any change to the scope (✕, Clear all, a second model)
  // navigates UP to the parent page (the city hub, else /used-cars) with the full query, so URL, H1 and cards agree.
  var CHIP_KEYS=['make','model','powertrain','body_style'];
  var PREFILTER=(window.BS_PREFILTER&&typeof window.BS_PREFILTER==='object')?window.BS_PREFILTER:null;
  function isScoped(){if(!PREFILTER)return false;for(var k in PREFILTER)if(Array.isArray(PREFILTER[k])&&PREFILTER[k].length)return true;return false;}
  function parentPath(){if(typeof window.BS_PARENT_URL==='string'&&window.BS_PARENT_URL)return window.BS_PARENT_URL;if(window.BS_CITY&&window.BS_CITY.slug)return '/best-used/'+window.BS_CITY.slug;return BROAD_USED_CARS_PATH;}
  function chipKeys(){var ks=CHIP_KEYS.slice();if(PREFILTER)for(var k in PREFILTER)if(ks.indexOf(k)===-1&&Array.isArray(PREFILTER[k])&&PREFILTER[k].length)ks.push(k);return ks;}
  function inScope(key,val){return !!(PREFILTER&&Array.isArray(PREFILTER[key])&&PREFILTER[key].indexOf(val)!==-1);}
  function scopeIntact(){if(!PREFILTER)return true;for(var k in PREFILTER){if(!Array.isArray(PREFILTER[k])||!PREFILTER[k].length)continue;if(!arrEq(state[k]||[],PREFILTER[k]))return false;}return true;}
  function fullQuery(){var parts=[];FILTERS.forEach(function(f){if(IS_SRP&&f.key==='segment')return;var vals=state[f.key];if(vals&&vals.length){var p=new URLSearchParams();p.set(f.key,vals.join(','));parts.push(p.toString());}});if(sortKey&&sortKey!==defaultSortKey){var q=new URLSearchParams();q.set('sort',sortKey);parts.push(q.toString());}return parts.length?'?'+parts.join('&'):'';}
  function leaveForParent(){window.location.href=parentPath()+fullQuery();}
  // 'Hybrids' is a virtual segment (a RAV4 Hybrid stays a Compact SUV): it matches by powertrain and navigates to the
  // hybrid SRP, whose page runs in BS_BROAD + BS_PREFILTER mode (2026-10-09).
  var HYBRID_PT=['HEV','Hybrid','PHEV','Plug-in Hybrid','Plug-In Hybrid'];
  var SEGMENT_GROUPS=[
    {label:'SUVs',items:[{v:'Subcompact SUV',eg:'Honda HR-V, Mazda CX-30, Hyundai Kona…'},{v:'Compact SUV',eg:'Toyota RAV4, Honda CR-V, Mazda CX-5…'},{v:'Midsize SUV',eg:'Honda Pilot, Toyota Highlander, Kia Telluride…'},{v:'Full-Size SUV',eg:'Chevy Tahoe, Ford Expedition, Toyota Sequoia…'}]},
    {label:'Cars',items:[{v:'Compact Car',eg:'Toyota Corolla, Honda Civic, Mazda3…'},{v:'Midsize/Full-size Car',eg:'Honda Accord, Toyota Camry, Kia K5…'}]},
    {label:'Trucks',items:[{v:'Compact/Midsize Truck',eg:'Toyota Tacoma, Ford Maverick, Honda Ridgeline…'},{v:'Full-Size Truck',eg:'Ford F-150, Chevy Silverado, Toyota Tundra…'}]},
    {label:'Specialty',items:[{v:'Minivan',eg:'Toyota Sienna, Honda Odyssey, Kia Carnival'},{v:'Electric Vehicles',eg:'Tesla Model Y, BMW iX, Porsche Taycan…'},{v:'Hybrids',eg:'Toyota Prius, RAV4 Hybrid, Honda CR-V Hybrid…',pt:HYBRID_PT}]},
    {label:'Luxury SUVs',items:[{v:'Luxury Subcompact SUV',eg:'BMW X1, Mercedes GLA, Audi Q3…'},{v:'Luxury Compact SUV',eg:'BMW X3, Mercedes GLC, Genesis GV70…'},{v:'Luxury Midsize SUV',eg:'Lexus RX, Audi Q7, BMW X5…'},{v:'Luxury Full-Size SUV',eg:'Cadillac Escalade, Lincoln Navigator, BMW X7…'}]},
    {label:'Luxury Cars',items:[{v:'Luxury Small Car',eg:'Audi A4, BMW 3 Series, Mercedes C-Class…'},{v:'Luxury Midsize Car',eg:'Mercedes E-Class, Audi A6, BMW 5 Series…'},{v:'Luxury Full-Size Car',eg:'BMW 7 Series, Mercedes S-Class, Lexus LS…'}]}
  ];
  var SEGMENT_OPTS=(function(){var out=[];SEGMENT_GROUPS.forEach(function(g){g.items.forEach(function(i){out.push(i.pt?{v:i.v,eg:i.eg,pt:i.pt}:{v:i.v,eg:i.eg});});});return out;})();
  // Main /used-cars + segment SRP filter config.
  // Banned nameplates (Solterra, bZ4X, Prologue, CX-9, Model X, Cybertruck)
  // deliberately omitted — Exclusions enforces the ban and hideEmpty:true would
  // hide them anyway since their inventory count is 0.
  var MAIN_MAKES=[{v:'Acura'},{v:'Audi'},{v:'BMW'},{v:'Cadillac'},{v:'Chevrolet'},{v:'Ford'},{v:'GMC'},{v:'Genesis'},{v:'Honda'},{v:'Hyundai'},{v:'Infiniti'},{v:'Jeep'},{v:'Kia'},{v:'Lexus'},{v:'Lincoln'},{v:'Mazda'},{v:'Mercedes-Benz'},{v:'Nissan'},{v:'Porsche'},{v:'Ram'},{v:'Subaru'},{v:'Tesla'},{v:'Toyota'},{v:'Volvo'}];
  // Body-style label "Car" (formerly "Sedan") lumps sedans + hatchbacks + coupes + convertibles + targas on main pages.
  var MAIN_BODY=[{v:'SUV',match:['SUV','Wagon']},{v:'Car',match:['Sedan','Hatchback','Coupe','Convertible','Targa']},{v:'Truck',match:['Pickup']},{v:'Minivan',match:['Minivan']}];
  var MAIN_MODELS_BY_MAKE={Acura:['Integra','MDX','RDX','TLX'],Audi:['A4','A6','A7','A8','Q3','Q5','Q7','Q8','Q8 Sportback e-tron','e-tron GT'],BMW:['2 Series','3 Series','4 Series','5 Series','7 Series','8 Series','X1','X2','X3','X4','X5','X6','X7','iX'],Cadillac:['Escalade'],Chevrolet:['Bolt EUV','Silverado 1500','Suburban','Tahoe'],Ford:['Bronco','Expedition','F-150','Maverick','Mustang Mach-E'],GMC:['Sierra 1500','Yukon','Yukon XL'],Genesis:['G70','GV60','GV70','GV80'],Honda:['Accord','CR-V','Civic','HR-V','Odyssey','Passport','Pilot','Ridgeline'],Hyundai:['Elantra','Ioniq 5','Ioniq 6','Kona','Palisade','Santa Cruz','Santa Fe','Sonata','Tucson'],Infiniti:['QX60'],Jeep:['Gladiator'],Kia:['Carnival','EV6','EV9','K5','Niro','Seltos','Sorento','Soul','Sportage','Telluride'],Lexus:['ES','GX','IS','LS','LX','NX','RX','TX','UX'],Lincoln:['Navigator'],Mazda:['CX-30','CX-5','CX-50','CX-90','Mazda3'],'Mercedes-Benz':['CLE','E-Class','EQB','G-Class','GLA','GLB','GLC','GLE','GLS','S-Class','SL'],Nissan:['Altima','Ariya','Frontier'],Porsche:['Cayenne','Macan','Panamera','Taycan'],Ram:['1500'],Subaru:['Crosstrek','Forester','Legacy','Outback'],Tesla:['Model 3','Model S','Model Y'],Toyota:['4Runner','Camry','Corolla','Corolla Cross','Crown','Grand Highlander','Highlander','Prius','RAV4','Sequoia','Sienna','Tacoma','Tundra','Venza'],Volvo:['XC60']};
  // The fixed list stopped at 2024 while 2025s were on the site (2027-01-02). Next year down to six back; hideEmpty drops
  // the years with no cars, so the menu follows the feed and a shared ?year= link is never thrown away.
  var YEAR_OPTS=(function(){if(BAR_V2<2)return [{v:'2024'},{v:'2023'},{v:'2022'},{v:'2021'}];var y=new Date().getFullYear()+1,o=[];for(var i=0;i<8;i++)o.push({v:String(y-i)});return o;})();
  var FILTERS=[];
  FILTERS.push({key:'segment',label:'Segment',col:1,opts:SEGMENT_OPTS});
  // hideEmpty: true on a filter hides options with zero matches in the current
  // (post-filter) inventory rather than just greying them out. Reserved for
  // inventory-derived dimensions (make/model/body/year) where editorial taxonomy
  // doesn't matter. Range filters (price/miles) and fixed taxonomies
  // (powertrain/segment) keep the existing grey-out behavior.
  FILTERS.push(
    {key:'make',label:'Make',col:2,opts:MAIN_MAKES,hideEmpty:true},
    {key:'model',label:'Model',col:2,dynamic:true,opts:[],hideEmpty:true},
    {key:'body_style',label:'Body Style',col:1,dataKey:'body_type',opts:MAIN_BODY,hideEmpty:true},
    // powertrain_type in the feed carries BOTH raw Marketcheck codes (HEV/PHEV/BEV) and
    // pipeline-normalized values (Hybrid/EV) depending on the record, so each option
    // matches both spellings. Mild hybrids (MHEV) intentionally match no electrified
    // filter — they behave like Combustion for shopper intent.
    {key:'powertrain',label:'Powertrain',col:1,opts:[{v:'HEV',label:'Hybrid',match:['HEV','Hybrid']},{v:'PHEV',label:'Plug-in Hybrid',match:['PHEV','Plug-in Hybrid','Plug-In Hybrid']},{v:'BEV',label:'Electric',match:['BEV','EV']}]},
    // Price bands are $5k wide where inventory is densest ($20k–$40k); options stack.
    // Old 10k-band values in shared links are mapped onto these in LEGACY_PRICE.
    {key:'price',label:'Price',col:1,range:true,opts:[{v:'0-20000',label:'Under $20k'},{v:'20000-25000',label:'$20k – $25k'},{v:'25000-30000',label:'$25k – $30k'},{v:'30000-35000',label:'$30k – $35k'},{v:'35000-40000',label:'$35k – $40k'},{v:'40000-50000',label:'$40k – $50k'},{v:'50000-999999',label:'$50k+'}]},
    {key:'miles',label:'Mileage',col:1,range:true,opts:[{v:'0-20000',label:'Under 20k'},{v:'20000-30000',label:'20k – 30k'},{v:'30000-40000',label:'30k – 40k'},{v:'40000-50000',label:'40k – 50k'}]},
    {key:'year',label:'Year',col:1,opts:YEAR_OPTS,hideEmpty:true},
    // Manufacturer-certified only: the feed sets cpo=1 when Marketcheck flags the car
    // certified AND the dealer is franchised for its make (pipeline cpo_rules.py), so
    // a Ford store's "Blue Certified" Toyota doesn't count.
    {key:'certified',label:'Certified',col:1,opts:[{v:'cpo',label:'Certified pre-owned'}]}
  );
  var LEGACY_PRICE={'10000-20000':['0-20000'],'20000-30000':['20000-25000','25000-30000'],'30000-40000':['30000-35000','35000-40000']};
  var MODELS_BY_MAKE=MAIN_MODELS_BY_MAKE;
  var ALL_MODELS=(function(){var seen={};Object.keys(MODELS_BY_MAKE).forEach(function(make){MODELS_BY_MAKE[make].forEach(function(model){seen[model]=true;});});return Object.keys(seen);})();
  var MAKES_BY_MODEL=(function(){var map={};Object.keys(MODELS_BY_MAKE).forEach(function(make){MODELS_BY_MAKE[make].forEach(function(model){if(!map[model])map[model]=[];map[model].push(make);});});return map;})();
  var CHEVRON='<svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 3.5l3 3 3-3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  var SORTS=[{v:'distance-asc',label:'Distance: Nearest',short:'Nearest'},{v:'price-asc',label:'Price: Low → High',short:'Price ↑'},{v:'price-desc',label:'Price: High → Low',short:'Price ↓'},{v:'year-desc',label:'Year: Newest First',short:'Year ↓'},{v:'year-asc',label:'Year: Oldest First',short:'Year ↑'},{v:'miles-asc',label:'Mileage: Low → High',short:'Miles ↑'}];
  // Static trust-badge row — identical on every server-rendered card, so it's reproduced verbatim.
  var BADGE_TEXT='Recommended ✅ Model ✅ Dealer ✅ Listing';
  function expandFilterValues(filter,vals){if(!filter||!vals||!vals.length)return vals||[];if(!filter.opts.some(function(o){return o.match;}))return vals;return vals.reduce(function(acc,v){var opt=null;for(var i=0;i<filter.opts.length;i++){if(filter.opts[i].v===v){opt=filter.opts[i];break;}}if(opt&&opt.match)opt.match.forEach(function(m){if(acc.indexOf(m)===-1)acc.push(m);});else if(acc.indexOf(v)===-1)acc.push(v);return acc;},[]);}
  function optLabel(f,v){for(var i=0;i<f.opts.length;i++)if(f.opts[i].v===v)return f.opts[i].label||v;return v;}
  function getFilterByKey(k){for(var i=0;i<FILTERS.length;i++)if(FILTERS[i].key===k)return FILTERS[i];return null;}
  // ── Feed record → internal data shape ───────────────────────────────────────
  // Compact keys from build_inventory_json.py: id y mk md tr p mi pt sg bd dn dc la ln img slug pho pm t
  function mapRecord(r){
    var year=r.y!=null?String(r.y):'';
    var img=r.img||'';
    return {
      make:r.mk||'', model:r.md||'', year:year, yearNum:parseInt(r.y)||0,
      powertrain:r.pt||'', segment:r.sg||'', body_type:r.bd||'',
      price:typeof r.p==='number'?r.p:(parseInt(r.p)||0),
      miles:typeof r.mi==='number'?r.mi:(parseInt(r.mi)||0),
      photoCount:typeof r.pho==='number'?r.pho:(parseInt(r.pho)||0),
      photosModifiedTime:r.pm?(new Date(r.pm).getTime()||0):0,
      lat:(typeof r.la==='number')?r.la:(r.la?parseFloat(r.la):null),
      lng:(typeof r.ln==='number')?r.ln:(r.ln?parseFloat(r.ln):null),
      city:r.dc||'', trim:r.tr||'', dealer:r.dn||'', certified:r.cpo?'cpo':'',
      // days since the car entered the feed (fs = first_seen date), or null
      fsDays:r.fs?Math.max(0,Math.floor((Date.now()-(new Date(r.fs).getTime()||Date.now()))/86400000)):null,
      img:img, imgSmall:img.replace(/w_\d+/,'w_480'),
      href:r.slug?'/used/'+r.slug:'#',
      title:r.t||(year+' '+(r.mk||'')+' '+(r.md||'')).trim()
    };
  }
  // Identity — `filtered`/`allItems` now hold data records directly (no DOM scrape),
  // so the filter/sort/availability code that calls getData() works unchanged.
  function getData(rec){return rec;}
  // ── Filter layout v3 (2027-01-02, Jason: "make segment the first regular filter maybe?", "Build it") ─────────
  // LIVE 2027-01-02: BAR_V2 is 3 by default; ?bstbar=2 shows the bar it replaced. What changed:
  //   * the green segment strip (bsx-band) is hidden; its segment list is the first pill, "Type", and replaces Body Style
  //     (body_style links and pages keep working: their value shows as a chip);
  //   * phones get a top row, Filters (N) + Sort, that stays on screen while the list scrolls; desktop keeps its pill row
  //     on screen instead. The Filters button opens a full-screen panel with every filter and a live "Show N cars";
  //   * every active filter is a chip with an ✕ at the front; menus show how many cars each choice leaves.
  // Type on a class page or a model page goes to the chosen class page; everywhere else it narrows the page in place,
  // except one type on the bare /used-cars page, which opens that class page as the strip did.
  var V3=BAR_V2>2, PAGE_TYPE='', TYPE_NAV=false, MODEL_PAGE=false, panelDraft=null, panelFrom=null;
  var ORDER3=['segment','make','model','price','certified','year','miles','powertrain'];
  var TYPE_LABEL={'Compact Car':'Compact Cars','Midsize/Full-size Car':'Midsize/Full-size Cars','Subcompact SUV':'Subcompact SUVs','Compact SUV':'Compact SUVs','Midsize SUV':'Midsize SUVs','Full-Size SUV':'Full-size SUVs','Compact/Midsize Truck':'Midsize Trucks','Full-Size Truck':'Full-size Trucks','Minivan':'Minivans','Electric Vehicles':'Electric Vehicles','Hybrids':'Hybrids','Luxury Small Car':'Luxury Small Cars','Luxury Midsize Car':'Luxury Midsize Cars','Luxury Full-Size Car':'Luxury Full-size Cars','Luxury Subcompact SUV':'Luxury Subcompact SUVs','Luxury Compact SUV':'Luxury Compact SUVs','Luxury Midsize SUV':'Luxury Midsize SUVs','Luxury Full-Size SUV':'Luxury Full-size SUVs'};
  var ICON_FILTERS='<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2 4.5h7M13 4.5h3M2 9h2M8 9h8M2 13.5h7M13 13.5h3"/><circle cx="11" cy="4.5" r="2"/><circle cx="6" cy="9" r="2"/><circle cx="11" cy="13.5" r="2"/></svg>';
  function track3(name,p){try{if(typeof window.gtag==='function')window.gtag('event',name,p||{});}catch(e){}}
  function copyState(s){var d={};FILTERS.forEach(function(f){d[f.key]=(s[f.key]||[]).slice();});return d;}
  function label3(k){return k==='segment'?'Type':getFilterByKey(k).label;}
  function optLabel3(k,v){
    if(k==='segment')return TYPE_LABEL[v]||v;
    if(k==='certified')return 'Certified';
    var l=optLabel(getFilterByKey(k),v);
    return k==='miles'?l+' miles':l;
  }
  function setupMode3(){
    PAGE_TYPE=NATIVE_SEGMENT||'';
    if(!PAGE_TYPE)Object.keys(SEGMENT_TO_SLUG).forEach(function(k){if(SEGMENT_TO_SLUG[k]===window.location.pathname.replace(/\/$/,''))PAGE_TYPE=k;});
    MODEL_PAGE=!PAGE_TYPE&&!!(PREFILTER&&Array.isArray(PREFILTER.model)&&PREFILTER.model.length);
    TYPE_NAV=!!PAGE_TYPE||MODEL_PAGE;
  }
  function passes3(d,s,skip){
    if(skip!=='segment'&&s.segment.length&&!(s.segment.indexOf(d.segment)!==-1||(s.segment.indexOf('Hybrids')!==-1&&HYBRID_PT.indexOf(d.powertrain)!==-1)))return false;
    return (skip==='make'||matchList(d.make,s.make))&&(skip==='model'||skip==='make'||matchList(d.model,s.model))&&
      matchList(d.body_type,s._body||(s._body=expandFilterValues(getFilterByKey('body_style'),s.body_style)))&&
      (skip==='powertrain'||matchList(d.powertrain,s._pt||(s._pt=expandFilterValues(getFilterByKey('powertrain'),s.powertrain))))&&
      (skip==='price'||matchRange(d.price,s.price))&&(skip==='miles'||matchRange(d.miles,s.miles))&&
      (skip==='year'||matchList(d.year,s.year))&&(skip==='certified'||matchList(d.certified,s.certified));
  }
  function fresh3(s){return copyState(s);}   // passes3 memoizes on the object it is given, so count from a copy
  function countAll3(s){var c=fresh3(s),n=0;for(var i=0;i<allItems.length;i++)if(passes3(allItems[i],c))n++;return n;}
  // Switching type on a class or model page leaves the page's own model (and a model page's make) behind.
  function typeBase3(s){var c=fresh3(s);if(TYPE_NAV){c.model=[];c.segment=[];if(MODEL_PAGE)c.make=[];if(PAGE_TYPE==='Hybrids')c.powertrain=[];}return c;}
  // [{v,label,n,group}] for one filter, n = cars that choice would leave given the other filters.
  function options3(k,s){
    var c=k==='segment'?typeBase3(s):fresh3(s), base=allItems.filter(function(d){return passes3(d,c,k);}), out=[];
    if(k==='model'){
      var by={};base.forEach(function(d){if(d.model){var key=d.model;(by[key]=by[key]||{v:d.model,make:d.make,n:0}).n++;}});
      s.model.forEach(function(m){if(!by[m])by[m]={v:m,make:(MAKES_BY_MODEL[m]||[''])[0],n:0};});
      out=Object.keys(by).map(function(m){return by[m];}).sort(function(a,b){return b.n-a.n||(a.v<b.v?-1:1);});
      var oneMake=s.make.length===1;out.forEach(function(o){o.label=oneMake?o.v:(o.make+' '+o.v).trim();});
      out.total=base.length;return out;
    }
    if(k==='segment'){SEGMENT_GROUPS.forEach(function(g){g.items.forEach(function(i){var n=0;base.forEach(function(d){if(i.pt?i.pt.indexOf(d.powertrain)!==-1:d.segment===i.v)n++;});out.push({v:i.v,label:TYPE_LABEL[i.v]||i.v,n:n,group:g.label});});});out.total=base.length;return out;}
    var f=getFilterByKey(k);
    f.opts.forEach(function(o){
      var n=0, m=o.match||[o.v];
      base.forEach(function(d){if(f.range?matchRange(k==='price'?d.price:d.miles,[o.v]):m.indexOf(d[f.dataKey||k])!==-1)n++;});
      out.push({v:o.v,label:o.label||o.v,n:n});
    });
    out.total=base.length;return out;
  }
  function needsPick3(k,s){return k==='model'&&!s.make.length&&!s.segment.length&&!PAGE_TYPE;}
  function currentType3(){if(PAGE_TYPE)return PAGE_TYPE;var n={},best='';filtered.forEach(function(d){n[d.segment]=(n[d.segment]||0)+1;if(!best||n[d.segment]>n[best])best=d.segment;});return best;}
  function rows3(k,s,inPanel){
    if(needsPick3(k,s))return '<div class="bs-empty-msg">Choose a type or make first.</div>';
    var opts=options3(k,s), html='', group='', keepZero=k==='price'||k==='miles'||k==='powertrain';
    if(k==='segment'&&TYPE_NAV){
      var cur=!inPanel?currentType3():MODEL_PAGE&&!s.typeChanged?null:(s.segment[0]||''), all=[{v:'',label:'All types',n:opts.total,group:''}].concat(opts);
      all.forEach(function(o){
        if(!o.n&&o.v!==cur)return;
        if(o.group&&o.group!==group){group=o.group;html+='<div class="bs-grp"><span>'+escHtml(group)+'</span></div>';}
        if(inPanel)html+='<label class="bs-opt"><input type="radio" name="bs-type" data-key="segment" value="'+escAttr(o.v)+'"'+(o.v===cur?' checked':'')+'><span>'+escHtml(o.label)+'</span><span class="bs-n">'+fmt(o.n)+'</span></label>';
        else html+='<a class="bs-opt bs-go'+(o.v===cur?' bs-cur-type':'')+'" data-type="'+escAttr(o.v)+'" href="'+escAttr(typeURL3(o.v,typeBase3(s)))+'"'+(o.v===cur?' aria-current="true"':'')+'><span>'+escHtml(o.label)+'</span><span class="bs-n">'+fmt(o.n)+'</span></a>';
      });
      return html;
    }
    opts.forEach(function(o){
      var on=s[k].indexOf(o.v)!==-1;
      if(!o.n&&!on&&!keepZero)return;
      if(o.group&&o.group!==group){
        group=o.group;
        var many=opts.filter(function(x){return x.group===group&&x.n;}).length>1;
        html+='<div class="bs-grp"><span>'+escHtml(group)+'</span>'+(many?'<button type="button" class="bs-grp-all" data-group="'+escAttr(group)+'">Select all</button>':'')+'</div>';
      }
      html+='<label class="bs-opt'+(!o.n&&!on?' bs-disabled':'')+'"><input type="checkbox" data-key="'+k+'" value="'+escAttr(o.v)+'"'+(o.group?' data-group="'+escAttr(o.group)+'"':'')+(on?' checked':'')+(!o.n&&!on?' disabled':'')+'><span>'+escHtml(o.label)+'</span><span class="bs-n">'+fmt(o.n)+'</span></label>';
    });
    return html||'<div class="bs-empty-msg">No choices for these filters.</div>';
  }
  function toggleGroup3(btn){
    var box=btn.closest('.bs-opts'), ins=[].slice.call(box.querySelectorAll('input[data-group="'+btn.getAttribute('data-group')+'"]'));
    var all=ins.every(function(i){return i.checked;});ins.forEach(function(i){i.checked=!all;});syncGroups3(box);
  }
  function syncGroups3(box){[].forEach.call(box.querySelectorAll('.bs-grp-all'),function(b){var ins=[].slice.call(box.querySelectorAll('input[data-group="'+b.getAttribute('data-group')+'"]'));b.textContent=ins.length&&ins.every(function(i){return i.checked;})?'Clear':'Select all';});}
  function picked3(box){return [].slice.call(box.querySelectorAll('input[data-key]:checked')).map(function(i){return i.value;}).filter(Boolean);}
  // A model left over from another make or type would empty the list: drop the ones with no cars.
  function prune3(d){if(!d.model.length)return;var have={};options3('model',d).forEach(function(o){if(o.n)have[o.v]=1;});d.model=d.model.filter(function(m){return have[m];});}
  function typeURL3(t,d){
    var base=(t&&SEGMENT_TO_SLUG[t])||BROAD_USED_CARS_PATH, p=new URLSearchParams();
    FILTERS.forEach(function(f){if(f.key==='segment'||(t==='Hybrids'&&f.key==='powertrain'))return;if(d[f.key].length)p.set(f.key,d[f.key].join(','));});
    if(sortKey&&sortKey!==defaultSortKey)p.set('sort',sortKey);
    var q=p.toString();return q?base+'?'+q:base;
  }
  function commit3(d){
    if(TYPE_NAV){
      var t=d.segment[0]||'';
      if(d.typeChanged){window.location.href=typeURL3(t,d);return;}
      if(!NATIVE_SEGMENT)d.segment=[];
      if(PAGE_TYPE==='Hybrids'&&PREFILTER&&PREFILTER.powertrain&&!d.powertrain.length)d.powertrain=PREFILTER.powertrain.slice();
    } else if(d.segment.length===1&&!isScoped()&&!window.BS_CITY&&window.location.pathname===BROAD_USED_CARS_PATH&&!arrEq(d.segment,state.segment)){window.location.href=typeURL3(d.segment[0],d);return;}
    FILTERS.forEach(function(f){state[f.key]=d[f.key];});
    applyFilters();
  }
  // Active filters, in bar order. A whole group of types is one chip ("SUVs ✕"); its value is the types joined with |.
  function chips3(s){
    var out=[], keys=ORDER3.slice();keys.splice(1,0,'body_style');
    keys.forEach(function(k){
      var vals=(s[k]||[]).slice();
      if(k==='segment'){
        if(TYPE_NAV)return;
        SEGMENT_GROUPS.forEach(function(g){var vs=g.items.map(function(i){return i.v;});if(vs.length>1&&vs.every(function(v){return vals.indexOf(v)!==-1;})){out.push({k:k,v:vs.join('|'),label:g.label});vals=vals.filter(function(v){return vs.indexOf(v)===-1;});}});
      }
      if(k==='powertrain'&&PAGE_TYPE==='Hybrids'&&PREFILTER&&arrEq(vals,PREFILTER.powertrain))return;
      vals.forEach(function(v){out.push({k:k,v:v,label:k==='body_style'?optLabel(getFilterByKey(k),v):optLabel3(k,v)});});
    });
    return out;
  }
  function filterCount3(s){return chips3(s).length+(PAGE_TYPE?1:0);}
  function buildHTML3(){
    var pills=ORDER3.map(function(k){
      if(k==='make'&&IS_SRP)return '';
      if(k==='certified')return '<div class="bs-pw"><button type="button" class="bs-pill bs-toggle" data-f="certified" id="bsp-certified" aria-pressed="false">Certified</button></div>';
      var nav=k==='segment'&&TYPE_NAV, l=k==='segment'&&PAGE_TYPE?TYPE_LABEL[PAGE_TYPE]||PAGE_TYPE:label3(k);
      return '<div class="bs-pw"><div class="bs-pill'+(k==='segment'&&PAGE_TYPE?' bs-typeon':'')+'" data-f="'+k+'" id="bsp-'+k+'" role="button" tabindex="0" aria-haspopup="true" aria-expanded="false">'+escHtml(l)+' '+(k==='segment'&&PAGE_TYPE?'':CHEVRON)+'</div>'+(k==='segment'&&PAGE_TYPE?'<a class="bs-type-x" id="bs-type-x" href="'+BROAD_USED_CARS_PATH+'" aria-label="Remove '+escAttr(l)+'">✕</a>':'')+
        '<div class="bs-drop bs-drop3" id="bsd-'+k+'"><p class="bs-drop-title">'+label3(k)+'</p><div class="bs-opts bs-1col"></div>'+(nav?'':'<div class="bs-foot"><button type="button" class="bs-reset" data-f="'+k+'">Clear</button><button type="button" class="bs-apply" data-f="'+k+'">Apply</button></div>')+'</div></div>';
    });
    var typeOn=PAGE_TYPE?pills.shift():'';pills=pills.join('');   // a class page's own type is active, so it leads the chips
    var sortOpts=SORTS.map(function(s){return '<div class="bs-sort-opt'+(s.v===sortKey?' bs-sel':'')+'" data-sort="'+s.v+'" role="button" tabindex="0">'+s.label+'</div>';}).join('');
    var sort='<div class="bs-pw" id="bs-sortwrap"><div class="bs-pill" data-f="sort" id="bsp-sort" role="button" tabindex="0" aria-haspopup="true" aria-expanded="false">Sort '+CHEVRON+'</div><div class="bs-drop" id="bsd-sort"><p class="bs-drop-title">Sort by</p><div class="bs-opts bs-1col">'+sortOpts+'</div><div class="bs-foot"><button type="button" class="bs-reset" data-f="sort">Clear sort</button></div></div></div>';
    return '<div class="bs-bar bs-bar3" id="bs-bar"><div class="bs-top" id="bs-top"><button type="button" class="bs-fbtn" id="bs-fbtn" aria-haspopup="dialog">'+ICON_FILTERS+'<span id="bs-fbtn-text">Filters</span></button></div>'+
      '<div class="bs-pills" id="bs-pills"><button class="bs-clearall" id="bs-clearall" type="button" aria-label="Clear all filters">Clear all</button>'+typeOn+'<span class="bs-chips" id="bs-chips"></span>'+pills+sort+'</div>'+
      '<div class="bs-meta"><span class="bs-count" id="bs-count"></span></div></div>';
  }
  // Sort sits in the top row on phones and at the end of the pill row on desktop (with the location link after it).
  function placeSort3(){
    var w=document.getElementById('bs-sortwrap'), top=document.getElementById('bs-top'), pills=document.getElementById('bs-pills'), zip=document.getElementById('bst-srp-zip-pill-desktop');
    if(!w||!top||!pills)return;
    var to=window.innerWidth<768?top:pills;
    if(w.parentNode!==to){to.appendChild(w);}
    if(zip&&zip.parentNode!==pills)pills.appendChild(zip);
    else if(zip&&to===pills&&w.nextSibling!==zip)pills.insertBefore(w,zip);
  }
  // The ✕ on a class page's own type: every type, with the other filters (and models) kept.
  function noTypeURL3(){var d=copyState(state);if(PAGE_TYPE==='Hybrids')d.powertrain=[];return typeURL3('',d);}
  function updatePills3(){
    placeSort3();
    var tx=document.getElementById('bs-type-x');if(tx)tx.href=noTypeURL3();
    var list=chips3(state), up={}, box=document.getElementById('bs-chips');
    list.forEach(function(c){up[c.k]=1;});
    if(box)box.innerHTML=list.map(function(c){return '<button type="button" class="bs-chip" data-f="'+c.k+'" data-v="'+escAttr(c.v)+'" aria-label="Remove '+escAttr(c.label)+'">'+escHtml(c.label)+' <span class="bs-chip-x" aria-hidden="true">✕</span></button>';}).join('');
    ORDER3.forEach(function(k){
      var pill=document.getElementById('bsp-'+k);if(!pill)return;
      var hide=!!up[k];
      if(k==='certified'){updateCertButton();pill.classList.remove('bs-active');if(hide)pill.closest('.bs-pw').classList.add('bs-hidden');return;}
      if(!hide&&feedReady&&!(k==='segment'&&TYPE_NAV)&&!needsPick3(k,state)){var o=options3(k,state);hide=!o.some(function(x){return x.n&&x.n<o.total;});}   // nothing in the menu would narrow the list
      if(k==='powertrain'&&PAGE_TYPE==='Hybrids')hide=true;
      pill.closest('.bs-pw').classList.toggle('bs-hidden',hide);
    });
    var t=document.getElementById('bs-fbtn-text'), n=filterCount3(state);if(t)t.textContent='Filters'+(n?' ('+n+')':'');
    var ca=document.getElementById('bs-clearall');if(ca)ca.classList.toggle('bs-vis',list.length>0);
    var sp=document.getElementById('bsp-sort');
    if(sp){var found=SORTS.filter(function(s){return s.v===sortKey;})[0];sp.firstChild.textContent=found?'Sort: '+found.short+' ':'Sort ';}
    checkStick3();
  }
  function clearAll3(){
    if(!PAGE_TYPE&&isScoped()){window.location.href=parentPath();return;}
    FILTERS.forEach(function(f){if(NATIVE_SEGMENT&&f.key==='segment')return;state[f.key]=PAGE_TYPE&&PREFILTER&&Array.isArray(PREFILTER[f.key])?PREFILTER[f.key].slice():[];});
    applyFilters();
  }
  // Phones: every filter pill opens the panel at its own section, so it carries no arrow. Sort keeps its small menu.
  function opensPanel3(pill){return window.innerWidth<768&&pill.dataset.f!=='sort'&&pill.dataset.f!=='certified';}
  function openDrop3(pill){
    if(opensPanel3(pill)){openPanel3(pill,pill.dataset.f);return;}
    var k=pill.dataset.f, drop=document.getElementById('bsd-'+k), was=drop.classList.contains('bs-open');
    closeAll(true);if(was)return;
    if(k!=='sort'){var b=drop.querySelector('.bs-opts');b.innerHTML=feedReady?rows3(k,state):'<div class="bs-empty-msg">Loading the cars…</div>';syncGroups3(b);}
    drop.classList.add('bs-open');pill.setAttribute('aria-expanded','true');positionDrop(drop,pill);
    var room=window.innerHeight-drop.getBoundingClientRect().top-(drop.offsetHeight-drop.querySelector('.bs-opts').offsetHeight)-16;
    drop.querySelector('.bs-opts').style.maxHeight=Math.max(150,Math.min(k==='segment'?460:340,room))+'px';
    bsLock=true;setTimeout(function(){bsLock=false;},300);
  }
  // One handler for a press (mousedown, as the rest of the bar) and for the keyboard. True = handled.
  function press3(e){
    var q=function(s){return e.target.closest(s);}, el;
    if((el=q('#bsd-sort'))||q('.bs-panel'))return false;
    if((el=q('.bs-chip'))){e.preventDefault();bsLock=false;closeAll(true);var d=copyState(state),k=el.dataset.f,gone=el.dataset.v.split('|');d[k]=d[k].filter(function(x){return gone.indexOf(x)===-1;});if(k==='make'||k==='segment')prune3(d);track3('filter_remove',{filter_name:k});FILTERS.forEach(function(f){state[f.key]=d[f.key];});applyFilters();return true;}
    if((el=q('.bs-bar3 .bs-pill'))){if(el.dataset.f==='certified'){e.preventDefault();track3('filter_certified');toggleCert();return true;}if(!opensPanel3(el))openDrop3(el);return true;}
    if((el=q('.bs-bar3 .bs-grp-all'))){e.preventDefault();toggleGroup3(el);return true;}
    if((el=q('.bs-bar3 .bs-apply'))){bsLock=false;var f=el.dataset.f,n=copyState(state);n[f]=picked3(document.getElementById('bsd-'+f));if(f==='make'||f==='segment')prune3(n);closeAll(true);track3('filter_'+(f==='segment'?'type':f),{filter_value:n[f].join(',').slice(0,90)});commit3(n);return true;}
    if((el=q('.bs-bar3 .bs-reset'))){bsLock=false;closeAll(true);if(state[el.dataset.f].length){state[el.dataset.f]=[];applyFilters();}return true;}
    if((el=q('#bs-clearall'))){bsLock=false;closeAll(true);track3('filter_clear_all');clearAll3();return true;}
    return false;
  }
  // ── The full-screen panel (phones) ──
  function panelSummary3(k){
    var s=panelDraft;if(k==='segment')return TYPE_NAV?(s.segment[0]?TYPE_LABEL[s.segment[0]]:''):chips3(s).filter(function(c){return c.k===k;}).map(function(c){return c.label;}).join(', ');
    if(k==='powertrain'&&PAGE_TYPE==='Hybrids'&&PREFILTER&&arrEq(s[k],PREFILTER[k]))return '';
    return s[k].map(function(v){return optLabel3(k,v);}).join(', ');
  }
  function syncPanel3(changed){
    var p=document.getElementById('bs-panel');if(!p||!panelDraft)return;
    [].forEach.call(p.querySelectorAll('.bs-sec'),function(sec){
      var k=sec.getAttribute('data-k'), sum=panelSummary3(k);
      sec.querySelector('.bs-sec-sum').textContent=sum;
      if(k!==changed)sec.querySelector('.bs-opts').innerHTML=rows3(k,panelDraft,true);
      syncGroups3(sec.querySelector('.bs-opts'));
    });
    var c=document.getElementById('bs-cert-in'), cn=fresh3(panelDraft);cn.certified=['cpo'];
    c.checked=panelDraft.certified.length>0;document.getElementById('bs-cert-n').textContent=fmt(countAll3(cn));
    var n=countAll3(panelDraft), b=document.getElementById('bs-show');
    b.textContent=n?'Show '+fmt(n)+(n===1?' car':' cars'):'No cars match';b.disabled=!n;
    document.getElementById('bs-panel-clear').style.visibility=chips3(panelDraft).length?'visible':'hidden';
  }
  function openPanel3(from,at){
    if(!feedReady)return;
    closeAll(true);panelFrom=from||null;panelDraft=copyState(state);
    if(PAGE_TYPE)panelDraft.segment=[PAGE_TYPE];
    if(PAGE_TYPE==='Hybrids')panelDraft.powertrain=PREFILTER&&arrEq(state.powertrain,PREFILTER.powertrain)?[]:panelDraft.powertrain;
    var p=document.getElementById('bs-panel');
    if(!p){
      p=document.createElement('div');p.id='bs-panel';p.className='bs-panel';p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.setAttribute('aria-label','Filters');
      p.innerHTML='<div class="bs-panel-head"><button type="button" id="bs-panel-clear">Clear all</button><span>Filters</span><button type="button" id="bs-panel-x" aria-label="Close filters"><svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg></button></div><div class="bs-panel-body">'+
        ORDER3.map(function(k){
          if(k==='make'&&IS_SRP)return '';
          if(k==='certified')return '<label class="bs-sec-cert"><span>Certified <span class="bs-n" id="bs-cert-n"></span></span><input type="checkbox" id="bs-cert-in" role="switch"><span class="bs-switch" aria-hidden="true"></span></label>';
          return '<div class="bs-sec" data-k="'+k+'"><button type="button" class="bs-sec-h" aria-expanded="false"><span>'+label3(k)+'</span><span class="bs-sec-sum"></span>'+CHEVRON+'</button><div class="bs-opts bs-1col"></div></div>';
        }).join('')+'</div><div class="bs-panel-foot"><button type="button" id="bs-show"></button></div>';
      document.body.appendChild(p);
      p.addEventListener('click',function(e){
        var t=e.target, h=t.closest('.bs-sec-h'), g=t.closest('.bs-grp-all');
        if(t.closest('#bs-panel-x')){closePanel3();return;}
        if(h){var open=h.parentNode.classList.toggle('bs-open');h.setAttribute('aria-expanded',open?'true':'false');return;}
        if(g){toggleGroup3(g);panelDraft.segment=picked3(g.closest('.bs-opts'));prune3(panelDraft);syncPanel3('segment');return;}
        if(t.closest('#bs-panel-clear')){FILTERS.forEach(function(f){if(TYPE_NAV&&f.key==='segment')return;panelDraft[f.key]=[];});syncPanel3();return;}
        if(t.closest('#bs-show')){var d=panelDraft;closePanel3();track3('filter_panel_show',{filter_value:chips3(d).map(function(c){return c.k;}).join(',').slice(0,90)});commit3(d);}
      });
      p.addEventListener('change',function(e){
        var i=e.target, k=i.getAttribute('data-key');
        if(i.id==='bs-cert-in'){panelDraft.certified=i.checked?['cpo']:[];syncPanel3();return;}
        if(!k)return;
        panelDraft[k]=picked3(i.closest('.bs-opts'));
        if(k==='segment'&&TYPE_NAV){var b=typeBase3(panelDraft);b.segment=panelDraft.segment;b.typeChanged=MODEL_PAGE||panelDraft.segment[0]!==PAGE_TYPE;panelDraft=b;}
        if(k==='make'||k==='segment')prune3(panelDraft);
        syncPanel3(k);
      });
      p.addEventListener('keydown',function(e){
        if(e.key==='Escape'){closePanel3();return;}
        if(e.key!=='Tab')return;
        var f=[].slice.call(p.querySelectorAll('button,input')).filter(function(x){return x.offsetParent&&!x.disabled;}), a=f[0], z=f[f.length-1];
        if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}
      });
    }
    [].forEach.call(p.querySelectorAll('.bs-sec'),function(s){s.classList.remove('bs-open');s.querySelector('.bs-sec-h').setAttribute('aria-expanded','false');});
    syncPanel3();p.classList.add('bs-open');p.querySelector('.bs-panel-body').scrollTop=0;
    var sec=at&&p.querySelector('.bs-sec[data-k="'+at+'"]');
    if(sec){sec.classList.add('bs-open');sec.querySelector('.bs-sec-h').setAttribute('aria-expanded','true');p.querySelector('.bs-panel-body').scrollTop=sec.offsetTop-p.querySelector('.bs-panel-body').offsetTop;}document.documentElement.classList.add('bs-lock');
    document.getElementById('bs-panel-x').focus();track3('filter_panel_open',{filter_name:at||'all'});
  }
  function closePanel3(){var p=document.getElementById('bs-panel');if(!p||!p.classList.contains('bs-open'))return;p.classList.remove('bs-open');document.documentElement.classList.remove('bs-lock');panelDraft=null;if(panelFrom)panelFrom.focus({preventScroll:true});}
  // Keep the top row (phones) or the pill row (desktop) on screen while the list is, in place of the site header.
  function checkStick3(){
    var bar=document.getElementById('bs-bar');if(!bar||!V3)return;
    var list=getInventoryList(), el=document.getElementById(window.innerWidth<768?'bs-top':'bs-pills'), old=bar.querySelector('.bs-stuck');
    var on=!!bar.getClientRects().length&&bar.getBoundingClientRect().top<0&&!!list&&list.getBoundingClientRect().bottom>120;
    if(old&&(!on||old!==el)){old.classList.remove('bs-stuck');old.style.paddingLeft=old.style.paddingRight='';bar.style.paddingTop='';document.body.classList.remove('bs-stuck-on');old=null;}
    if(on&&!old){
      var next=el.nextElementSibling, was=next.offsetTop, r=bar.getBoundingClientRect(), pt=parseFloat(getComputedStyle(bar).paddingTop)||0;
      el.classList.add('bs-stuck');bar.style.paddingTop=pt+was-next.offsetTop+'px';
      el.style.paddingLeft=Math.max(16,r.left)+'px';el.style.paddingRight=Math.max(16,document.documentElement.clientWidth-r.right)+'px';
      document.body.classList.add('bs-stuck-on');
    }
  }
  function setup3(){
    document.addEventListener('click',function(e){
      if(!e.target.closest)return;
      var b=e.target.closest('#bs-fbtn');if(b){openPanel3(b);return;}
      var pl=e.target.closest('.bs-bar3 .bs-pill');if(pl&&opensPanel3(pl)){openPanel3(pl,pl.dataset.f);return;}
      if(e.target.closest('#bs-type-x')){track3('filter_remove',{filter_name:'segment'});return;}
      var go=e.target.closest('.bs-go');if(go){track3('filter_type',{filter_value:go.getAttribute('data-type')||'All types'});return;}
      if(e.detail===0&&e.isTrusted&&e.target.closest('.bs-chip,.bs-apply,.bs-reset,.bs-grp-all,#bs-clearall,#bsp-certified')&&press3(e)){e.stopImmediatePropagation();e.preventDefault();}
    },true);
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'){var o=document.querySelector('.bs-drop.bs-open');if(o){var b=document.getElementById(o.id.replace('bsd-','bsp-'));closeAll(true);if(b)b.focus();}return;}
      if((e.key!=='Enter'&&e.key!==' ')||!e.target.closest)return;
      var so=e.target.closest('.bs-bar3 .bs-sort-opt');
      if(so){e.preventDefault();sortKey=so.dataset.sort;syncCheckboxesToState();closeAll(true);applyFilters();return;}
      if(e.target.matches('.bs-bar3 div.bs-pill')){e.preventDefault();openDrop3(e.target);}
    });
    document.addEventListener('change',function(e){var b=e.target.closest&&e.target.closest('.bs-drop3 .bs-opts');if(b)syncGroups3(b);});
    window.addEventListener('scroll',checkStick3,{passive:true});
    window.addEventListener('resize',function(){placeSort3();var o=document.querySelector('#bs-bar .bs-stuck');if(o&&window.innerWidth>=768){o.classList.remove('bs-stuck');document.getElementById('bs-bar').style.paddingTop='';o.style.paddingLeft=o.style.paddingRight='';}checkStick3();if(window.innerWidth>=768)closePanel3();});
  }
  if(V3)(function(){
    var st=document.createElement('style');st.textContent=
      ".bsx-band,.bsx-sticky,.bsx-picker{display:none!important}"+
      "section.section-4>.content-wrapper:has(>#bs-bar)::before{height:0!important;animation:none}"+
      ".bs-top{display:none}"+
      ".bs-fbtn{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 8px 0 0;background:none;border:0;color:#1a1a1a;font-size:15px;font-weight:600;cursor:pointer}"+
      ".bs-bar3 .bs-chip,.bs-bar3 .bs-pill{min-height:36px;box-sizing:border-box}"+
      ".bs-pill.bs-typeon{background:#e8f5ee;color:#155539;border-color:#217b49}"+
      ".bs-bar3 .bs-pill.bs-typeon{padding-right:32px}.bs-type-x{display:inline-flex;align-items:center;justify-content:center;width:34px;min-height:36px;margin-left:-34px;position:relative;z-index:1;color:#155539;font-size:11px;line-height:1;text-decoration:none;border-radius:0 18px 18px 0;vertical-align:middle}.bs-type-x:hover{background:#d3ebdd}.bs-pw:has(>.bs-type-x){display:inline-flex;align-items:center}.bs-pw.bs-hidden:has(>.bs-type-x){display:none}"+
      ".bs-drop3{width:320px;padding:16px 0 14px}.bs-drop3 .bs-drop-title,.bs-drop3 .bs-foot{margin-left:16px;margin-right:16px}"+
      ".bs-bar3 .bs-drop3 .bs-opts,.bs-panel .bs-opts{display:block;columns:auto;overscroll-behavior:contain}.bs-drop3 .bs-opts{padding:0 16px}"+
      ".bs-drop3 .bs-opt,.bs-panel .bs-opt{display:flex;align-items:center;gap:10px;padding:7px 0;color:#1a1a1a;text-decoration:none}"+
      ".bs-drop3 .bs-opt input,.bs-panel .bs-opt input{margin:0;accent-color:#217b49}"+
      ".bs-opt .bs-n{margin-left:auto;padding-left:10px}.bs-n{color:#6b7280;font-size:12px;font-weight:500}"+
      ".bs-go:hover,.bs-go:focus-visible{color:#217b49}.bs-go.bs-cur-type{background:#e8f5ee;color:#155539;font-weight:700;margin:0 -16px;padding-left:16px;padding-right:16px}"+
      ".bs-grp{display:flex;justify-content:space-between;align-items:baseline;margin-top:10px;padding:0 0 4px;border-bottom:1px solid #eef0f2;font-size:11px;font-weight:700;color:#6b7280}.bs-grp:first-child{margin-top:0}"+
      ".bs-grp-all{background:none;border:0;padding:4px 0 4px 12px;color:#217b49;font-size:11px;font-weight:600;cursor:pointer}"+
      ".bs-stuck{position:fixed!important;top:0;left:0;right:0;z-index:9997;margin:0!important;background:#fff;border-bottom:1px solid #e5e7eb;box-shadow:0 2px 8px rgba(0,0,0,.05);animation:bs3fade .2s}"+
      ".bs-pills.bs-stuck{padding-top:12px;padding-bottom:12px}@keyframes bs3fade{from{opacity:0}to{opacity:1}}"+
      "body .w-nav{transition:opacity .25s}body.bs-stuck-on .w-nav{opacity:0;pointer-events:none}"+
      ".bs-panel{position:fixed;inset:0;z-index:100000;display:none;flex-direction:column;background:#fff;color:#1a1a1a;font-family:Montserrat,'Montserrat Fallback',sans-serif}.bs-panel.bs-open{display:flex}html.bs-lock,html.bs-lock body{overflow:hidden}"+
      ".bs-panel button{font-family:inherit;color:inherit;cursor:pointer}"+
      ".bs-panel-head{flex:none;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:56px;padding:0 16px;border-bottom:1px solid #e5e7eb;font-size:16px;font-weight:700}"+
      ".bs-panel-head button{background:none;border:0;padding:12px 0;font-size:14px;font-weight:600;line-height:1}#bs-panel-clear{justify-self:start;color:#217b49}#bs-panel-x{justify-self:end;padding:12px 0 12px 12px;display:flex}"+
      ".bs-panel-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 16px 24px}"+
      ".bs-sec,.bs-sec-cert{border-bottom:1px solid #e5e7eb}"+
      ".bs-sec-h{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:0;background:none;border:0;text-align:left;font-size:15px;font-weight:600}"+
      ".bs-sec-sum{flex:1;min-width:0;text-align:right;font-size:13px;color:#217b49;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bs-sec-h svg{flex:none;width:14px;height:14px;transition:transform .15s}.bs-sec.bs-open .bs-sec-h svg{transform:rotate(180deg)}"+
      ".bs-sec .bs-opts{display:none!important;max-height:none;overflow:visible;padding-bottom:12px}.bs-sec.bs-open .bs-opts{display:block!important}"+
      ".bs-panel .bs-opt{min-height:44px;padding:0;font-size:15px}.bs-panel .bs-opt input{width:20px;height:20px}.bs-panel .bs-n{font-size:13px}.bs-panel .bs-grp{font-size:12px}.bs-panel .bs-grp-all{font-size:13px;padding:10px 0 10px 16px;color:#217b49}"+
      ".bs-sec-cert{position:relative;display:flex;align-items:center;justify-content:space-between;min-height:56px;font-size:15px;font-weight:600;cursor:pointer}.bs-sec-cert .bs-n{margin-left:6px}"+
      ".bs-sec-cert input{position:absolute;opacity:0;width:44px;height:26px;right:0;margin:0}.bs-switch{width:44px;height:26px;border-radius:13px;background:#c9ced6;position:relative;transition:background .15s}.bs-switch::after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .15s}"+
      ".bs-sec-cert input:checked+.bs-switch{background:#217b49}.bs-sec-cert input:checked+.bs-switch::after{transform:translateX(18px)}"+
      ".bs-panel-foot{flex:none;padding:12px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #e5e7eb}#bs-show{width:100%;height:50px;border:0;border-radius:25px;background:#217b49;color:#fff;font-size:16px;font-weight:700}#bs-show:disabled{background:#c9ced6}"+
      ".bs-bar3 :focus-visible,.bs-panel :focus-visible,.bs-sec-cert input:focus-visible+.bs-switch{outline:2px solid #217b49;outline-offset:2px}"+
      "@media(max-width:767px){.bs-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid #e5e7eb}.bs-bar3{padding-top:0}"+
        ".bs-top .bs-pill,.bs-top .bs-pill.bs-active{min-height:44px;padding:0 0 0 12px;border:0;background:none;color:#1a1a1a;font-size:15px}"+
        ".bs-bar3 .bs-pill:not(#bsp-sort),.bs-bar3 .bs-chip{font-size:13px}.bs-pills .bs-pill>svg{display:none}.bs-bar3 .bs-pills,.bs-bar3 .bs-chips{gap:6px}.bs-pills .bs-pill,.bs-pills .bs-chip{padding-left:13px;padding-right:13px}.bs-pills .bs-clearall{display:none!important}.bs-bar3 .bs-pills{margin-right:-16px;padding-right:16px}}";
    (document.head||document.documentElement).appendChild(st);
  })();
  function readURLParams(){
    var params=new URLSearchParams(window.location.search);
    function parseListParam(key,validValues){var raw=params.get(key);if(!raw)return [];var values=raw.split(',').map(function(v){return v.trim();}).filter(Boolean);if(key==='price')values=values.reduce(function(acc,v){(LEGACY_PRICE[v]||[v]).forEach(function(x){if(acc.indexOf(x)===-1)acc.push(x);});return acc;},[]);if(validValues)values=values.filter(function(v){return validValues.indexOf(v)!==-1;});return values;}
    var filterValidValues={};
    FILTERS.forEach(function(f){filterValidValues[f.key]=f.opts.map(function(o){return o.v;});});
    filterValidValues.model=ALL_MODELS;
    state.make=parseListParam('make',filterValidValues.make);
    state.model=parseListParam('model',filterValidValues.model);
    state.body_style=parseListParam('body_style',filterValidValues.body_style);
    state.powertrain=parseListParam('powertrain',filterValidValues.powertrain);
    state.price=parseListParam('price',filterValidValues.price);
    state.miles=parseListParam('miles',filterValidValues.miles);
    state.year=parseListParam('year',filterValidValues.year);
    state.certified=parseListParam('certified',filterValidValues.certified);
    if(IS_SRP)state.segment=[NATIVE_SEGMENT]; else state.segment=parseListParam('segment',filterValidValues.segment);
    // Combo pages (make+city, model+city, body+city) seed their defining facet from
    // window.BS_PREFILTER so a clean path like /used-cars/toyota/rav4/irvine pre-filters
    // with no query string. URL params, when present, take precedence.
    if(window.BS_PREFILTER){
      ['make','model','body_style','powertrain','price','miles','year','certified'].forEach(function(k){
        var pv=window.BS_PREFILTER[k];
        if(Array.isArray(pv)&&pv.length&&(!state[k]||!state[k].length))state[k]=pv.slice();
      });
    }
    var rawSort=params.get('sort');
    // City/combo pages (window.BS_CITY) default to nearest-first; everything else default order.
    var cityDefault=(window.BS_CITY&&typeof window.BS_CITY.lat==='number')?'distance-asc':'';
    defaultSortKey=cityDefault;
    if(rawSort){var validSorts=SORTS.map(function(s){return s.v;});sortKey=validSorts.indexOf(rawSort)!==-1?rawSort:cityDefault;} else sortKey=cityDefault;
  }
  function arrEq(a,b){if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length)return false;var x=a.slice().sort(),y=b.slice().sort();for(var i=0;i<x.length;i++)if(x[i]!==y[i])return false;return true;}
  function buildQueryString(){
    var parts=[];
    FILTERS.forEach(function(f){
      if(IS_SRP&&f.key==='segment')return;
      // Keep the combo page's defining facet out of the URL while it equals the prefilter;
      // once the user changes it, it deep-links like any other filter.
      if(window.BS_PREFILTER&&arrEq(state[f.key],window.BS_PREFILTER[f.key]))return;
      var vals=state[f.key];
      if(vals&&vals.length){var p=new URLSearchParams();p.set(f.key,vals.join(','));parts.push(p.toString());}
    });
    if(sortKey&&sortKey!==defaultSortKey){var p=new URLSearchParams();p.set('sort',sortKey);parts.push(p.toString());}   // the page default sort is not a query
    return parts.length?'?'+parts.join('&'):'';
  }
  function syncStateToURL(){if(!urlSyncReady)return;var qs=buildQueryString();var newUrl=window.location.pathname+qs+window.location.hash;if(newUrl!==window.location.pathname+window.location.search+window.location.hash)window.history.replaceState(null,'',newUrl);}
  function syncCheckboxesToState(){
    FILTERS.forEach(function(f){var checked=state[f.key]||[];document.querySelectorAll('#bsd-'+f.key+' input').forEach(function(cb){cb.checked=checked.indexOf(cb.value)!==-1;});});
    document.querySelectorAll('.bs-sort-opt').forEach(function(el){el.classList.toggle('bs-sel',el.dataset.sort===sortKey);});
  }
  function buildSegmentURL(basePath){
    var params=new URLSearchParams();
    if(state.make.length)params.set('make',state.make.join(','));
    if(state.model.length)params.set('model',state.model.join(','));
    if(state.body_style.length)params.set('body_style',state.body_style.join(','));
    if(state.powertrain.length)params.set('powertrain',state.powertrain.join(','));
    if(state.price.length)params.set('price',state.price.join(','));
    if(state.miles.length)params.set('miles',state.miles.join(','));
    if(state.year.length)params.set('year',state.year.join(','));
    if(state.certified.length)params.set('certified',state.certified.join(','));
    if(sortKey)params.set('sort',sortKey);
    var qs=params.toString();
    return qs?basePath+'?'+qs:basePath;
  }
  function segMatch(d){if(matchList(d.segment,state.segment))return true;return state.segment.indexOf('Hybrids')!==-1&&HYBRID_PT.indexOf(d.powertrain)!==-1;}
  function resolveSegmentNavigation(segmentNames){
    if(!segmentNames||segmentNames.length===0){if(window.location.pathname===BROAD_USED_CARS_PATH)return null;return buildSegmentURL(BROAD_USED_CARS_PATH);}
    if(segmentNames.length===1){var seg=segmentNames[0];if(NATIVE_SEGMENT===seg)return null;var slug=SEGMENT_TO_SLUG[seg];if(slug)return buildSegmentURL(slug);var fallback=buildSegmentURL(BROAD_USED_CARS_PATH);fallback+=(fallback.indexOf('?')===-1?'?':'&')+'segment='+encodeURIComponent(seg);return fallback;}
    var multi=buildSegmentURL(BROAD_USED_CARS_PATH);
    multi+=(multi.indexOf('?')===-1?'?':'&')+'segment='+encodeURIComponent(segmentNames.join(','));
    return multi;
  }
  function getInventoryGrid(){return document.querySelector('.collection-list-2');}
  function getInventoryList(){var grid=getInventoryGrid();return grid?grid.closest('.w-dyn-list'):null;}
  function escAttr(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function escHtml(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function fmtPrice(n){return n>0?'$'+n.toLocaleString('en-US',{maximumFractionDigits:0}):'';}
  function fmtMiles(n){return n>0?n.toLocaleString('en-US',{maximumFractionDigits:0})+' mi':'';}
  // ── Card construction ───────────────────────────────────────────────────────
  // Mirrors the live Webflow card markup verbatim so distance.js (.car-card data-attrs),
  // styles, and any downstream JS keep working. Trust-badge row is the static BADGE_TEXT.
  // 11/14: cards use the feed's own photo URL (w_640), the same one the template's <img> serves, so a re-render
  // hits the browser cache instead of downloading a second size (and Cloudinary builds one version per car).
  // Card heading = the feed's full name (t, e.g. "2022 Honda CR-V Hybrid EX-L") minus the trim, so the variant
  // (Hybrid, Prime, Plug-in Hybrid) stays in the heading like on the server cards (TECH-NOTES Always 17,
  // webflow_push.ymm_heading, 11/14). When the variant sits inside the trim ("Limited HEV"), the longest leading run of
  // trim words that ends the name is cut. Falls back to year make model.
  // 1/1/27: Honda names the CR-V hybrids trim first ("2024 Honda CR-V Sport Hybrid", pipeline CRV_HYBRID_ORDER). There the
  // heading is the plain "2024 Honda CR-V" and the trim line reads "Sport Hybrid" (trim_names.card_trim); else the trim.
  function cardTrim(d){
    var ymm=(d.year+' '+d.make+' '+d.model).replace(/\s+/g,' ').trim(), t=String(d.title||'').replace(/\s+/g,' ').trim();
    return d.trim&&t===ymm+' '+d.trim+' Hybrid'?d.trim+' Hybrid':d.trim;
  }
  function cardHeading(d){
    var ymm=(d.year+' '+d.make+' '+d.model).replace(/\s+/g,' ').trim();
    var t=String(d.title||'').replace(/\s+/g,' ').trim(), w=String(d.trim||'').split(/\s+/).filter(Boolean);
    if(!t)return ymm;
    for(var k=w.length;k>0;k--){var tail=' '+w.slice(0,k).join(' ');if(t.length>tail.length&&t.slice(-tail.length)===tail){var h=t.slice(0,-tail.length).trim();return h.indexOf(ymm)===0?h:ymm;}}
    return (!w.length&&t.indexOf(ymm)===0)?t:ymm;
  }
  function cardHTML(d){
    var heading=cardHeading(d);
    var full=(d.title&&d.title.indexOf(heading)===0)?d.title:(heading+' '+(d.trim||'')).trim();
    return '<div role="listitem" class="w-dyn-item">'+
      '<div data-body-type="'+escAttr(d.body_type)+'" data-dealer-city="'+escAttr(d.city)+'" data-dealer-lat="'+(d.lat!=null?d.lat:'')+'" data-dealer-lng="'+(d.lng!=null?d.lng:'')+'" data-photo-count="'+(d.photoCount||0)+'" class="car-card">'+
        '<a href="'+escAttr(d.href)+'" aria-label="'+escAttr('View '+full)+'" class="listing-image-wrapper w-inline-block">'+
          '<img src="'+escAttr(d.img||d.imgSmall)+'" loading="lazy" decoding="async" alt="'+escAttr(full)+'" class="listing-image"/>'+
        '</a>'+
        '<div class="car-listing-name-wrapper">'+
          '<h3 class="heading">'+escHtml(heading)+'</h3>'+
          '<div class="div-block-10"><div class="text-block-2">'+escHtml(cardTrim(d))+'</div><div class="text-block-14">•</div><div class="miles">'+escHtml(fmtMiles(d.miles))+'</div></div>'+
          
          '<div class="price">'+escHtml(fmtPrice(d.price))+'</div>'+
          '<div class="div-block-11"><a href="'+escAttr(d.href)+'" aria-label="'+escAttr('See listing: '+full)+'" class="primary-button car-listing-button w-button">See listing</a><div class="text-block-7">'+BADGE_TEXT+'</div></div>'+
        '</div>'+
      '</div>'+
    '</div>';
  }
  function buildHTML(){
    var pillsHTML=FILTERS.map(function(f){
      if(EDITORIAL_OWNS_SEGMENT&&f.key==='segment')return '';
      // Segment SRPs use the chip row for model filtering, so make/model/body
      // pills are hidden there.
      if(IS_SRP&&(f.key==='make'||f.key==='model'||f.key==='body_style'))return '';
      if(BAR_V2&&f.key==='certified')return '<div class="bs-pw"><button type="button" class="bs-pill bs-toggle" data-f="certified" id="bsp-certified" aria-pressed="false">Certified</button></div>';
      var optsHTML=f.opts.map(function(o){
        var lbl=o.label||o.v;
        var eg=o.eg?'<span class="bs-eg">e.g. '+o.eg+'</span>':'';
        var checked=state[f.key].indexOf(o.v)!==-1?' checked':'';
        return '<label class="bs-opt"><input type="checkbox" data-key="'+f.key+'" value="'+o.v+'"'+checked+'> <span>'+lbl+eg+'</span></label>';
      }).join('');
      return ['<div class="bs-pw">','<div class="bs-pill" data-f="'+f.key+'" id="bsp-'+f.key+'">',f.label,' '+CHEVRON,'</div>','<div class="bs-drop" id="bsd-'+f.key+'">','<p class="bs-drop-title">'+f.label+'</p>','<div class="bs-opts'+(f.col===1?' bs-1col':'')+'">'+optsHTML+'</div>','<div class="bs-foot">','<button class="bs-reset" data-f="'+f.key+'">Clear</button>','<button class="bs-apply" data-f="'+f.key+'">Apply</button>','</div>','</div>','</div>'].join('');
    }).join('');
    var sortOptsHTML=SORTS.map(function(s){var sel=s.v===sortKey?' bs-sel':'';return '<div class="bs-sort-opt'+sel+'" data-sort="'+s.v+'">'+s.label+'</div>';}).join('');
    var sortPillHTML=['<div class="bs-pw">','<div class="bs-pill" data-f="sort" id="bsp-sort">','Sort ',CHEVRON,'</div>','<div class="bs-drop" id="bsd-sort">','<p class="bs-drop-title">Sort by</p>','<div class="bs-opts bs-1col">'+sortOptsHTML+'</div>','<div class="bs-foot">','<button class="bs-reset" data-f="sort">Clear sort</button>','</div>','</div>','</div>'].join('');
    // Pill row: `Clear`/`all` (two lines, only while something is active), then the scope/shopper chips, then the pills.
    // Meta row: `{N} Bestest listings` left; zip-pill.js adds `📍 {City}` on the right. Nothing else.
    return ['<div class="bs-bar" id="bs-bar">','<div class="bs-pills">','<button class="bs-clearall" id="bs-clearall" type="button" aria-label="Clear all filters">'+(BAR_V2>1?'Clear all':'Clear<br>all')+'</button>','<span class="bs-chips" id="bs-chips"></span>'+pillsHTML+sortPillHTML+'</div>','<div class="bs-meta">','<span class="bs-count" id="bs-count"></span>','</div>','</div>'].join('');
  }
  function refilterPreservingState(){
    hasActiveQuery=isQueryActive();
    var bodyVals=expandFilterValues(getFilterByKey('body_style'),state.body_style);
    var ptVals=expandFilterValues(getFilterByKey('powertrain'),state.powertrain);
    var base=allItems.filter(function(d){
      return matchList(d.make,state.make) && matchList(d.model,state.model) && segMatch(d) && matchList(d.body_type,bodyVals) && matchList(d.powertrain,ptVals) && matchRange(d.price,state.price) && matchRange(d.miles,state.miles) && matchList(d.year,state.year) && matchList(d.certified,state.certified);
    });
    filtered=sortItems(base);
  }
  function matchList(val,list){return !list.length||list.indexOf(val)!==-1;}
  function matchRange(val,ranges){if(!ranges.length)return true;return ranges.some(function(r){var p=r.split('-');return val>=parseInt(p[0])&&val<=parseInt(p[1]);});}
  function haversineMiles(lat1,lng1,lat2,lng2){var R=3958.8,toRad=function(d){return d*Math.PI/180;};var dLat=toRad(lat2-lat1),dLng=toRad(lng2-lng1);var a=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLng/2)*Math.sin(dLng/2);return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));}
  // Distance-sort origin: city centroid on city/combo pages (window.BS_CITY), else the
  // visitor's resolved zip lat/lng from distance.js. null ⇒ fall back to default order.
  function getSortOrigin(){
    if(window.BS_CITY&&typeof window.BS_CITY.lat==='number'&&typeof window.BS_CITY.lng==='number')return {lat:window.BS_CITY.lat,lng:window.BS_CITY.lng};
    if(window.BestestDistance&&typeof window.BestestDistance.getUserLatLng==='function'){var u=window.BestestDistance.getUserLatLng();if(u&&typeof u.lat==='number'&&typeof u.lng==='number')return u;}
    return null;
  }
  function defaultSort(pairs){var useServer=SERVER_COUNT>0&&!isQueryActive();pairs.sort(function(a,b){if(useServer){var ra=SERVER_RANK[a.data.href],rb=SERVER_RANK[b.data.href],ia=ra!==undefined,ib=rb!==undefined;if(ia&&ib)return ra-rb;if(ia!==ib)return ia?-1:1;}var aRich=a.data.photoCount>=15?1:0;var bRich=b.data.photoCount>=15?1:0;if(aRich!==bRich)return bRich-aRich;return b.data.photosModifiedTime-a.data.photosModifiedTime;});}
  var HUB_DEALER_CAP=3;
  function diversifyByDealer(pairs){var top=typeof PER_PAGE==='number'?PER_PAGE:24,picked=[],rest=[],n={};pairs.forEach(function(p){var k=String(p.data.dealer||'').toLowerCase();if(picked.length<top&&(n[k]||0)<HUB_DEALER_CAP){n[k]=(n[k]||0)+1;picked.push(p);}else rest.push(p);});return picked.concat(rest);}
  function sortItems(items){
    var pairs=items.map(function(rec){return {item:rec,data:rec};});
    if(sortKey==='distance-asc'){
      var origin=getSortOrigin();
      // On a city/combo page, listings physically IN the page's city rank first
      // (then by distance), so the city's own dealers lead page 1.
      var cityName=(window.BS_CITY&&window.BS_CITY.name)?String(window.BS_CITY.name).toLowerCase():null;
      if(origin){
        pairs.forEach(function(p){var d=p.data;p._dist=(d.lat!=null&&d.lng!=null)?haversineMiles(origin.lat,origin.lng,d.lat,d.lng):Infinity;p._inCity=(cityName&&d.city&&d.city.toLowerCase()===cityName)?0:1;p._noPhoto=d.photoCount>0?0:1;});
        // 12/7, the same comparator as nearest_cars.order (pipeline), so the served cards and this list agree:
        // cars with no photos last, then the city's own dealers, then nearest, then freshest photos, then the URL.
        pairs.sort(function(a,b){if(cityName&&a._noPhoto!==b._noPhoto)return a._noPhoto-b._noPhoto;if(a._inCity!==b._inCity)return a._inCity-b._inCity;if(a._dist!==b._dist)return a._dist-b._dist;if(a.data.photosModifiedTime!==b.data.photosModifiedTime)return b.data.photosModifiedTime-a.data.photosModifiedTime;return a.data.href<b.data.href?-1:(a.data.href>b.data.href?1:0);});
        // A city hub (a city page with no make, model, type or price scope) leads with at most HUB_DEALER_CAP cars
        // per dealer in its first PER_PAGE, so one big store cannot fill page 1 (nearest_cars.diversify).
        if(cityName&&!isScoped()&&!NATIVE_SEGMENT&&!isQueryActive())pairs=diversifyByDealer(pairs);
        return pairs.map(function(p){return p.item;});
      }
      defaultSort(pairs);
      return pairs.map(function(p){return p.item;});
    }
    if(sortKey){
      pairs.sort(function(a,b){
        switch(sortKey){
          case 'price-asc': return a.data.price-b.data.price;
          case 'price-desc': return b.data.price-a.data.price;
          case 'year-desc': return b.data.yearNum-a.data.yearNum;
          case 'year-asc': return a.data.yearNum-b.data.yearNum;
          case 'miles-asc': return a.data.miles-b.data.miles;
          default: return 0;
        }
      });
    } else {
      defaultSort(pairs);
    }
    return pairs.map(function(p){return p.item;});
  }
  function isQueryActive(){for(var i=0;i<FILTERS.length;i++){if(IS_SRP&&FILTERS[i].key==='segment')continue;if(state[FILTERS[i].key].length)return true;}return false;}
  function applyFilters(){if(isScoped()&&!scopeIntact()){leaveForParent();return;}refilterPreservingState();state.page=1;state.shown=MOBILE_PER_PAGE;syncStateToURL();render();}
  function computeAvailability(targetFilterKey){
    var bodyValsForFilter=targetFilterKey==='body_style'?[]:expandFilterValues(getFilterByKey('body_style'),state.body_style);
    var ptValsForFilter=targetFilterKey==='powertrain'?[]:expandFilterValues(getFilterByKey('powertrain'),state.powertrain);
    var base=allItems.filter(function(d){
      var modelConstraint=(targetFilterKey==='make'||targetFilterKey==='model')?true:matchList(d.model,state.model);
      return (targetFilterKey==='make'||matchList(d.make,state.make)) && modelConstraint && (targetFilterKey==='segment'||segMatch(d)) && (targetFilterKey==='body_style'||matchList(d.body_type,bodyValsForFilter)) && (targetFilterKey==='powertrain'||matchList(d.powertrain,ptValsForFilter)) && (targetFilterKey==='price'||matchRange(d.price,state.price)) && (targetFilterKey==='miles'||matchRange(d.miles,state.miles)) && (targetFilterKey==='year'||matchList(d.year,state.year)) && (targetFilterKey==='certified'||matchList(d.certified,state.certified));
    });
    var filter=getFilterByKey(targetFilterKey);
    if(!filter)return {};
    var optsToCheck=filter.opts;
    if(targetFilterKey==='model')optsToCheck=computeVisibleModels().map(function(m){return {v:m};});
    var availability={};
    optsToCheck.forEach(function(opt){
      var hit=false;
      var matchVals=opt.match||[opt.v];
      for(var j=0;j<base.length;j++){
        var d=base[j];
        if(filter.range){
          var p=opt.v.split('-'), lo=parseInt(p[0]), hi=parseInt(p[1]);
          var val=targetFilterKey==='price'?d.price:d.miles;
          if(val>=lo&&val<=hi){hit=true;break;}
        } else {
          var val=targetFilterKey==='make'?d.make:targetFilterKey==='model'?d.model:targetFilterKey==='segment'?d.segment:targetFilterKey==='body_style'?d.body_type:targetFilterKey==='powertrain'?d.powertrain:targetFilterKey==='year'?d.year:targetFilterKey==='certified'?d.certified:null;
          if(opt.pt){if(opt.pt.indexOf(d.powertrain)!==-1){hit=true;break;}}
          else if(matchVals.indexOf(val)!==-1){hit=true;break;}
        }
      }
      availability[opt.v]=hit;
    });
    return availability;
  }
  function computeVisibleModels(){if(!state.make.length)return [];var seen={},out=[];state.make.forEach(function(make){var models=MODELS_BY_MAKE[make]||[];models.forEach(function(m){if(!seen[m]){seen[m]=true;out.push(m);}});});out.sort();return out;}
  function buildMakeDropdownContent(){var drop=document.getElementById('bsd-make');if(!drop)return;var optsContainer=drop.querySelector('.bs-opts');if(!optsContainer)return;optsContainer.querySelectorAll('input').forEach(function(cb){cb.checked=state.make.indexOf(cb.value)!==-1;});}
  function buildModelDropdownContent(){
    var drop=document.getElementById('bsd-model');if(!drop)return;var optsContainer=drop.querySelector('.bs-opts');if(!optsContainer)return;
    if(!state.make.length){optsContainer.innerHTML='<div class="bs-empty-msg">Choose a make first to filter by model.</div>';return;}
    var makesSorted=state.make.slice().sort(), html='';
    makesSorted.forEach(function(make){
      var models=(MODELS_BY_MAKE[make]||[]).slice().sort();
      if(!models.length)return;
      if(makesSorted.length>1)html+='<div class="bs-model-group">'+make+'</div>';
      models.forEach(function(model){var checked=state.model.indexOf(model)!==-1?' checked':'';html+='<label class="bs-opt"><input type="checkbox" data-key="model" value="'+model+'"'+checked+'> <span>'+model+'</span></label>';});
    });
    optsContainer.innerHTML=html;
  }
  function updateDropdownAvailability(filterKey){if(filterKey==='sort')return;if(IS_SRP&&filterKey==='segment')return;var availability=computeAvailability(filterKey);var drop=document.getElementById('bsd-'+filterKey);if(!drop)return;var filter=getFilterByKey(filterKey);var hideEmpty=filter&&filter.hideEmpty;drop.querySelectorAll('.bs-opt').forEach(function(label){var cb=label.querySelector('input');if(!cb)return;var val=cb.value;var available=availability[val];var show=cb.checked||available;if(hideEmpty){if(show){label.classList.remove('bs-hidden');label.classList.remove('bs-disabled');}else{label.classList.add('bs-hidden');}}else{if(show)label.classList.remove('bs-disabled');else label.classList.add('bs-disabled');}});}
  // Derive Make/Model options from the live feed so the filters show ALL and ONLY
  // nameplates with >=1 live listing. Falls back to the hardcoded MAIN_* lists if the
  // feed is empty/unavailable. Broad /used-cars only — segment SRPs filter models via
  // the chip row, not these pills.
  function deriveFromFeed(){
    var mk={},mbm={};
    allItems.forEach(function(d){if(!d.make)return;mk[d.make]=true;if(d.model){(mbm[d.make]=mbm[d.make]||{})[d.model]=true;}});
    var makes=Object.keys(mk).sort(),modelsByMake={};
    makes.forEach(function(m){modelsByMake[m]=Object.keys(mbm[m]||{}).sort();});
    return {makes:makes,modelsByMake:modelsByMake};
  }
  function applyDynamicMakeModel(){
    if(IS_SRP&&!V3)return;
    var d=deriveFromFeed();
    if(!d.makes.length)return; // keep hardcoded fallback when the feed didn't load
    MODELS_BY_MAKE=d.modelsByMake;
    ALL_MODELS=(function(){var s={};d.makes.forEach(function(m){d.modelsByMake[m].forEach(function(x){s[x]=true;});});return Object.keys(s);})();
    MAKES_BY_MODEL=(function(){var map={};d.makes.forEach(function(m){d.modelsByMake[m].forEach(function(x){(map[x]=map[x]||[]).push(m);});});return map;})();
    var mf=getFilterByKey('make');if(mf)mf.opts=d.makes.map(function(v){return {v:v};});
    var drop=document.getElementById('bsd-make');
    if(drop){var oc=drop.querySelector('.bs-opts');if(oc)oc.innerHTML=d.makes.map(function(m){var c=state.make.indexOf(m)!==-1?' checked':'';return '<label class="bs-opt"><input type="checkbox" data-key="make" value="'+escAttr(m)+'"'+c+'> <span>'+escHtml(m)+'</span></label>';}).join('');}
  }
  // ── Feed load ───────────────────────────────────────────────────────────────
  function readFeedCache(){try{var raw=sessionStorage.getItem(FEED_CACHE_KEY);if(!raw)return null;var p=JSON.parse(raw);if(!p||!p.timestamp||!p.records)return null;if(Date.now()-p.timestamp>CACHE_TTL_MS){sessionStorage.removeItem(FEED_CACHE_KEY);return null;}return p.records;}catch(e){return null;}}
  function writeFeedCache(records){try{sessionStorage.setItem(FEED_CACHE_KEY,JSON.stringify({timestamp:Date.now(),records:records}));}catch(e){}}
  function loadFeed(attempt){
    attempt=attempt||1;
    var cached=readFeedCache();
    if(cached){onFeed(cached);return;}
    showProgress();
    fetch(FEED_URL,{credentials:'omit'}).then(function(r){if(!r.ok)throw new Error('feed '+r.status);return r.json();}).then(function(records){
      if(!Array.isArray(records)||!records.length)throw new Error('empty feed');
      writeFeedCache(records);
      onFeed(records);
    }).catch(function(){
      // One retry, then give up. Giving up must NOT call fullReady(): with no items, render() would set the
      // grid to '' and the counter to "0 Bestest listings" (12/1). feedReady stays false, so render() keeps
      // returning early and the server-rendered cards stay as the page; filters and sort just don't run.
      if(attempt<2){setTimeout(function(){loadFeed(attempt+1);},2000);return;}
      feedFailed=true;
      hideProgress();
      if(window.console&&console.warn)console.warn('Bestest: inventory feed unavailable; showing the server-rendered cards.');
    });
  }
  function onFeed(records){
    allItems=records.map(mapRecord);
    applyDynamicMakeModel();
    loadComplete=true;
    hideProgress();
    fullReady();
  }
  var feedReady=false, feedFailed=false;
  function fullReady(){feedReady=true;refilterPreservingState();render();}
  function ensureProgressEl(){var el=document.getElementById('bs-progress');if(el)return el;el=document.createElement('div');el.id='bs-progress';el.className='bs-progress bs-indeterminate';el.innerHTML='<div class="bs-progress-fill" id="bs-progress-fill"></div>';document.body.appendChild(el);return el;}
  function showProgress(){var el=ensureProgressEl();el.offsetHeight;el.classList.add('bs-show');}
  function hideProgress(){var el=document.getElementById('bs-progress');if(!el)return;el.classList.remove('bs-show');}
  function inject(){
    var dynList=getInventoryList();
    if(!dynList)return;
    if(document.getElementById('bs-bar'))return;
    resolveModeFromWindow();
    PER_PAGE=24;MOBILE_PER_PAGE=PER_PAGE;
    state.shown=MOBILE_PER_PAGE;
    readURLParams();
    if(navType()==='back_forward'){
      pendingReturn=readReturn();
      if(pendingReturn){
        state.shown=Math.max(MOBILE_PER_PAGE,parseInt(pendingReturn.shown,10)||MOBILE_PER_PAGE);
        state.page=Math.max(1,parseInt(pendingReturn.page,10)||1);
        try{window.history.scrollRestoration='manual';}catch(e){}
      }
    } else clearReturn();
    if(V3)setupMode3();
    dynList.insertAdjacentHTML('beforebegin',V3?buildHTML3():buildHTML());
    if(V3)setup3();
    setup();
    urlSyncReady=true;
    loadFeed();
  }
  function render(){
    var mobile=window.innerWidth<768, container=getInventoryGrid();
    if(!container)return;
    if(!feedReady)return; // keep server-rendered cards until the feed is in
    var visible;
    if(mobile)visible=filtered.slice(0,state.shown);
    else {if((state.page-1)*PER_PAGE>=filtered.length)state.page=1;var s=(state.page-1)*PER_PAGE;visible=filtered.slice(s,s+PER_PAGE);}
    var keep=false, from=appendFrom;appendFrom=-1;
    // First render only, page 1, the page's own default sort (city pages: nearest to the city centre, which is the
    // order the template's list is already in): keep the server cards when they are exactly this page. The card-by-card
    // href check is the guard, so a shared link with filters or a different sort still renders fresh (11/14).
    if(firstRender&&sortKey===defaultSortKey&&state.page===1&&visible.length){
      var server=container.querySelectorAll('.w-dyn-item');
      if(server.length>=visible.length){keep=true;for(var k=0;k<visible.length;k++){if(cardHref(server[k])!==visible[k].href){keep=false;break;}}}
      if(keep)for(var x=server.length-1;x>=visible.length;x--)server[x].parentNode.removeChild(server[x]);
    }
    firstRender=false;
    // "More" on a phone appends the new cards; everything already on screen stays as it is.
    var append=!keep&&mobile&&from>0&&from<visible.length&&container.querySelectorAll('.w-dyn-item').length===from;
    if(append){
      var more='';
      for(var a=from;a<visible.length;a++)more+=cardHTML(visible[a]);
      container.insertAdjacentHTML('beforeend',more);
    } else if(!keep){
      var html='';
      for(var i=0;i<visible.length;i++)html+=cardHTML(visible[i]);
      container.innerHTML=html;
    }
    document.documentElement.classList.add('bs-srp-ready');
    var cards=container.querySelectorAll('.w-dyn-item');
    // First visible card image is the LCP candidate; eager-load + boost priority.
    // Re-applied every render since filter/sort changes which card is first.
    for(var j=0;j<cards.length;j++){var img=cards[j].querySelector('.listing-image');if(img){if(j===0){img.loading='eager';img.setAttribute('fetchpriority','high');}else{img.loading='lazy';img.removeAttribute('fetchpriority');}}}
    makeCardsClickable(cards);
    decorateProof(cards);
    decorateEV(cards);
    decorateCert(cards);
    if(window.BestestDistance&&typeof window.BestestDistance.refresh==='function')window.BestestDistance.refresh();
    updateCount();updatePills();renderPag(mobile);
    try{document.dispatchEvent(new CustomEvent('bestest:render'));}catch(e){}   // bsx-band re-syncs its model chips
    injectItemListSchema(visible);
    if(pendingReturn){var back=pendingReturn;pendingReturn=null;restorePlace(back);}
  }
  // ItemList JSON-LD for the rendered page of results. The SRP is client-rendered,
  // so schema injected here is exactly what Google's renderer indexes; refreshed on
  // every render so it tracks the visible filter/sort/page state.
  // 11/14: the page's own HTML now carries the card list (microdata on segment SRPs and /used-cars, the city pages'
  // JSON-LD from local_page_meta.py), so a second, runtime ItemList only competes with it. Skip when one is there.
  function hasStaticItemList(){
    if(document.querySelector('[itemtype="https://schema.org/ItemList"]'))return true;
    var s=document.querySelectorAll('script[type="application/ld+json"]:not(#bs-itemlist-schema)');
    for(var i=0;i<s.length;i++){if(/"@type"\s*:\s*"ItemList"/.test(s[i].textContent||''))return true;}
    return false;
  }
  function injectItemListSchema(visible){
    try{
      if(hasStaticItemList()){var old=document.getElementById('bs-itemlist-schema');if(old)old.remove();return;}
      var items=[];
      for(var i=0;i<visible.length;i++){
        items.push({'@type':'ListItem','position':i+1,'name':visible[i].title,'url':location.origin+visible[i].href});
      }
      var el=document.getElementById('bs-itemlist-schema');
      if(!el){el=document.createElement('script');el.type='application/ld+json';el.id='bs-itemlist-schema';document.head.appendChild(el);}
      el.textContent=JSON.stringify({'@context':'https://schema.org','@type':'ItemList','numberOfItems':items.length,'itemListElement':items});
    }catch(e){}
  }
  function makeCardsClickable(items){Array.prototype.forEach.call(items,function(item){if(item.dataset.bsClickable)return;var link=item.querySelector('a');var href=link&&link.getAttribute('href');if(!href)return;item.dataset.bsClickable='1';item.style.cursor='pointer';item.addEventListener('click',function(e){if(e.target.closest('a, button'))return;e.preventDefault();e.stopPropagation();window.location.href=href;},true);});}
  function renderPag(mobile){
    var old=document.getElementById('bs-pag');if(old)old.remove();
    var oldMore=document.getElementById('bs-more');if(oldMore)oldMore.remove();
    if(moreObserver){moreObserver.disconnect();moreObserver=null;}
    var anchor=getInventoryList();if(!anchor)return;
    if(mobile){
      if(state.shown<filtered.length){
        var btn=document.createElement('button');btn.id='bs-more';btn.className='bs-more';
        var remaining=filtered.length-state.shown;
        btn.textContent='Show '+Math.min(remaining,MOBILE_PER_PAGE)+' more';
        btn.onclick=loadMore;
        anchor.after(btn);
        watchMore();
      }
      return;
    }
    var total=Math.ceil(filtered.length/PER_PAGE);
    if(total<=1)return;
    var pag=document.createElement('div');pag.id='bs-pag';pag.className='bs-pag';
    function pb(label,page,disabled,active,ellipsis){
      var b=document.createElement('button');
      b.className='bs-pbtn'+(active?' bs-cur':'')+(ellipsis?' bs-ellipsis':'');
      b.innerHTML=label;b.disabled=!!disabled;
      if(!disabled&&!ellipsis)b.onclick=function(){state.page=page;render();scrollUp();};
      return b;
    }
    pag.appendChild(pb('&#8592; Prev',state.page-1,state.page===1));
    var s=Math.max(1,state.page-2), e=Math.min(total,s+4);
    if(e-s<4)s=Math.max(1,e-4);
    if(s>1){pag.appendChild(pb('1',1,false,state.page===1));if(s>2)pag.appendChild(pb('...',0,true,false,true));}
    for(var i=s;i<=e;i++)pag.appendChild(pb(i,i,false,i===state.page));
    if(e<total){if(e<total-1)pag.appendChild(pb('...',0,true,false,true));pag.appendChild(pb(total,total,false,state.page===total));}
    pag.appendChild(pb('Next &#8594;',state.page+1,state.page===total));
    anchor.after(pag);
  }
  function scrollUp(){var bar=document.getElementById('bs-bar');if(bar){var top=bar.getBoundingClientRect().top+window.pageYOffset;window.scrollTo(0,top);}}
  function fmt(n){return n.toLocaleString('en-US');}
  function updateCount(){
    var el=document.getElementById('bs-count');if(!el)return;
    if(!loadComplete){el.classList.remove('bs-ready');el.textContent='';}
    else {el.textContent=fmt(filtered.length)+(V3&&filtered.length===1?' Bestest listing':' Bestest listings');el.classList.add('bs-ready');}
    var ca=document.getElementById('bs-clearall');
    if(ca&&!V3){var active=isQueryActive();active?ca.classList.add('bs-vis'):ca.classList.remove('bs-vis');}
  }
  // Chips (scope + shopper picks). Segment SRPs filter models in the band, so no make/model chips there.
  function renderChips(){
    var box=document.getElementById('bs-chips');if(!box)return;
    var html='';
    chipKeys().forEach(function(k){var f=getFilterByKey(k);if(!f||IS_SRP&&(k==='segment'||k==='make'||k==='model'||k==='body_style'))return;(state[k]||[]).forEach(function(v){html+='<button type="button" class="bs-chip" data-f="'+escAttr(k)+'" data-v="'+escAttr(v)+'" aria-label="Remove '+escAttr(optLabel(f,v))+'">'+escHtml(optLabel(f,v))+' <span class="bs-chip-x" aria-hidden="true">✕</span></button>';});});
    box.innerHTML=html;
  }
  function removeChip(k,v){
    if(isScoped()&&inScope(k,v)){var rest=state[k].filter(function(x){return x!==v;});state[k]=rest;if(k==='make')state.model=state.model.filter(function(m){var parents=MAKES_BY_MODEL[m]||[];return parents.some(function(mk){return state.make.indexOf(mk)!==-1;});});leaveForParent();return;}
    state[k]=state[k].filter(function(x){return x!==v;});
    if(k==='make'&&state.model.length){state.model=state.model.filter(function(m){var parents=MAKES_BY_MODEL[m]||[];if(!state.make.length)return false;return parents.some(function(mk){return state.make.indexOf(mk)!==-1;});});}
    document.querySelectorAll('#bsd-'+k+' input').forEach(function(cb){cb.checked=state[k].indexOf(cb.value)!==-1;});
    applyFilters();
  }
  function updatePills(){
    if(V3){updatePills3();return;}
    renderChips();
    var ck=chipKeys();
    FILTERS.forEach(function(f){
      var pill=document.getElementById('bsp-'+f.key);if(!pill)return;
      if(BAR_V2&&f.key==='certified'){updateCertButton();return;}
      var n=state[f.key].length;
      var pw=pill.closest('.bs-pw');if(pw)pw.classList.toggle('bs-hidden',ck.indexOf(f.key)!==-1&&n>0);   // its chip is up: no 'Make · Toyota' duplicate
      pill.classList.toggle('bs-active',n>0);
      var tn=pill.firstChild;
      if(tn&&tn.nodeType===3)tn.textContent=(n===0||f.opts.length===1)?f.label+' ':n===1?f.label+' · '+optLabel(f,state[f.key][0])+' ':f.label+' · '+n+' ';
    });
    var sortPill=document.getElementById('bsp-sort');
    if(sortPill){
      sortPill.classList.toggle('bs-active',!!sortKey);
      var tn=sortPill.firstChild;
      if(tn&&tn.nodeType===3){var found=null;for(var i=0;i<SORTS.length;i++){if(SORTS[i].v===sortKey){found=SORTS[i];break;}}tn.textContent=found?'Sort · '+found.short+' ':'Sort ';}
    }
  }
  function positionDrop(drop,pill){
    var rect=pill.getBoundingClientRect(), left=rect.left;
    if(BAR_V2>1&&drop.offsetWidth)left=Math.max(12,Math.min(left,document.documentElement.clientWidth-drop.offsetWidth-12));
    drop.style.top=rect.bottom+6+'px';drop.style.left=left+'px';
  }
  function setup(){
    document.addEventListener('mousedown',function(e){
      if(e.isTrusted===false)return;
      if(V3){if(e.target.closest('.bs-panel'))return;if(press3(e)){e.stopImmediatePropagation();return;}}
      var pill=e.target.closest('.bs-pill'), sortOpt=e.target.closest('.bs-sort-opt'), apply=e.target.closest('.bs-apply'), reset=e.target.closest('.bs-reset'), clearall=e.target.closest('#bs-clearall'), chip=e.target.closest('.bs-chip'), inBar=e.target.closest('.bs-bar');
      if(chip){e.stopImmediatePropagation();e.preventDefault();bsLock=false;closeAll(true);removeChip(chip.dataset.f,chip.dataset.v);return;}
      if(pill){
        e.stopImmediatePropagation();
        var f=pill.dataset.f;
        if(BAR_V2&&f==='certified'){e.preventDefault();toggleCert();return;}
        var drop=document.getElementById('bsd-'+f);
        var wasOpen=drop.classList.contains('bs-open');
        closeAll(true);
        if(!wasOpen){
          if(f==='make')buildMakeDropdownContent();
          if(f==='model')buildModelDropdownContent();
          if(f!=='sort')updateDropdownAvailability(f);
          drop.classList.add('bs-open');positionDrop(drop,pill);bsLock=true;
          setTimeout(function(){bsLock=false;},300);
        }
        return;
      }
      if(sortOpt){
        e.stopImmediatePropagation();bsLock=false;sortKey=sortOpt.dataset.sort;
        document.querySelectorAll('.bs-sort-opt').forEach(function(el){el.classList.toggle('bs-sel',el.dataset.sort===sortKey);});
        closeAll(true);applyFilters();return;
      }
      if(apply){
        e.stopImmediatePropagation();bsLock=false;
        var f=apply.dataset.f;
        var checked=Array.from(document.querySelectorAll('#bsd-'+f+' input:checked')).map(function(cb){return cb.value;});
        if(f==='segment'){var target=resolveSegmentNavigation(checked);if(target===null){closeAll(true);return;}window.location.href=target;return;}
        state[f]=checked;
        if(f==='make'&&state.model.length){state.model=state.model.filter(function(m){var parents=MAKES_BY_MODEL[m]||[];if(!state.make.length)return false;return parents.some(function(mk){return state.make.indexOf(mk)!==-1;});});}
        if(f==='model'&&state.model.length){state.model.forEach(function(m){var parents=MAKES_BY_MODEL[m]||[];parents.forEach(function(mk){if(state.make.indexOf(mk)===-1)state.make.push(mk);});});}
        closeAll(true);applyFilters();return;
      }
      if(reset){
        e.stopImmediatePropagation();bsLock=false;
        var f=reset.dataset.f;
        if(f==='sort'){sortKey='';document.querySelectorAll('.bs-sort-opt').forEach(function(el){el.classList.remove('bs-sel');});closeAll(true);applyFilters();}
        else if(f==='segment'){document.querySelectorAll('#bsd-segment input').forEach(function(cb){cb.checked=false;});}
        else {document.querySelectorAll('#bsd-'+f+' input').forEach(function(cb){cb.checked=false;});state[f]=[];closeAll(true);applyFilters();}
        return;
      }
      if(clearall){
        e.stopImmediatePropagation();bsLock=false;
        if(isScoped()){window.location.href=parentPath();return;}   // scoped landing page: up to the parent, clean
        FILTERS.forEach(function(f){if(IS_SRP&&f.key==='segment')return;state[f.key]=[];document.querySelectorAll('#bsd-'+f.key+' input').forEach(function(cb){cb.checked=false;});});
        closeAll(true);applyFilters();return;   // sort is left alone: it is a sort, not a filter
      }
      if(inBar)return;
      closeAll();
    },true);
    // Keyboard on the Certified button (the mouse goes through mousedown above, like the rest of the bar).
    if(BAR_V2&&!V3)document.addEventListener('click',function(e){if(e.detail===0&&e.target.closest&&e.target.closest('#bsp-certified')){e.stopImmediatePropagation();toggleCert();}},true);
    window.addEventListener('popstate',function(){readURLParams();syncCheckboxesToState();refilterPreservingState();state.page=1;state.shown=MOBILE_PER_PAGE;render();});
    window.addEventListener('scroll',function(){var openDrop=document.querySelector('.bs-drop.bs-open');if(!openDrop)return;var f=openDrop.id.replace('bsd-','');var pill=document.getElementById('bsp-'+f);if(pill)positionDrop(openDrop,pill);},true);
    // A phone's address bar showing or hiding fires resize with the same width: nothing to re-lay-out.
    window.addEventListener('resize',function(){if(window.innerWidth===lastWidth)return;lastWidth=window.innerWidth;closeAll(true);render();});
    window.addEventListener('scroll',function once(){userScrolled=true;window.removeEventListener('scroll',once);watchMore();},{passive:true});
    document.addEventListener('click',function(e){
      var grid=getInventoryGrid(), card=e.target&&e.target.closest?e.target.closest('.w-dyn-item'):null;
      if(!grid||!card||!grid.contains(card))return;
      var href=cardHref(card);if(href)saveReturn(href,card.getBoundingClientRect().top);
    },true);
  }
  function closeAll(force){if(!force&&bsLock)return;document.querySelectorAll('.bs-drop').forEach(function(d){d.classList.remove('bs-open');});if(V3)document.querySelectorAll('.bs-pill[aria-expanded="true"]').forEach(function(p){p.setAttribute('aria-expanded','false');});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inject); else setTimeout(inject,300);
  window.Bestest={state:state,applyFilters:applyFilters,getAllItems:function(){return allItems;},getData:getData,isReady:function(){return feedReady;},onReady:function(cb){if(feedReady)cb(); else {var iv=setInterval(function(){if(feedReady){clearInterval(iv);cb();}else if(feedFailed)clearInterval(iv);},100);}}};
  // distance.js calls this once the visitor's zip lat/lng resolves; re-sort if nearest-first
  // is active off the user's location (city pages use BS_CITY and don't need this).
  window.__bsOnUserLatLng=function(){if(sortKey==='distance-asc'&&!(window.BS_CITY&&typeof window.BS_CITY.lat==='number')){refilterPreservingState();render();}};
})();
