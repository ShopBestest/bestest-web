/* Bestest VDP script (pattern B). Moved out of the VDP template embeds on 2026-10-24:
   crumb, photo slider, Part A markup, Part B v12.1 and the slug fixup.
   Original code: js/vdp.original.js. Phase 1 changes, nothing else:
   - runs on DOMContentLoaded instead of window load
   - slider photos go through Cloudinary (w_1200), first slide eager, raw URL on error
   - lucide pinned to an exact version (10/25: replaced by 5 inline SVGs, SPEC_ICONS)
   - reads the #bst-vdp-data JSON block when present, else today's data divs
   - builds the similar-cars + brand markup when the Part A embed is gone
   Skips itself while the old inline Part B is still on the page (no double run).
   Phase 3 (10/24), every VDP: rail est. mi/yr on the Jan 1 basis (miles_basis.py), slide 1
   fetchpriority=high, html.bst-vdp-ready once built (vdp.css layout-shift guards).
   Phase 3, test slugs only: the mock v13 modules from the vdp/1 block (see "Pattern B modules").
   Phase 4 (10/24): keeps the template's server-rendered slide 1 (img[data-bst-hero]) instead of rebuilding it. */
(function () {
  if (window.__bstVdp) return;
  window.__bstVdp = true;
  var inlineStillThere = [].some.call(document.scripts, function (s) {
    return !s.src && s.text.indexOf('function buildRightRail') > -1;
  });
  if (inlineStillThere && !window.BS_VDP_FORCE) return;

  /* lucide@1.61.0 (ISC), the 5 spec-strip icons inlined so the 107 KB library isn't loaded. */
  var SPEC_ICONS = {
    Paintbrush: '<path d="m14.622 17.897-10.68-2.913"/><path d="M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z"/><path d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15"/>',
    SwatchBook: '<path d="M11 17a4 4 0 0 1-8 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Z"/><path d="M16.7 13H19a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7"/><path d="M 7 17h.01"/><path d="m11 8 2.3-2.3a2.4 2.4 0 0 1 3.404.004L18.6 7.6a2.4 2.4 0 0 1 .026 3.434L9.9 19.8"/>',
    Zap: '<path d="M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z"/>',
    Fuel: '<path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5"/><path d="M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16"/><path d="M2 21h13"/><path d="M3 9h11"/>',
    Cog: '<path d="M11 10.27 7 3.34"/><path d="m11 13.73-4 6.93"/><path d="M12 22v-2"/><path d="M12 2v2"/><path d="M14 12h8"/><path d="m17 20.66-1-1.73"/><path d="m17 3.34-1 1.73"/><path d="M2 12h2"/><path d="m20.66 17-1.73-1"/><path d="m20.66 7-1.73 1"/><path d="m3.34 17 1.73-1"/><path d="m3.34 7 1.73 1"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="8"/>'
  };
  var CLD = 'https://res.cloudinary.com/dkhd5molz/image/fetch/';
  var SLIDE_TX = 'w_1200,c_limit,f_webp,q_auto';

  /* 2027-01-02 (Jason: "Turn it on"): gallery photos 6+ straight from the dealer's image host. The nightly purge keeps
     only photos 1-5 (purge_cloudinary_fetched.py KEEP_PHOTOS), so each later photo a shopper opens costs a paid
     Cloudinary re-fetch. Only hosts that served our page a right-sized photo in the 1/2 test are listed; any other host,
     and any direct photo that fails, uses Cloudinary. GALLERY_DIRECT = false is the off switch;
     ?bstgal=direct still previews it on one page when off. */
  var GALLERY_DIRECT = true;
  var DIRECT_FROM = 5; // zero-based: the sixth photo
  var DIRECT_HOSTS = ['vehicle-images.carscommerce.inc',
    'pictures.dealer.com',
    'vehicle-images.driveway.com',
    'assets.cai-media-management.com',
    'static.autonation.com',
    'prod.pro-motionpix.com',
    'cdn.getauto.com',
    'images.autojini.net',
    'images.finder.porsche.com',
    'www.hardinbuickgmc.com',
    'www.infinitioftustin.com'];
  var galleryDirect = GALLERY_DIRECT || /[?&]bstgal=direct(&|$)/.test(window.location.search);
  function directHost(url) {
    var m = /^https:\/\/([^\/?#]+)/i.exec(url || '');
    return !!m && DIRECT_HOSTS.indexOf(m[1].toLowerCase()) > -1;
  }

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  function cld(url, tx) {
    if (!url || url.indexOf(CLD) === 0) return url;
    return CLD + tx + '/' + url;
  }

  /* ── Data block (vdp/1): <script type="application/json" id="bst-vdp-data"> ── */
  var _blk;
  function readBlock() {
    if (_blk !== undefined) return _blk;
    _blk = null;
    var el = document.getElementById('bst-vdp-data');
    if (!el) return _blk;
    var raw = el.textContent || '';
    try { _blk = JSON.parse(raw); }
    catch (e) {
      // a bound field may arrive entity-escaped; decode once and retry
      try { var t = document.createElement('textarea'); t.innerHTML = raw; _blk = JSON.parse(t.value); }
      catch (e2) { _blk = null; }
    }
    if (_blk && _blk.schema !== 'vdp/1') _blk = null;
    return _blk;
  }
  function blockToData(b) {
    var l = b.listing || {}, dl = b.dealer || {};
    return {
      vin: l.vin || '', model: l.model || '', make: l.make || '', year: String(l.year || ''),
      trim: l.trim || '', price: +l.price || 0, miles: +l.miles || 0,
      segment: l.segment || '', bodyType: l.body_type || '', drivetrain: l.drivetrain || '',
      powertrain: l.powertrain || '', engine: l.engine || '', fuelType: l.fuel_type || '',
      cityMpg: String(l.city_mpg || ''), hwyMpg: String(l.hwy_mpg || ''), seating: String(l.seating || ''),
      extColor: l.ext_color || '', intColor: l.int_color || '', transmission: l.transmission || '',
      dealerName: dl.name || '', dealerCity: dl.city || '',
      dealerLat: dl.lat != null ? String(dl.lat) : '', dealerLng: dl.lng != null ? String(dl.lng) : '',
      dealerPhone: dl.phone || '', dealerEmail: dl.email || '', stockNo: l.stock_no || '',
      isCertified: l.certified ? 'true' : 'false', vdpUrl: l.dealer_vdp_url || '',
      heroImage: l.hero_image_url || '',
      variantModel: l.variant_model || '', variantTrim: l.variant_trim || '',
      milesPerYear: +l.miles_per_year || 0
    };
  }
  function getPhotos() {
    var b = readBlock();
    if (b && b.listing && b.listing.photos && b.listing.photos.length) return b.listing.photos.slice();
    // Webflow binds the pipe-delimited URLs to an attribute (data-images), not page text; textContent = old template.
    var el = document.querySelector('.photo-links');
    var s = el ? (el.getAttribute('data-images') || el.getAttribute('data-photo-links') || el.textContent || '').trim() : '';
    return s ? s.split('|').map(function(u) { return u.trim(); }).filter(Boolean) : [];
  }

  /* ── Part A markup (similar-cars rails + brand module), built only if the embed is gone ── */
  var MARKUP = '<!-- Similar listings (styled output rails — populated by JS from hidden Collection Lists) -->\n' +
    '<div class="bst-similar-wrap" style="font-family:\'Montserrat\',sans-serif;max-width:1400px;margin:0 auto;padding:0 24px 64px;">\n' +
    '  <div class="bst-similar-row" id="bst-same-model-section" style="margin-bottom:3rem;display:none;">\n' +
    '    <div id="bst-same-model-heading" style="font-size:18px;font-weight:700;color:#111;margin-bottom:1rem;">More like this</div>\n' +
    '    <div id="bst-same-model-row" style="display:flex;gap:1rem;overflow-x:auto;padding-bottom:12px;scrollbar-width:none;"></div>\n' +
    '  </div>\n' +
    '  <div class="bst-similar-row" id="bst-same-segment-section" style="margin-bottom:3rem;display:none;">\n' +
    '    <div id="bst-same-segment-heading" style="font-size:18px;font-weight:700;color:#111;margin-bottom:1rem;">Similar vehicles in this segment</div>\n' +
    '    <div id="bst-same-segment-row" style="display:flex;gap:1rem;overflow-x:auto;padding-bottom:12px;scrollbar-width:none;"></div>\n' +
    '  </div>\n' +
    '</div>\n' +
    '\n' +
    '<!-- Brand module -->\n' +
    '<div class="bst-brand-wrap" style="font-family:\'Montserrat\',sans-serif;max-width:1400px;margin:0 auto;padding:0 24px 64px;">\n' +
    '  <div style="background:#e8f4ea;border-radius:14px;padding:28px 32px;border:0.5px solid rgba(58,125,68,0.15);display:flex;align-items:center;justify-content:space-between;gap:2rem;flex-wrap:wrap;">\n' +
    '    <div>\n' +
    '      <div style="font-size:16px;font-weight:700;color:#1a3d1f;margin-bottom:6px;">New to Bestest?</div>\n' +
    '      <div style="font-size:14px;color:#3d5e41;line-height:1.65;max-width:600px;">Every listing here has been pre-vetted — no problem-prone models, no high-mileage clutter, no independent dealers. Founded by the former head of vehicle reviews &amp; ratings at Kelley Blue Book and Autotrader, Bestest is the only used-car shopping site that\'s already done the research for you.</div>\n' +
    '    </div>\n' +
    '    <a href="/about" style="background:#2d6235;color:#fff;font-family:\'Montserrat\',sans-serif;font-size:14px;font-weight:700;padding:12px 22px;border-radius:8px;text-decoration:none;white-space:nowrap;flex-shrink:0;">How Bestest works →</a>\n' +
    '  </div>\n' +
    '</div>';
  function ensureMarkup() {
    if (document.querySelector('.bst-similar-wrap')) return;
    var anchor = document.querySelector('.bst-hidden-list');
    var box = document.createElement('div');
    box.innerHTML = MARKUP;
    var parent = anchor ? anchor.parentNode : document.querySelector('main') || document.body;
    while (box.firstChild) parent.insertBefore(box.firstChild, anchor || null);
  }

  /* === slug fixup (runs first: may redirect) === */
  (function() {
    var path = window.location.pathname.split('/').filter(Boolean);
    if (path.length < 2) return;
  
    var slugInUrl = path[path.length - 1];
    var prefix = path[path.length - 2];
  
    if (prefix !== 'used' && prefix !== 'active-listings') return;
  
    var isVin = /^[A-HJ-NPR-Z0-9]{17}$/i.test(slugInUrl);
    if (!isVin) return;
  
    var blk = readBlock();
    var dataEl = document.getElementById('bst-vin-data');
    if (!blk && !dataEl) return;
  
    var properSlug = blk ? (blk.listing || {}).slug : dataEl.dataset.vdpSlug;
    if (!properSlug || properSlug === slugInUrl) return;
  
    var newPath = '/used/' + properSlug + window.location.search + window.location.hash;
    window.location.replace(newPath);
  })();

  /* === breadcrumb (2026-11-30): the served crumb seated at the top; "Back to results" after any of our lists ===
     The pipeline serves "OC's Best Used Cars > {class} > {model}" at the top of facts-html (.bst-crumb-served, hidden by
     class until moved, with its BreadcrumbList), so crawlers read the links in the HTML. Here it replaces the template
     crumb's contents; phones hide the first step (vdp-facts.css). A shopper who arrived from one of our list pages
     (any /used-cars page, the /best-used/ model, city and hub pages, an auto center or a dealer page) gets one link,
     "Back to results", which is history.back(), so the list's return-to-place puts them on the car they left
     (srp-engine.js, 11/23). Before 11/30 only a filtered /used-cars search got it. */
  (function () {
    var slot = document.querySelector('.bst-crumb');
    if (!slot) return;
    var served = document.querySelector('.bst-crumb-served');
    if (served) {
      while (slot.firstChild) slot.removeChild(slot.firstChild);
      while (served.firstChild) slot.appendChild(served.firstChild);
      served.parentNode.removeChild(served);
      slot.classList.add('bst-crumb-v2');
    }
    var ref = document.referrer;
    if (!ref) return;                                  // direct / search engines / AI answers → keep the crumb
    var u; try { u = new URL(ref); } catch (e) { return; }
    if (u.origin !== window.location.origin) return;   // off-site → keep the crumb
    var path = u.pathname.replace(/\/$/, '');
    if (!/^\/(used-cars|best-used|auto-centers|dealers)(\/|$)/.test(path)) return;   // not a list page → keep the crumb
    var back = document.createElement('a');
    back.className = 'bst-crumb-link bst-crumb-back';
    back.href = ref;                                   // fallback if history is empty
    back.textContent = '\u2039 Back to results';
    back.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;  // let modified clicks open normally
      e.preventDefault();
      if (typeof gtag === 'function') gtag('event', 'back_link_click', { source: 'breadcrumb_back', list: path.split('/')[1] || 'home' });
      if (window.history.length > 1) window.history.back();   // return to exact scroll/filters
      else window.location.href = ref;
    });
    while (slot.firstChild) slot.removeChild(slot.firstChild);
    slot.appendChild(back);
  })();

  /* === no dealer photos (12/5) ===
     The hero is the "Awaiting dealer photos" card (Airtable hero_image_url_with_fallback + hero_srcset point at
     img/placeholder/ when photo_links is empty). The card is not a photo of the car, so: alt says so, the slider's
     arrows go (one slide), and the Car/Product JSON-LD drops `image` (Google: structured-data images must depict the
     item; the template embed binds hero-image-url and no CMS field is free at the 60-field cap, same as the Offer
     availability patch). Googlebot renders JS; the served listing box also says "Dealer photos not yet posted". */
  var PLACEHOLDER_IMG_RE = /placeholder|picture(?:%20|\s)this|69cd4f0a44ad3dd91397ce5b/i;
  function noDealerPhotos(sliderMask) {
    var hero = sliderMask.querySelector('img[data-bst-hero]');
    if (!hero || !PLACEHOLDER_IMG_RE.test(hero.getAttribute('src') || '')) return;
    var h1 = document.querySelector('h1');
    var name = h1 ? h1.textContent.replace(/\s+/g, ' ').trim().replace(/^Certified /, '') : '';
    hero.alt = 'Dealer photos not yet posted' + (name ? ' for this ' + name : '');
    var slider = sliderMask.closest('.w-slider');
    if (slider) [].forEach.call(slider.querySelectorAll('.w-slider-arrow-left, .w-slider-arrow-right'), function (a) { a.style.display = 'none'; });
    [].forEach.call(document.querySelectorAll('script[type="application/ld+json"]'), function (sc) {
      if (!PLACEHOLDER_IMG_RE.test(sc.textContent)) return;
      var data;
      try { data = JSON.parse(sc.textContent); } catch (e) { return; }
      var changed = false;
      (function strip(n) {
        if (Array.isArray(n)) { n.forEach(strip); return; }
        if (!n || typeof n !== 'object') return;
        if (typeof n.image === 'string' && PLACEHOLDER_IMG_RE.test(n.image)) { delete n.image; changed = true; }
        Object.keys(n).forEach(function (k) { if (n[k] && typeof n[k] === 'object') strip(n[k]); });
      })(data);
      if (changed) sc.textContent = JSON.stringify(data);
    });
  }

  /* === photo slider === */
  onReady(function() {
    var sliderMask = document.querySelector('.slider-3 .w-slider-mask');
    if (!sliderMask) return;
    var urls = getPhotos();
    if (!urls.length) { noDealerPhotos(sliderMask); return; }
    // Phase 4: the template server-renders slide 1 (img[data-bst-hero], srcset from hero-srcset) so
    // the LCP photo is in the HTML. Keep it when it shows photos[0]; build slides 2..n after it.
    var hero = sliderMask.querySelector('img[data-bst-hero]');
    var keepHero = hero && (hero.getAttribute('srcset') || '').indexOf(urls[0].replace(/ /g, '%20')) > -1;
    var heroSlide = keepHero ? hero.closest('.w-slide') : null;
    [].slice.call(sliderMask.children).forEach(function (c) { if (c !== heroSlide) sliderMask.removeChild(c); });
    if (heroSlide) {
      hero.onerror = function () { hero.onerror = null; hero.removeAttribute('srcset'); hero.src = urls[0]; };
      // Already settled before this ran? decode() rejects only for a broken image. naturalWidth
      // can't tell: with a srcset it is density-scaled, so a 0x0 viewport (prerender, hidden
      // panes) reads 0 on a good image.
      if (hero.complete) {
        if (hero.decode) hero.decode().catch(function () { if (hero.onerror) hero.onerror(); });
        else if (!hero.naturalHeight) hero.onerror();
      }
    }
    // Cloudinary credits (10/31): every <img src> here mints and stores a w_1200 copy, and crawlers
    // that render the page load all ~25 slides of every car (7K transformations/day against a
    // ~500/day budget). Slides 2..n therefore get a src only once someone uses the slider.
    var slideImgs = [];
    urls.forEach(function(url, i) {
      if (heroSlide && i === 0) return;
      var slide = document.createElement('div');
      slide.className = 'slide-2 w-slide';
      var img = document.createElement('img');
      img.className = 'image-3';
      img.alt = 'Vehicle photo';
      img.loading = i === 0 ? 'eager' : 'lazy';
      if (i === 0) img.setAttribute('fetchpriority', 'high');
      var first = galleryDirect && i >= DIRECT_FROM && directHost(url) ? url : cld(url, SLIDE_TX);
      var backup = first === url ? cld(url, SLIDE_TX) : url;
      img.onerror = function () { img.onerror = null; if (backup !== first) img.src = backup; };
      if (i === 0) img.src = first;
      else { img.setAttribute('data-bst-src', first); slideImgs.push(img); }
      slide.appendChild(img);
      sliderMask.appendChild(slide);
    });
    var LOOKAHEAD = 2;
    function loadSlides(from) {
      for (var k = from; k < from + LOOKAHEAD + 1 && k < slideImgs.length; k++) {
        var im = slideImgs[k], u = im.getAttribute('data-bst-src');
        if (u) { im.removeAttribute('data-bst-src'); im.src = u; }
      }
    }
    if (slideImgs.length) {
      var sliderEl = sliderMask.closest('.w-slider') || sliderMask.parentNode;
      var allSlides = function () { return [].slice.call(sliderMask.children); };
      // Webflow sets aria-hidden=true on every slide but the shown one (which has no attribute); load it plus the next few.
      var syncToVisible = function () {
        var sl = allSlides(), at = -1;
        for (var k = 0; k < sl.length; k++) if (sl[k].getAttribute('aria-hidden') !== 'true') { at = k; break; }
        // slideImgs[j] sits in slide j+1 (slide 0 is the eager hero)
        if (at >= 0) loadSlides(Math.max(0, at - 1));
      };
      var started = false;
      var start = function () {
        if (started) return;
        started = true;
        loadSlides(0);
        ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(function (ev) { sliderEl.removeEventListener(ev, start, true); });
        new MutationObserver(syncToVisible).observe(sliderMask, { attributes: true, attributeFilter: ['aria-hidden'], subtree: true });
      };
      ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(function (ev) { sliderEl.addEventListener(ev, start, true); });
    }
    window.Webflow && window.Webflow.require && window.Webflow.require('slider') && window.Webflow.require('slider').redraw();
  });

  /* === gallery controls (12/16, Jason: "something similar to cargurus") ===
     A site review asked for better arrows and a photo count. Arrows: light tabs flush to the photo's edges with a
     dark chevron, so they read on white and dark photos alike (the old thin white chevrons vanished on white).
     Count: "3 of 17" pill, bottom right. Share: white circle, top right; the phone's own share sheet where there is
     one (text, email, AirDrop), else copy the link. One photo (or the awaiting-photos card): no arrows, no count.
     Every piece is absolutely placed over the photo, so nothing moves the layout (CLS). Styles carried here, not in
     css/vdp.css: the VDP stylesheet is pasted into the Webflow template head, so a pin bump alone would miss it. */
  onReady(function () {
    var slider = document.querySelector('.slider-3.w-slider') || document.querySelector('.slider-3');
    var mask = slider && slider.querySelector('.w-slider-mask');
    if (!slider || !mask || slider.querySelector('.bst-gal-count')) return;
    if (!document.getElementById('bst-gal-css')) {
      var st = document.createElement('style');
      /* 12/17: hover styles only where a real mouse hovers; on phones a tap left the arrow stuck solid white */
      /* 12/17 (Jason: arrows "a little much"): matched to CarGurus: 44px square, half see-through, no shadow, bigger thinner chevron */
      st.id = 'bst-gal-css';
      st.textContent = '.slider-3 .w-slider-arrow-left,.slider-3 .w-slider-arrow-right{top:50%!important;bottom:auto!important;height:44px!important;width:44px!important;margin:-22px 0 0!important;'
        + 'display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.5)!important;color:#1f2937!important;box-shadow:none;z-index:4}'
        + '.slider-3 .w-slider-arrow-left{left:0!important;right:auto!important;border-radius:0 6px 6px 0}'
        + '.slider-3 .w-slider-arrow-right{right:0!important;left:auto!important;border-radius:6px 0 0 6px}'
        + '@media (hover:hover){.slider-3 .w-slider-arrow-left:hover,.slider-3 .w-slider-arrow-right:hover{background:rgba(255,255,255,.8)!important}}'
        + '.slider-3 .w-icon-slider-left,.slider-3 .w-icon-slider-right{display:none}'
        + '.slider-3 .bst-gal-chev{width:26px;height:26px;display:block;stroke-width:2}'
        + '.slider-3.bst-gal-one .w-slider-arrow-left,.slider-3.bst-gal-one .w-slider-arrow-right,.slider-3.bst-gal-one .bst-gal-count{display:none!important}'
        + '.bst-gal-count{position:absolute;right:10px;bottom:10px;z-index:4;padding:6px 12px;border-radius:999px;background:rgba(14,21,35,.8);color:#fff;'
        + 'font:600 13px/1 Montserrat,sans-serif;letter-spacing:.01em;pointer-events:none;font-variant-numeric:tabular-nums}'
        + '.bst-gal-share{position:absolute;top:10px;right:10px;z-index:5;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.94);'
        + 'color:#0E1523;box-shadow:0 1px 5px rgba(0,0,0,.22);display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent}'
        + '@media (hover:hover){.bst-gal-share:hover{background:#fff}}.bst-gal-share svg{width:22px;height:22px;display:block}'
        + '.bst-gal-toast{position:absolute;top:62px;right:10px;z-index:5;padding:7px 12px;border-radius:8px;background:#0E1523;color:#fff;font:600 13px/1 Montserrat,sans-serif;'
        + 'opacity:0;transition:opacity .2s;pointer-events:none}.bst-gal-toast.on{opacity:1}';
      document.head.appendChild(st);
    }
    var svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    [['.w-slider-arrow-left', '<path d="m15 18-6-6 6-6"/>'], ['.w-slider-arrow-right', '<path d="m9 18 6-6-6-6"/>']].forEach(function (a) {
      var el = slider.querySelector(a[0]);
      if (el && !el.querySelector('.bst-gal-chev')) el.insertAdjacentHTML('beforeend', svg(a[1]).replace('<svg ', '<svg class="bst-gal-chev" '));
    });

    var count = document.createElement('div');
    count.className = 'bst-gal-count';
    count.setAttribute('aria-hidden', 'true');   // each slide already carries Webflow's "3 of 17" label for screen readers
    slider.appendChild(count);
    var update = function () {
      var sl = [].slice.call(mask.children).filter(function (c) { return c.classList.contains('w-slide'); });
      var n = sl.length, at = 0;
      for (var k = 0; k < n; k++) if (sl[k].getAttribute('aria-hidden') !== 'true') { at = k; break; }
      slider.classList.toggle('bst-gal-one', n < 2);
      count.textContent = (at + 1) + ' of ' + n;
    };
    var queued = false;
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      (window.requestAnimationFrame || setTimeout)(function () { queued = false; update(); });
    }).observe(mask, { childList: true, attributes: true, attributeFilter: ['aria-hidden'], subtree: true });
    update();

    var share = document.createElement('button');
    share.type = 'button';
    share.className = 'bst-gal-share';
    share.setAttribute('aria-label', 'Share this car');
    share.innerHTML = svg('<polyline points="15 17 20 12 15 7"/><path d="M4 18v-2a4 4 0 0 1 4-4h12"/>');
    var toast = document.createElement('div');
    toast.className = 'bst-gal-toast';
    toast.setAttribute('role', 'status');
    slider.appendChild(share);
    slider.appendChild(toast);
    var say = function (msg) {
      toast.textContent = msg;
      toast.classList.add('on');
      clearTimeout(say.t);
      say.t = setTimeout(function () { toast.classList.remove('on'); }, 2200);
    };
    var track = function (method) {
      if (typeof gtag !== 'function') return;
      var b = readBlock(), dd = document.getElementById('bst-vin-data');
      var vin = (b && b.listing && b.listing.vin) || (dd && dd.getAttribute('data-vin')) || '';
      gtag('event', 'share', { method: method, content_type: 'car_page', item_id: vin });
    };
    share.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var canon = document.querySelector('link[rel="canonical"]');
      var url = (canon && canon.href) || (location.origin + location.pathname);
      var h1 = document.querySelector('h1');
      var name = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : document.title;
      var priceEl = document.querySelector('.text-block-29');
      var price = priceEl ? priceEl.textContent.replace(/\s+/g, ' ').trim() : '';
      var text = name + (price ? ', ' + price : '') + ', on Bestest';
      if (navigator.share) {
        navigator.share({ title: name, text: text, url: url }).then(function () { track('native'); }, function () {});
        return;
      }
      var copied = function () { say('Link copied'); track('copy_link'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(copied, function () { window.prompt('Copy this link:', url); });
      } else {
        window.prompt('Copy this link:', url);
      }
    });
  });

  /* === Part B v12.1: rail, CTA, below-fold, slim bar, GA4, similar cars === */
  (function () {
  
    /* ── Config ── */
    var MIN_RESULTS = 5;
    var SHOW_COUNT  = 5;
  
    /* ── Segment → SRP slug map (mirror of SRP embed's SEGMENT_TO_SLUG) ── */
    var SEGMENT_TO_SLUG = {
      'Compact Car':            '/used-cars/best-used-compact-cars',
      'Midsize/Full-size Car':  '/used-cars/best-used-midsize-cars',
      'Subcompact SUV':         '/used-cars/best-used-subcompact-suvs',
      'Compact SUV':            '/used-cars/best-used-compact-suvs',
      'Midsize SUV':            '/used-cars/best-used-midsize-suvs',
      'Full-Size SUV':          '/used-cars/best-used-full-size-suvs',
      'Compact/Midsize Truck':  '/used-cars/best-used-midsize-trucks',
      'Full-Size Truck':        '/used-cars/best-used-full-size-trucks',
      'Minivan':                '/used-cars/best-used-minivans',
      'Electric Vehicles':      '/used-cars/best-used-electric-vehicles',
      'Luxury Small Car':       '/used-cars/best-used-luxury-small-cars',
      'Luxury Midsize Car':     '/used-cars/best-used-luxury-midsize-cars',
      'Luxury Full-Size Car':   '/used-cars/best-used-luxury-full-size-cars',
      'Luxury Subcompact SUV':  '/used-cars/best-used-luxury-subcompact-suvs',
      'Luxury Compact SUV':     '/used-cars/best-used-luxury-compact-suvs',
      'Luxury Midsize SUV':     '/used-cars/best-used-luxury-midsize-suvs',
      'Luxury Full-Size SUV':   '/used-cars/best-used-luxury-full-size-suvs'
    };
  
    /* ── Helpers ── */
    function fmtPrice(n) { return n ? '$' + Math.round(n).toLocaleString('en-US') : ''; }
    function fmtMiles(n) { return n ? Math.round(n).toLocaleString('en-US') : ''; }
    /* Jan 1 of the model year to today, floored at a quarter year: the same basis as
       miles_basis.py (listing paragraph, vdp_render). The block carries the number itself. */
    function annualMilesRoundedUp(miles, year, fromBlock) {
      if (fromBlock) return Math.round(fromBlock).toLocaleString('en-US');
      if (!miles || !year) return null;
      var y = parseInt(year, 10);
      if (!y) return null;
      var age = Math.max((Date.now() - Date.UTC(y, 0, 1)) / (365.25 * 864e5), 0.25);
      return (Math.ceil((miles / age) / 100) * 100).toLocaleString('en-US');
    }
    function formatPhoneDisplay(phone) {
      var d = (phone || '').replace(/\D/g, '');
      if (d.length === 10) return '(' + d.slice(0,3) + ') ' + d.slice(3,6) + '-' + d.slice(6);
      return phone;
    }
    function formatPhoneTel(phone) {
      var d = (phone || '').replace(/\D/g, '');
      if (d.length === 10) return '+1' + d;
      if (d.length === 11) return '+' + d;
      return phone;
    }
    function escapeHtml(s) {
      return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
    }
    /* 12/2 (Jason): the brand once, as the pipeline's trim_names.brand_once writes it: "Mazda3", never "Mazda Mazda3";
       "Mercedes-AMG GLC", never "Mercedes-Benz Mercedes-AMG GLC". Any other make and model joined with a space. */
    function makeModel(make, model) {
      make = String(make || '').trim(); model = String(model || '').trim();
      if (!make) return model;
      if (model.toLowerCase().indexOf(make.toLowerCase()) === 0 && /\d/.test(model.charAt(make.length))) return model;
      if (/^Mercedes-(AMG|Maybach)\b/.test(model)) return model;
      return make + ' ' + model;
    }
    function li(name) {
      return '<svg class="lucide" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:22px;height:22px;stroke:#555;stroke-width:1.5;display:block;">' + SPEC_ICONS[name] + '</svg>';
    }
  
    /* ── Dealer distance line (VDP) ──
       Reuses the user zip + zip->latlng localStorage that distance.js (the SRP
       module) maintains, so the VDP and SRP agree on location. If the cache is
       cold (visitor landed straight on a VDP), does its own one-time
       Zippopotamus fetch and writes back to the same cache key. */
    var BST_ZIP_KEY        = 'bst_user_zip';
    var BST_LATLNG_PREFIX  = 'bst_zip_latlng_';
    var BST_DEFAULT_ZIP    = '92868';
    var DIST_PIN_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>';
  
    function distGetUserZip() {
      try {
        var p = new URLSearchParams(window.location.search).get('zip');
        if (p && /^\d{5}$/.test(p)) return p;
      } catch (e) {}
      try {
        var s = localStorage.getItem(BST_ZIP_KEY);
        if (s && /^\d{5}$/.test(s)) return s;
      } catch (e) {}
      return BST_DEFAULT_ZIP;
    }
  
    function distGetCachedLatLng(zip) {
      try {
        var raw = localStorage.getItem(BST_LATLNG_PREFIX + zip);
        if (!raw) return null;
        var parts = raw.split(',');
        var lat = parseFloat(parts[0]), lng = parseFloat(parts[1]);
        if (isNaN(lat) || isNaN(lng)) return null;
        return { lat: lat, lng: lng };
      } catch (e) { return null; }
    }
  
    // Zip -> lat/lng from the feed Worker's GeoNames table; zippopotam.us (same data) only
    // when the Worker call fails. A Worker 404 means an unknown zip, so no fallback.
    function distFetchLatLng(zip) {
      var feedUrl = (typeof window.BS_FEED_URL === 'string' && window.BS_FEED_URL) || 'https://bestest-inventory-feed.sweet-paper-5a21.workers.dev/';
      return fetch(feedUrl + '?zip=' + zip)
        .then(function (r) {
          if (r.status === 404) return null;
          if (!r.ok) throw new Error('feed ' + r.status);
          return r.json();
        })
        .then(function (data) {
          if (data && typeof data.lat !== 'number') throw new Error('feed: not a geo answer');
          return data ? { lat: data.lat, lng: data.lng } : null;
        })
        .catch(function () {
          return fetch('https://api.zippopotam.us/us/' + zip)
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (data) {
              if (!data || !data.places || !data.places[0]) return null;
              var p = data.places[0];
              return { lat: parseFloat(p.latitude), lng: parseFloat(p.longitude) };
            });
        })
        .then(function (ll) {
          if (!ll || isNaN(ll.lat) || isNaN(ll.lng)) return null;
          try { localStorage.setItem(BST_LATLNG_PREFIX + zip, ll.lat + ',' + ll.lng); } catch (e) {}
          return ll;
        })
        .catch(function () { return null; });
    }
  
    function haversineMiles(lat1, lng1, lat2, lng2) {
      var R = 3958.8, toRad = function (x) { return x * Math.PI / 180; };
      var dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
      var a = Math.sin(dLat/2)*Math.sin(dLat/2)
            + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLng/2)*Math.sin(dLng/2);
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
  
    function fmtDist(mi) { return mi < 1.5 ? '1 mi away' : Math.round(mi) + ' mi away'; }
  
    function renderDistanceLine(d) {
      var el = document.getElementById('bst-dealer-distance');
      if (!el) return;
      if (!d.dealerCity) { el.style.display = 'none'; return; }
  
      var dLat = parseFloat(d.dealerLat), dLng = parseFloat(d.dealerLng);
  
      function paint(userLL) {
        var distTxt = '';
        if (userLL && !isNaN(dLat) && !isNaN(dLng)) {
          distTxt = ' · ' + fmtDist(haversineMiles(userLL.lat, userLL.lng, dLat, dLng));
        }
        el.innerHTML = DIST_PIN_SVG + '<span>' + escapeHtml(d.dealerCity) + distTxt + '</span>';
        el.style.display = '';
      }
  
      var zip = distGetUserZip();
      var cached = distGetCachedLatLng(zip);
      if (cached) { paint(cached); return; }
  
      paint(null); /* city only, immediately */
      distFetchLatLng(zip).then(function (userLL) {
        if (userLL) paint(userLL); /* upgrade with distance once resolved */
      });
    }
  
    /* ── SVG checkmark ── */
    var CHECK_CIRCLE_SVG = '<svg viewBox="0 0 20 20" width="18" height="18" style="flex-shrink:0;"><circle cx="10" cy="10" r="10" fill="#217b49"/><path d="M5.6 10.3 l2.7 2.7 5.9 -6.3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var CHECK_SVG_SM = '<svg viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';
  
    function check(text) {
      return '<div style="font-size:13px;color:#333;display:flex;align-items:center;gap:7px;line-height:1.3;padding:1px 0;">'
        + CHECK_CIRCLE_SVG + text + '</div>';
    }
  
    function card(title, rows) {
      return '<div class="bst-card" style="border:1px solid #e8e8e8;border-radius:10px;padding:16px 18px;">'
        + '<div class="bst-card-h" style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#6b7280;margin-bottom:12px;">' + title + '</div>'
        + rows.map(function(r, i) {
            return '<div class="bst-card-row" style="display:flex;justify-content:space-between;padding:7px 0;'
              + (i < rows.length - 1 ? 'border-bottom:1px solid #f5f5f5;' : '')
              + 'font-size:13px;">'
              + '<span style="color:#6b7280;">' + r[0] + '</span>'
              + '<span style="color:#1a1a1a;font-weight:500;font-size:' + (r[0]==='VIN'?'11px':'13px') + ';">' + r[1] + '</span>'
              + '</div>';
          }).join('')
        + '</div>';
    }
  
    function iconCell(iconHTML, value) {
      return '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 4px;">'
        + '<div style="width:52px;height:52px;border-radius:50%;background:#f5f5f3;display:flex;align-items:center;justify-content:center;">' + iconHTML + '</div>'
        + '<div style="font-size:12px;font-weight:600;color:#1a1a1a;text-align:center;line-height:1.3;">' + value + '</div>'
        + '</div>';
    }
  
    function specRow(label, value) {
      return '<div class="bst-spec-row">'
        + '<span class="bst-spec-row-label">' + escapeHtml(label) + '</span>'
        + '<span class="bst-spec-row-value">' + escapeHtml(value) + '</span>'
        + '</div>';
    }
  
    /* ── Custom SVGs ── */
    var engineSVG = '<svg viewBox="0 0 512 512" fill="#555" style="width:22px;height:22px;"><path d="M494.32,196.801l-4.858-8.131h-85.516v39.564h-8.557v-57.371h-44.32l-28.138-24.95h-46.53v-22.695h14.966V89.827H172.742v33.391h14.966v22.695h-48.443l-28.138,24.95H55.791v16.696v66.236h-22.4v-42.616H0v118.625h33.391v-42.617h22.4v66.236v16.696h83.474l58.709,52.054h197.414v-58.444h8.557v39.565h85.516l4.858-8.132c1.81-3.027,17.68-31.537,17.68-99.181S496.13,199.829,494.32,196.801z M221.101,123.22h21.909v22.695h-21.909V123.22z M468.927,369.902h-31.59v-39.565h-75.34v58.444H210.646l-58.709-52.054H89.183V204.255h34.617l28.138-24.95h158.32l28.138,24.95h23.601v57.371h75.34v-39.564h31.59c3.873,11.386,9.681,34.956,9.681,73.921C478.609,334.947,472.801,358.516,468.927,369.902z"/></svg>';
    var awdSVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;"><rect x="4" y="2" width="3" height="5" rx="1"/><rect x="17" y="2" width="3" height="5" rx="1"/><rect x="4" y="17" width="3" height="5" rx="1"/><rect x="17" y="17" width="3" height="5" rx="1"/><line x1="7" y1="4.5" x2="17" y2="4.5"/><line x1="7" y1="19.5" x2="17" y2="19.5"/><line x1="12" y1="4.5" x2="12" y2="19.5"/></svg>';
  
    /* ── Get data ── */
    function getData() {
      var blk = readBlock();
      if (blk) return blockToData(blk);
      var el = document.getElementById('bst-vin-data');
      if (!el) return null;
      return {
        vin:          el.dataset.vin || '',
        model:        el.dataset.model || '',
        make:         el.dataset.make || '',
        year:         el.dataset.year || '',
        trim:         el.dataset.trim || '',
        price:        parseFloat(el.dataset.price) || 0,
        miles:        parseFloat(el.dataset.miles) || 0,
        segment:      el.dataset.segment || '',
        bodyType:     el.dataset.bodyType || '',
        drivetrain:   el.dataset.drivetrain || '',
        powertrain:   el.dataset.powertrain || '',
        engine:       el.dataset.engine || '',
        fuelType:     el.dataset.fuelType || '',
        cityMpg:      el.dataset.cityMpg || '',
        hwyMpg:       el.dataset.hwyMpg || '',
        seating:      el.dataset.seating || '',
        extColor:     el.dataset.extColor || '',
        intColor:     el.dataset.intColor || '',
        transmission: el.dataset.transmission || '',
        dealerName:   el.dataset.dealerName || '',
        dealerCity:   el.dataset.dealerCity || '',
        dealerLat:    el.dataset.dealerLat || '',
        dealerLng:    el.dataset.dealerLng || '',
        dealerPhone:  el.dataset.dealerPhone || '',
        dealerEmail:  el.dataset.dealerEmail || '',
        stockNo:      el.dataset.stockNo || '',
        isCertified:  el.dataset.isCertified || '',
        vdpUrl:       el.dataset.vdpUrl || '',
        heroImage:    el.dataset.heroImageUrl || '',
      };
    }
  
    /* The listing field is Airtable rich text; Whalesync delivers it to the page as Webflow
       rich text (p, h3, strong, a). Keep only those tags, drop every attribute but a safe href. */
    var RICH_TAGS = { P: 1, H3: 1, STRONG: 1, B: 1, EM: 1, I: 1, A: 1, BR: 1, UL: 1, OL: 1, LI: 1 };
    /* ── Dealer page link (11/9) ──
       The facts section (facts_html, rendered by the pipeline) links the store's name in its dealer row when the
       store has a /dealers/{slug} page (dealer_links.py). That served anchor is the one source: read its href and
       reuse it wherever else the page shows the dealer's name. No anchor = no dealer page = plain text. */
    var DEALER_PAGE_RE = /^(?:https:\/\/shopbestest\.com)?(\/dealers\/[a-z0-9-]+)\/?$/;
    function dealerPagePath() {
      var a = document.querySelector('.bst-facts a[href*="/dealers/"], .bst-facts-dealer a[href*="/dealers/"]');
      var m = a && DEALER_PAGE_RE.exec(a.getAttribute('href') || '');
      return m ? m[1] : '';
    }
    /* 11/30: the feed spells two stores in its own casing; show them as the stores do (auto_centers.display_name) */
    function dealerDisplay(n) { n = n || ''; return n === 'Audi North Oc' ? 'Audi North OC' : n.replace(/^Autonation /, 'AutoNation '); }

    function dealerNameHtml(name, vin) {
      var path = dealerPagePath();
      if (!name || !path) return escapeHtml(dealerDisplay(name));
      return '<a class="bst-dealer-page-link" href="' + path + '" data-bst-track="dealer_page_link" data-bst-vin="' + escapeHtml(vin || '')
        + '" data-bst-dealer="' + escapeHtml(name) + '" style="color:inherit;text-decoration:underline;text-decoration-color:#217b49;text-decoration-thickness:2px;text-underline-offset:3px">'
        + escapeHtml(dealerDisplay(name)) + '</a>';
    }

    /* ── Facts section (2026-11-11) ──
       <section class="bst-facts"> is rendered by the pipeline (vdp_facts.py) and served in the page HTML through
       the facts-html field. It owns the car's facts (miles, EPA mpg or range, drive, engine, transmission, colors,
       body, VIN) and the listing's (dealer, listed date, price drop, stock no.). This script only styles and
       places the served nodes: it never builds their text and never injects HTML from a field. When the section
       is on the page, the icon row and the spec rows it owns are not built, so no fact shows twice; when it is
       absent, the page builds exactly as before. Styles: css/vdp-facts.css is the one copy; tools/vdp_head.py
       inlines it into the VDPs Template head and writes it into FACTS_CSS below, carried here so a pin change
       alone is enough. */
    /* FACTS_CSS: generated by tools/vdp_head.py from css/vdp-facts.css; do not edit here */
    var FACTS_CSS = ".bst-facts{font-family:Montserrat,sans-serif;color:#1a1a1a;margin:0;padding:22px 0 8px;border-top:1px solid #e4e9e6}.bst-facts h2,.bst-facts-history h2{font:700 16px/1.3 Montserrat,sans-serif;color:#1a1a1a;margin:0 0 10px}.bst-facts .bst-rows{list-style:none;margin:0;padding:0}.bst-facts .bst-rows li{display:grid;grid-template-columns:22px minmax(0,1fr);column-gap:12px;align-items:start;margin:0;padding:10px 0;border-top:0}.bst-facts .bst-rows li:first-child{padding-top:4px}.bst-facts .bst-rows li::before{content:\"\";grid-column:1;grid-row:1/span 2;width:22px;height:22px;margin-top:1px;background:#555;-webkit-mask:var(--bst-i) center/contain no-repeat;mask:var(--bst-i) center/contain no-repeat}.bst-facts .bst-rows b{grid-column:2;display:block;font:700 14px/1.35 Montserrat,sans-serif;color:#1a1a1a;overflow-wrap:anywhere}.bst-facts .bst-rows span{grid-column:2;display:block;font:500 12.5px/1.4 Montserrat,sans-serif;color:#5f6f67;margin-top:2px}.bst-facts .bst-rows a{color:#217b49;text-decoration:underline;text-underline-offset:2px}.bst-facts li[data-k=\"vin\"] b{font-family:ui-monospace,Menlo,monospace;font-size:13px}.bst-facts li[data-k=\"miles\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 16a8 8 0 1 1 16 0'/%3E%3Cpath d='M12 16l4-5'/%3E%3Ccircle cx='12' cy='16' r='1'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"fuel\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5'/%3E%3Cpath d='M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16'/%3E%3Cpath d='M2 21h13'/%3E%3Cpath d='M3 9h11'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"range\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23000'%3E%3Cpath d='M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"drive\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='4' y='2' width='3' height='5' rx='1'/%3E%3Crect x='17' y='2' width='3' height='5' rx='1'/%3E%3Crect x='4' y='17' width='3' height='5' rx='1'/%3E%3Crect x='17' y='17' width='3' height='5' rx='1'/%3E%3Cpath d='M7 4.5h10'/%3E%3Cpath d='M7 19.5h10'/%3E%3Cpath d='M12 4.5v15'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"engine\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512' fill='%23000'%3E%3Cpath d='M494.32,196.801l-4.858-8.131h-85.516v39.564h-8.557v-57.371h-44.32l-28.138-24.95h-46.53v-22.695h14.966V89.827H172.742v33.391h14.966v22.695h-48.443l-28.138,24.95H55.791v16.696v66.236h-22.4v-42.616H0v118.625h33.391v-42.617h22.4v66.236v16.696h83.474l58.709,52.054h197.414v-58.444h8.557v39.565h85.516l4.858-8.132c1.81-3.027,17.68-31.537,17.68-99.181S496.13,199.829,494.32,196.801z M221.101,123.22h21.909v22.695h-21.909V123.22z M468.927,369.902h-31.59v-39.565h-75.34v58.444H210.646l-58.709-52.054H89.183V204.255h34.617l28.138-24.95h158.32l28.138,24.95h23.601v57.371h75.34v-39.564h31.59c3.873,11.386,9.681,34.956,9.681,73.921C478.609,334.947,472.801,358.516,468.927,369.902z'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"motor\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"transmission\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M11 10.27 7 3.34'/%3E%3Cpath d='m11 13.73-4 6.93'/%3E%3Cpath d='M12 22v-2'/%3E%3Cpath d='M12 2v2'/%3E%3Cpath d='M14 12h8'/%3E%3Cpath d='m17 20.66-1-1.73'/%3E%3Cpath d='m17 3.34-1 1.73'/%3E%3Cpath d='M2 12h2'/%3E%3Cpath d='m20.66 17-1.73-1'/%3E%3Cpath d='m20.66 7-1.73 1'/%3E%3Cpath d='m3.34 17 1.73-1'/%3E%3Cpath d='m3.34 7 1.73 1'/%3E%3Ccircle cx='12' cy='12' r='2'/%3E%3Ccircle cx='12' cy='12' r='8'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"ext\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m14.622 17.897-10.68-2.913'/%3E%3Cpath d='M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z'/%3E%3Cpath d='M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"int\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M11 17a4 4 0 0 1-8 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Z'/%3E%3Cpath d='M16.7 13H19a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7'/%3E%3Cpath d='M 7 17h.01'/%3E%3Cpath d='m11 8 2.3-2.3a2.4 2.4 0 0 1 3.404.004L18.6 7.6a2.4 2.4 0 0 1 .026 3.434L9.9 19.8'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"body\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2'/%3E%3Cpath d='M9 17h6'/%3E%3Ccircle cx='7' cy='17' r='2'/%3E%3Ccircle cx='17' cy='17' r='2'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"vin\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 6v12M8 6v12M11.5 6v12M14 6v12M17 6v12M19.5 6v12'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"place\"],.bst-facts li[data-k=\"dealer\"],.bst-facts-dealer li[data-k=\"dealer\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 21c4-4.5 6-7.8 6-10.5a6 6 0 0 0-12 0C6 13.2 8 16.5 12 21z'/%3E%3Ccircle cx='12' cy='10.5' r='2'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"seen\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M8 12.5l2.7 2.7L16 9.5'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"listed\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='4' y='5.5' width='16' height='14.5' rx='2'/%3E%3Cpath d='M4 10h16M8.5 3.5v4M15.5 3.5v4'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"drop\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 7l6 6 4-4 6 7'/%3E%3Cpath d='M20 11v5h-5'/%3E%3C/svg%3E\")}.bst-facts li[data-k=\"stock\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 9h16M4 15h16M10 4L8 20M16 4l-2 16'/%3E%3C/svg%3E\")}li[data-k=\"return\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 14L4 9l5-5'/%3E%3Cpath d='M4 9h10.5a5.5 5.5 0 0 1 0 11H11'/%3E%3C/svg%3E\")}li[data-k=\"fees\"]{--bst-i:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z'/%3E%3Ccircle cx='7.5' cy='7.5' r='1.5'/%3E%3C/svg%3E\")}.bst-facts .bst-cpo{display:grid;grid-template-columns:40px minmax(0,1fr);column-gap:14px;align-items:center;background:#fff;border:1px solid #e3e6ea;border-left:4px solid #217b49;border-radius:8px;padding:12px 14px;margin:0 0 6px}.bst-facts .bst-cpo::before{content:\"\";grid-column:1;grid-row:1/span 3;width:40px;height:40px;border-radius:50%;background:#f0faf4 url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23217b49' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 3l7 2.8v5c0 4.4-3 7.7-7 9.4-4-1.7-7-5-7-9.4v-5z'/%3E%3Cpath d='M9 11.8l2.2 2.2 3.8-4.2'/%3E%3C/svg%3E\") center/22px no-repeat}.bst-facts .bst-cpo small{grid-column:2;display:block;font:800 10.5px/1.3 Montserrat,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#6b7280}.bst-facts .bst-cpo b{grid-column:2;display:block;font:800 16px/1.2 Montserrat,sans-serif;color:#1a1a1a;margin-top:2px}.bst-facts .bst-cpo span{grid-column:2;display:block;font:500 12px/1.4 Montserrat,sans-serif;color:#6b7280;margin-top:3px}.bst-facts-listing{margin-top:22px}.bst-facts-dealer{font-family:Montserrat,sans-serif;color:#1a1a1a;margin:22px 0 0}.bst-facts .bst-facts-dealer{grid-column:1/-1}.bst-facts-dealer h2{font:700 16px/1.3 Montserrat,sans-serif;color:#1a1a1a;margin:0 0 10px}.bst-facts-dealer .bst-rows{list-style:none;margin:0;padding:0}.bst-facts-dealer .bst-rows li{display:grid;grid-template-columns:22px minmax(0,1fr);column-gap:12px;align-items:start;margin:0;padding:9px 0}.bst-facts-dealer .bst-rows li::before{content:\"\";grid-column:1;grid-row:1/span 2;width:22px;height:22px;margin-top:1px;background:#555;-webkit-mask:var(--bst-i) center/contain no-repeat;mask:var(--bst-i) center/contain no-repeat}.bst-facts-dealer .bst-rows b{grid-column:2;display:block;font:700 14px/1.35 Montserrat,sans-serif;color:#1a1a1a;overflow-wrap:anywhere}.bst-facts-dealer .bst-rows span{grid-column:2;display:block;font:500 12.5px/1.4 Montserrat,sans-serif;color:#5f6f67;margin-top:2px}.bst-facts-dealer .bst-rows a{color:#217b49;text-decoration:underline;text-underline-offset:2px}.bstb-seller .bst-facts-dealer{margin:0 0 10px}.bst-facts-history{font-family:Montserrat,sans-serif;color:#1a1a1a;max-width:700px;margin:22px 0 0}.bst-facts .bst-facts-history{grid-column:1/-1}.bst-facts-history .bst-rows{list-style:none;margin:0;padding:0}.bst-facts-history .bst-rows li{display:flex;justify-content:space-between;align-items:baseline;gap:16px;margin:0;padding:8px 0;border-top:1px solid #e4e9e6}.bst-facts-history .bst-rows li:first-child{border-top:0;padding-top:8px}.bst-facts-history .bst-rows li::before{content:none}.bst-facts-history .bst-rows b{order:2;font:400 14px/1.35 Montserrat,sans-serif;color:#1a1a1a}.bst-facts-history .bst-rows li.now b{font-weight:700;font-size:16px;color:#217b49}.bst-facts-history .bst-rows span{order:1;font:500 13.5px/1.35 Montserrat,sans-serif;color:#5f6f67;margin:0}@media(min-width:768px){.bst-facts-car .bst-rows{display:grid;grid-template-columns:1fr 1fr;column-gap:36px}.bst-facts-car .bst-rows li:nth-child(2){border-top:0;padding-top:4px}.bst-facts h2,.bst-facts-history h2{font-size:18px;margin-bottom:14px}.bst-facts .bst-cpo{margin-bottom:10px;padding:14px 18px}.bst-facts .bst-cpo b{font-size:18px}.bst-facts .bst-cpo span{font-size:13px}}@media(min-width:992px){.bst-facts{display:grid;grid-template-columns:2fr 1fr;gap:40px;padding-top:26px}.bst-facts-car{grid-column:1/-1}.bst-facts-car:not(:last-child){grid-column:1}.bst-facts-listing{margin-top:0;align-self:start;background:#f4f8f6;border:1px solid #e4e9e6;border-radius:14px;padding:18px 20px 8px}}@media(min-width:601px){#bst-below-fold.bst-has-facts [style*=\"grid-template-columns:repeat(4,1fr)\"]{grid-template-columns:repeat(2,minmax(0,1fr)) !important;max-width:700px}}.bst-crumb-served{display: none}@media (max-width: 600px){.bst-crumb .bst-crumb-root,.bst-crumb .bst-crumb-root + .bst-crumb-sep{display: none}}";
    var PH_CSS = ".bst-nr .bst-nr-text[data-bstb]{display:block;margin:0 0 1rem}.bstb-nr-h{display:block;font:700 18px/1.3 Montserrat,sans-serif;color:#111;margin:0 0 4px}.bstb-nr-l{display:block;font:400 15px/1.5 Montserrat,sans-serif;color:#4b5563}.bst-nr .bst-nr-link.bstb-all{margin-left:0}/* 11/27: the site-wide blockquote style (midnight box, white centred 22px text, 100px padding) reached the founder's take once takes left the compact-SUV column */body.bstb .bstb-take blockquote{background:none;color:inherit;text-align:left;border-radius:0;font-size:inherit;line-height:inherit;font-weight:inherit;margin:0;padding:0;border:0}.bst-ph summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px}.bst-ph summary::-webkit-details-marker{display:none}"
    /* 11/28: awards card (locked layout, mock-vdp-awards9-tight.html): count in a gold-ringed green pill as the headline; desktop gold
       blocks three across (as many as fit at 205px, so two in a narrow column); phone one gold card, one row per award with hairline dividers, year on the name line. */
    var AW_CSS = ".bstb-awards .bstb-aw-h{display:flex;align-items:center;gap:10px;font:800 20px/1.25 Montserrat,sans-serif;color:#0E1523;margin:0 0 12px}.bstb-aw-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:10px;margin:0;padding:0;list-style:none}.bstb-aw{display:flex;align-items:center;gap:12px;background:#fdf9ec;border:1.5px solid #e3c873;border-radius:12px;padding:12px 14px;margin:0}.bstb-aw svg{width:34px;height:34px;flex:none}.bstb-aw b{display:block;font:800 15.5px/1.25 Montserrat,sans-serif;color:#0E1523}.bstb-aw-sep{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;font-style:normal}.bstb-aw span{display:block;font:600 12px/1.3 Montserrat,sans-serif;color:#7a5a12;letter-spacing:.04em;text-transform:uppercase;margin-top:3px}@media(max-width:600px){.bstb-aw-list{grid-template-columns:1fr;gap:0;background:#fdf9ec;border:1.5px solid #e3c873;border-radius:12px;padding:2px 12px}.bstb-aw{background:none;border:0;border-radius:0;padding:8px 0;gap:10px;border-top:1px solid #eadfb8}.bstb-aw:first-child{border-top:0}.bstb-aw svg{width:22px;height:22px}.bstb-aw b{display:inline;font-size:14px;line-height:1.3}.bstb-aw b::after{content:' '}.bstb-aw span{display:inline-block;margin:0;font-size:10.5px;white-space:nowrap}.bstb-awards .bstb-aw-h{font-size:18px}}";
      + ".bst-ph summary:after{content:'';width:7px;height:7px;border-right:2px solid #374151;border-bottom:2px solid #374151;transform:rotate(45deg);margin:0 0 4px 2px}"
      + ".bst-ph[open] summary:after{transform:rotate(-135deg);margin:4px 0 0 2px}.bst-ph .bst-facts-history{margin:8px 0 2px;padding:0;border:0}.bst-ph .bst-facts-history h2{display:none}";
    function factsSection() {
      var sec = document.querySelector('section.bst-facts');
      return sec && sec.querySelector('.bst-facts-car li') ? sec : null;
    }
    function placeFacts(sec, bf) {
      if (!document.getElementById('bst-facts-css')) {
        var st = document.createElement('style');
        st.id = 'bst-facts-css';
        st.textContent = FACTS_CSS + PH_CSS + AW_CSS;
        document.head.appendChild(st);
      }
      bf.classList.add('bst-has-facts');
      /* price history first (it is served inside the section): the last thing in the page content */
      var hist = sec.querySelector('.bst-facts-history') || document.querySelector('.bst-facts-history');
      var end = bf.querySelector('.bst-below-end');
      /* 11/25 (Jason): the history sat "on an island" at the foot of the page. Where the listing has a price-drop
         row, the history opens under it (a native <details>, so the served text is still in the page for crawlers
         and the row that totals the history is its handle). No drop row: it stays where it was. */
      var drop = sec.querySelector('.bst-facts-listing li[data-k="drop"]');
      if (hist && drop && !drop.querySelector('details')) {
        var det = document.createElement('details'), sm = document.createElement('summary');
        det.className = 'bst-ph';
        while (drop.firstChild) sm.appendChild(drop.firstChild);
        det.appendChild(sm); det.appendChild(hist); drop.appendChild(det);
      } else if (hist && end) bf.insertBefore(hist, end);
      /* the dealer group next (11/11, Jason): the store's name sits low on the page, as on every big listing
         site. Served last in the section; it goes ahead of the price history here, and closerB() takes it into
         the seller note on pages that have one. */
      var dealer = sec.querySelector('.bst-facts-dealer');
      if (dealer && end) bf.insertBefore(dealer, hist && hist.parentNode === bf ? hist : end);
      /* the section takes the icon row's place, wherever the template's embed printed it */
      bf.insertBefore(sec, bf.firstChild);
      markVerifiedToday(sec);
      liftDrop(sec);
      liftDeal(sec);
      addAlertRow(sec);
    }
    /* 12/1 (Jason, decision sheet: "Pill only, no dollar row"): the price label. The pipeline serves it at the top of the
       facts section (.bst-deal-served, hidden by class; vdp_deal.py, VDP_DEAL_LABEL), so a crawler reads "Great price" in
       the HTML. Here it is seated under the price (under the price-drop line when there is one) and shown. Only the three
       ruled words are accepted; nothing served, nothing shown, and no style tag is added. */
    var DEAL_WORDS = { great: 'Great price', good: 'Good price', fair: 'Fair price' };
    function liftDeal(sec) {
      var served = sec.querySelector('.bst-deal-served');
      var rail = document.getElementById('bst-rail-top'), priceEl = rail && rail.nextElementSibling;
      if (!served || !priceEl || document.querySelector('.bst-deal')) return;
      var kind = served.getAttribute('data-deal');
      if (!DEAL_WORDS[kind]) return;
      if (!document.getElementById('bst-deal-css')) {
        var st = document.createElement('style'); st.id = 'bst-deal-css';
        st.textContent = ".bst-deal{margin:10px 0 4px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;color:#0E1523}" +
          ".bst-deal,.bst-deal *{font-family:'Montserrat Self',Montserrat,sans-serif}" +
          ".bst-deal-pill{display:inline-block;font-weight:700;font-size:14px;line-height:1;padding:8px 13px;border-radius:999px;letter-spacing:.01em}" +
          ".bst-deal-great{background:#155539;color:#fff}.bst-deal-good{background:#e6f4ec;color:#155539;border:1px solid #b9dcc8}" +
          ".bst-deal-fair{background:#f3f4f3;color:#3b4350;border:1px solid #e3e7e4}" +
          ".bst-deal-how{font-size:12.5px;color:#1a6f4a;text-decoration:underline}";
        document.head.appendChild(st);
      }
      var box = document.createElement('div'), pill = document.createElement('span');
      box.className = 'bst-deal';
      pill.className = 'bst-deal-pill bst-deal-' + kind;
      pill.textContent = DEAL_WORDS[kind];
      box.appendChild(pill);
      var how = served.querySelector('a.bst-deal-how');
      if (how && /^\/methodology(#[\w-]+)?$/.test(how.getAttribute('href') || '')) {
        var a = document.createElement('a');
        a.className = 'bst-deal-how'; a.href = how.getAttribute('href'); a.textContent = 'How we compare prices';
        box.appendChild(a);
      }
      var after = document.querySelector('.bst-drop-line') || priceEl;
      after.parentNode.insertBefore(box, after.nextSibling);
      served.parentNode.removeChild(served);
    }
    /* 11/30 (Jason, "Yes, P2 + alerts low"): price alerts, under the price history in "This listing", never up by the
       price where they would compete with Check availability (Autotrader keeps its sign-up in the pricing box below
       the first screen). An email each time the price drops; no "if it sells" promise (Jason 11/30 pm: dicey).
       Leads Worker, src/alerts.js. Shown only while window.BS_PRICE_ALERTS is true (set in the site head
       code at go-live), so this file can ship before the Worker's ALERTS switch is on. */
    function addAlertRow(sec) {
      if (window.BS_PRICE_ALERTS !== true || sec.querySelector('.bst-alert')) return;
      var list = sec.querySelector('.bst-facts-listing .bst-rows');
      var dd = document.getElementById('bst-vin-data');
      if (!list || !dd) return;
      var vin = dd.getAttribute('data-vin') || '', slug = dd.getAttribute('data-vdp-slug') || location.pathname.split('/').pop();
      var price = parseFloat(dd.getAttribute('data-price')) || 0;
      if (!vin || !price) return;
      /* 11/30 pm (Jason): the sign-up belongs to the price history, not a row of its own between hairlines. With a
         history it sits inside that item, under it; without one it is its own row after "Listing verified". */
      var hist = list.querySelector('li[data-k="drop"]');
      var box = document.createElement(hist ? 'div' : 'li');
      box.className = 'bst-alert' + (hist ? ' bst-alert-in' : '');
      var bell = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23217b49' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9'/%3E%3Cpath d='M10.3 21a1.94 1.94 0 0 0 3.4 0'/%3E%3C/svg%3E\")";
      if (!hist) { box.setAttribute('data-k', 'alert'); box.style.setProperty('--bst-i', bell.replace('%23217b49', '%23000')); }
      box.innerHTML = (hist ? '<span class="bst-alert-bell" aria-hidden="true"></span>' : '') +
        '<b><button type="button" class="bst-alert-open" data-bst-track="price_alert_open">Email me if the price drops' + (hist ? ' again' : '') + '</button></b>' +
        '<form class="bst-alert-form" hidden novalidate>' +
          '<input type="email" name="email" aria-label="Email" placeholder="Email" autocomplete="email" maxlength="200" required>' +
          '<input name="company" class="bst-alert-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<button type="submit">Set alert</button>' +
          '<small>An email each time the price drops. Stop anytime.</small>' +
          '<p class="bst-alert-msg" role="status" hidden></p>' +
        '</form>';
      if (hist) hist.appendChild(box);
      else { var after = list.querySelector('li[data-k="seen"]') || list.querySelector('li[data-k="listed"]'); list.insertBefore(box, after ? after.nextSibling : null); }
      if (!document.getElementById('bst-alert-css')) {
        var st = document.createElement('style'); st.id = 'bst-alert-css';
        st.textContent = '.bst-alert-open{all:unset;cursor:pointer;color:#217b49;font:inherit;font-weight:700}' +
          '.bst-alert-in{grid-column:2;margin:6px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:0 6px}' +
          '.bst-facts .bst-rows .bst-alert-in b{grid-column:auto;display:inline;font-size:13.5px}' +
          '.bst-alert-bell{width:14px;height:14px;flex:none;background:' + bell + ' center/contain no-repeat}' +
          '.bst-alert-form{grid-column:2;flex-basis:100%;display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 2px}.bst-alert-form[hidden]{display:none}' +
          '.bst-alert-form input[type=email]{flex:1 1 180px;min-width:0;box-sizing:border-box;border:1px solid #cfd8d2;border-radius:8px;padding:10px 12px;font:500 15px Montserrat,sans-serif}' +
          '.bst-alert-form button{border:0;border-radius:8px;background:#217b49;color:#fff;padding:10px 16px;font:700 15px Montserrat,sans-serif;cursor:pointer}' +
          '.bst-facts .bst-rows .bst-alert-form small{flex-basis:100%;font:500 12.5px/1.4 Montserrat,sans-serif;color:#6b7280}.bst-alert-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}' +
          '.bst-alert-msg{flex-basis:100%;margin:0;font:600 14px/1.45 Montserrat,sans-serif;color:#155539}';
        document.head.appendChild(st);
      }
      var form = box.querySelector('form'), msg = box.querySelector('.bst-alert-msg'), opened = 0;
      box.querySelector('.bst-alert-open').addEventListener('click', function () {
        form.hidden = !form.hidden;
        if (!form.hidden) { opened = Date.now(); form.email.focus(); }
      });
      var url = ((typeof window.BS_LEADS_URL === 'string' && window.BS_LEADS_URL) || 'https://bestest-leads.sweet-paper-5a21.workers.dev').replace(/\/+$/, '') + '/alert';
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = form.email.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.hidden = false; msg.textContent = 'Check the email address.'; return; }
        var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
        var h1 = document.querySelector('h1');
        fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
          email: email, vin: vin, slug: slug, price: price, company: form.company.value,
          title: h1 ? h1.textContent.replace(/^Certified\s+/, '').trim() : '', elapsed_ms: Date.now() - opened }) })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return r.ok && j.ok; }); })
          .then(function (ok) {
            msg.hidden = false;
            if (ok) {
              msg.textContent = 'Done. You’ll get an email at ' + email + ' if the price drops.';
              Array.prototype.forEach.call(form.querySelectorAll('input,button,small'), function (x) { x.hidden = true; x.style.display = 'none'; });
              try { if (window.gtag) gtag('event', 'price_alert_set', { listing_price: price }); } catch (err) {}
            } else { msg.textContent = 'That didn’t go through. Please try again.'; btn.disabled = false; }
          })
          .catch(function () { msg.hidden = false; msg.textContent = 'That didn’t go through. Please try again.'; btn.disabled = false; });
      });
    }
    /* 11/30 (Jason, "Yes, P2"): a price cut shows at the top, under the price: the old price beside it crossed out
       and one dated line ("$1,515 lower than when it was listed Nov 20th."; 11/30 pm, Jason: no history link up there, too busy). The words are the served
       drop row's own (vdp_facts, VDP_PRICE_DROP_P2), so a crawler and a shopper read one sentence, and the crossed-out
       number is the one the Car offer carries as its StrikethroughPrice. Down in "This listing" the row becomes the
       "Price history" handle, so the page doesn't say the cut twice. Rows still worded "Price has dropped" (switch
       off) are left as they are. */
    function liftDrop(sec) {
      var li = sec.querySelector('.bst-facts-listing li[data-k="drop"]');
      var rail = document.getElementById('bst-rail-top'), priceEl = rail && rail.nextElementSibling;
      if (!li || !priceEl || document.querySelector('.bst-drop-line')) return;
      var b = li.querySelector('b'), sub = li.querySelector('b + span');
      var m = b && /^\$[\d,]+ lower /.test(b.textContent) && sub && /^(?:Listed at|Was) (\$[\d,]+)$/.exec(sub.textContent.trim());
      if (!m) return;
      if (!document.getElementById('bst-drop-css')) {      /* its own tag: the head may already carry #bst-facts-css */
        var st = document.createElement('style'); st.id = 'bst-drop-css'; st.textContent = ".bst-was{font:500 20px/1 Montserrat,sans-serif;color:#6b7280;text-decoration:line-through;margin-left:12px;vertical-align:middle}" + ".bst-drop-line{margin:-10px 0 0;font:500 15.5px/1.45 Montserrat,sans-serif;color:#0E1523}.bst-drop-line svg{width:15px;height:15px;color:#217b49;vertical-align:-2px;margin-right:4px}" + ".bst-drop-line b{color:#217b49;font-weight:700}.bst-drop-line a{color:#217b49;font-weight:600;text-decoration:none;white-space:nowrap}" + "@media (max-width:479px){.bst-was{font-size:17px;margin-left:8px}.bst-drop-line{font-size:15px}}"; document.head.appendChild(st);
      }
      var was = document.createElement('s');
      was.className = 'bst-was';
      was.textContent = m[1];
      priceEl.insertBefore(was, priceEl.querySelector('.bst-fee-chip'));
      var det = li.querySelector('details');
      var line = document.createElement('p');
      line.className = 'bst-drop-line';
      line.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        b.innerHTML.replace(/^(\$[\d,]+ lower)/, '<b>$1</b>') + '.';
      priceEl.parentNode.insertBefore(line, priceEl.nextSibling);
      if (det) {
        b.textContent = 'Price history';
        sub.style.display = 'none';
      } else li.style.display = 'none';
    }
    /* "Verified for sale Nov 11th" is served with the date alone. "today, " goes in front only while that date
       is today's on the Pacific calendar, so a cached page or a missed sync never claims a today it has not earned. */
    function markVerifiedToday(sec) {
      var t = sec.querySelector('li[data-k="seen"] time[datetime]');
      if (!t || t.getAttribute('data-bst-today')) return;
      var today = '';
      try { today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { return; }
      if (t.getAttribute('datetime') !== today) return;
      t.setAttribute('data-bst-today', '1');
      t.parentNode.insertBefore(document.createTextNode('today, '), t);
    }

    function sanitizeRich(html) {
      var box = document.createElement('div');
      box.innerHTML = html || '';
      function walk(node) {
        var out = '';
        [].slice.call(node.childNodes).forEach(function(n) {
          if (n.nodeType === 3) { out += escapeHtml(n.nodeValue); return; }
          if (n.nodeType !== 1) return;
          var tag = n.tagName;
          if (!RICH_TAGS[tag]) { out += walk(n); return; }           // unwrap (Webflow's div.w-richtext etc.)
          if (tag === 'BR') { out += '<br>'; return; }
          var t = tag.toLowerCase(), attrs = '';
          if (tag === 'A') {
            var href = n.getAttribute('href') || '';
            if (/^(https?:\/\/|\/|#)/i.test(href)) attrs = ' href="' + escapeHtml(href) + '"';
          }
          var inner = walk(n);
          /* Whalesync writes every blank markdown line as <p class="whalesync-empty-line">&#8203;</p>;
             rendered, each one is a full empty line plus the paragraph margin. Drop empty blocks. */
          if ((tag === 'P' || tag === 'LI' || tag === 'H3') && !inner.replace(/&nbsp;|[\s\u200b\u200c\u200d\u2060\ufeff]/g, '')) return;
          out += '<' + t + attrs + '>' + inner + '</' + t + '>';
        });
        return out;
      }
      return walk(box).trim();
    }

    function getBespokeParagraphs() {
      function el(sel) { return document.querySelector('.bst-hidden-data ' + sel); }
      function read(sel) {
        var e = el(sel);
        return e ? (e.textContent || '').trim() : '';
      }
      var listingEl = el('.bst-listing-paragraph');
      var listingHtml = listingEl ? sanitizeRich(listingEl.innerHTML) : '';
      /* The 10/27 per-car section opens with a bold lead; the legacy one-liner never does.
         Only the section triggers the card on its own (Jason, 10/27: option B), so cars that
         still carry the one-liner keep the generic bullets until their segment rolls out. */
      /* The trim field is Webflow rich text. A trim written as rung sentence + bullets + carry-forward
         arrives as p / ul / li; keep that shape. Without a list it renders as the one plain paragraph. */
      var trimEl = el('.bst-trim-paragraph');
      var trimRich = trimEl ? sanitizeRich(trimEl.innerHTML) : '';
      var trimHtml = /<(ul|ol)>/i.test(trimRich) ? trimRich : '';
      var listingIsSection = /^<p><strong>/i.test(listingHtml);
      /* 11/30 (Jason: "Hold it, build features"): once the pipeline renders the feature-highlights section
         (vdp_render "features", switch VDP_FEATURES), it is the one home for the trim's equipment and the
         Airtable trim field is never drawn, even on a car that has no section (renderPatternB draws it). */
      var owned = featuresOwned(readBlock());
      return {
        listing:     read('.bst-listing-paragraph'),
        listingHtml: listingIsSection ? listingHtml : '',
        trim:        owned ? '' : read('.bst-trim-paragraph'),
        trimHtml:    owned ? '' : trimHtml,
        model:       read('.bst-model-paragraph')
      };
    }
  
    function vehicleNoun(seg) {
      var s = (seg || '').toLowerCase();
      if (s.indexOf('pickup') > -1 || s.indexOf('truck') > -1) return 'pickup';
      if (s.indexOf('minivan') > -1 || s.indexOf('van') > -1)  return 'minivan';
      if (s.indexOf('suv') > -1 || s.indexOf('crossover') > -1) return 'SUV';
      return 'vehicle';
    }
    /* Real body type comes from the data div; this is a fallback from segment. */
    function inferBodyType(seg) {
      var s = (seg || '').toLowerCase();
      if (s.indexOf('truck') > -1 || s.indexOf('pickup') > -1) return 'Pickup';
      if (s.indexOf('suv') > -1 || s.indexOf('crossover') > -1) return 'SUV';
      if (s.indexOf('minivan') > -1 || s.indexOf('van') > -1) return 'Minivan';
      if (s.indexOf('car') > -1 || s.indexOf('sedan') > -1) return 'Sedan';
      return '';
    }
    /* Expand short powertrain codes to display labels */
    function powertrainLabel(pt) {
      var map = {
        'BEV':  'Electric',
        'HEV':  'Hybrid',
        'PHEV': 'Plug-in Hybrid',
        'MHEV': 'Mild Hybrid',
        'Combustion': 'Combustion'
      };
      return map[pt] || pt || '';
    }
  
    /* ── Right rail ── */
  function buildRightRail(d) {
    var rail = document.querySelector('.div-block-3');
    if (!rail) return;
  
    var isCPO    = d.isCertified === 'true';
    var milesStr = fmtMiles(d.miles);
    var annMiles = annualMilesRoundedUp(d.miles, d.year, d.milesPerYear);
    var milesLine = milesStr
      ? milesStr + ' miles' + (annMiles ? ' &nbsp;·&nbsp; est. ' + annMiles + ' mi/yr' : '')
      : '';
    var phoneDisplay = formatPhoneDisplay(d.dealerPhone);
    var phoneTel     = formatPhoneTel(d.dealerPhone);
    var vdpUrlSafe   = escapeHtml(d.vdpUrl || '#');
  
    var segmentHTML = '';
    if (d.segment) {
      var segSlug = SEGMENT_TO_SLUG[d.segment];
      segmentHTML = segSlug
        ? '<a class="bst-segment-link" style="display:none" href="' + escapeHtml(segSlug) + '" data-bst-track="segment_link" data-bst-vin="' + escapeHtml(d.vin) + '">' + escapeHtml(d.segment) + '</a>'
        : '<span style="font-size:13px;color:#6b7280;">' + escapeHtml(d.segment) + '</span>';
    }
  
    rail.style.cssText = 'display:flex;flex-direction:column;gap:22px;justify-content:flex-start;';
  
    /* TOP slot: segment + trust checks (between native H1 and native price).
       The check rows are born hidden (11/13): lead-form.js swaps them for the gold Bestest award
       (Jason, 11/12: the three checkmark rows are gone) and finds its spot by their text, but it loads
       after this runs, so visible rows painted for a beat on every reload. vdp.css's min-height on
       #bst-rail-top holds the award's space until then. */
    var top = document.getElementById('bst-rail-top');
    if (top) {
      top.innerHTML = [
        segmentHTML ? '<div style="margin-top:-16px;margin-bottom:14px;">' + segmentHTML + '</div>' : '',
        '<div class="bst-rail-checks" style="display:none;flex-direction:column;gap:0;">',
          isCPO ? check(d.make + '-certified pre-owned') : '',
          check('Recommended model'),
          check('Approved dealer'),
          check('Qualified listing'),
        '</div>',
      ].join('');
    }
  
    /* BOTTOM slot: miles + CTA + distance (after native price) */
    var bottom = document.getElementById('bst-rail-bottom');
    if (bottom) {
      bottom.innerHTML = [
        milesLine ? '<div style="font-size:13px;color:#6b7280;margin-top:-16px;margin-bottom:8px;">' + milesLine + '</div>' : '',
        '<div class="bst-cta-frame" id="bst-main-cta-frame">',
          '<p class="bcf-dealer-line" style="display:none">',   /* hidden by lead-form.js (dealer stays anonymous pre-lead); born hidden so it never flashes (11/13) */
            '<span class="bcf-dealer-name">' + escapeHtml(d.dealerName) + '</span>',
            '<span class="bcf-dot">•</span>',
            '<span class="bcf-approval">A Bestest-approved dealer</span>',
          '</p>',
          '<a class="bcf-button" id="bst-main-cta" data-bst-track="main_cta" data-bst-vin="' + escapeHtml(d.vin) + '" data-bst-dealer="' + escapeHtml(d.dealerName) + '" href="' + vdpUrlSafe + '" target="_blank" rel="noopener">Check availability →</a>',
            (function(){
            if (!d.dealerPhone && !d.dealerEmail) return '';
            var subjectLine = 'Inquiry: ' + [d.year, d.make, d.model, d.trim].filter(Boolean).join(' ');
            if (d.vin) subjectLine += ' (VIN ' + d.vin + ')';
            var bodyLine = "I'm interested in this vehicle and would like to know if it's still available.\n\nI saw it on Bestest: " + window.location.href;
            var mailto = 'mailto:' + encodeURIComponent(d.dealerEmail)
                       + '?subject=' + encodeURIComponent(subjectLine)
                       + '&body=' + encodeURIComponent(bodyLine);
            var phoneHTML = d.dealerPhone ? (
              '<a class="bcf-phone" id="bst-phone-chip" data-bst-track="phone_chip" data-bst-vin="' + escapeHtml(d.vin) + '" data-bst-dealer="' + escapeHtml(d.dealerName) + '" href="tel:' + escapeHtml(phoneTel) + '">'
              + '<svg class="bcf-phone-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#1a7a42" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>'
              + '<span class="bcf-phone-label">Call</span>'
              + '<span class="bcf-phone-num">' + escapeHtml(phoneDisplay) + '</span></a>'
            ) : '';
            var emailHTML = d.dealerEmail ? (
              '<a class="bcf-email" id="bst-email-chip" data-bst-track="email_chip" data-bst-vin="' + escapeHtml(d.vin) + '" data-bst-dealer="' + escapeHtml(d.dealerName) + '" href="' + mailto + '">'
              + '<svg class="bcf-email-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#1a7a42" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>'
              + '<span class="bcf-email-label">Email</span>'
              + '<span class="bcf-email-text">Send a note</span></a>'
            ) : '';
            return '<div class="bcf-phone-wrap">' + phoneHTML + emailHTML + '</div>';
          })(),
        '</div>',
        '<div id="bst-dealer-distance" class="bst-vdp-distance" style="display:none;"></div>',
      ].join('');
    }
  }
    /* ── About Bestest block ──
       Copy lives in template literals (backticks) so it's easy to edit.
       To change a line, just edit the prose between the backticks. */
    /* The per-car "What to know" section: its own white card above the green block, styled like
       the Pattern B listing card (Montserrat; serif stays reserved for Jason's take). */
    /* One column for everything written about this car (Jason, 10/27): the per-car section,
       then the trim paragraph, then the year paragraph, each under its own H3. The green
       "This car isn't just good" block appears only when none of the three exists. */
    function buildListingCard(d, bespoke) {
      if (!bespoke.listingHtml && !bespoke.trim && !bespoke.model) return '';
      var modelName = d.variantModel || d.model;
      var trimName  = d.variantTrim || d.trim;
      /* The lead names the car in full ("This Bestest-approved 2024 Honda CR-V Hybrid Sport-L for sale in…");
         the data div has no variant model on legacy pages, so take the name from there first. */
      var m = /Bestest-approved\s+(.+?)\s+for sale/i.exec(bespoke.listing || '');
      var mk = modelName && d.make && modelName.toLowerCase().indexOf(d.make.toLowerCase()) === 0 ? '' : d.make;   // "Mazda3", never "Mazda Mazda3"
      var name = m ? m[1] : [d.year, mk, modelName, trimName].filter(Boolean).join(' ');
      /* The section's questions block starts at its H3; the trim and year paragraphs go
         between the car-specific copy and the questions (Jason, 10/27). */
      var body = bespoke.listingHtml, questions = '';
      var qi = body.search(/<h3>/i);
      if (qi > -1) { questions = body.slice(qi); body = body.slice(0, qi); }
      var parts = [];
      if (body) parts.push(`<div class="bst-about-rich">${body}</div>`);
      else if (bespoke.listing && !bespoke.listingHtml) parts.push(`<div class="bst-about-rich"><p>${escapeHtml(bespoke.listing)}</p></div>`);
      /* 11/30 (ruling 11/25 (1)): headings about this car carry its full year, make, model and trim */
      if (bespoke.trim) parts.push(`<h3 class="bst-listing-h3">${escapeHtml(name ? name + ' feature highlights' : 'Feature highlights')}</h3><div class="bst-about-rich">${bespoke.trimHtml || '<p>' + escapeHtml(bespoke.trim) + '</p>'}</div>`);
      if (bespoke.model) parts.push(`<h3 class="bst-listing-h3">About the ${escapeHtml([d.year, mk, modelName].filter(Boolean).join(' ') || 'model')}</h3><div class="bst-about-rich"><p>${escapeHtml(bespoke.model)}</p></div>`);
      if (questions) parts.push(`<div class="bst-about-rich bst-listing-qs">${questions}</div>`);
      return `<section class="bst-listing-card">
        <h2 class="bst-listing-h">What to know about this ${escapeHtml(name || 'car')}</h2>
        ${parts.join('')}
      </section>`;
    }

    function buildAboutBlock(d) {
      var bespoke = getBespokeParagraphs();
      var card = buildListingCard(d, bespoke);
      return card || buildGreenBlock(d, bespoke);
    }

    function buildGreenBlock(d, bespoke) {
      /* Blank sections are skipped, not filled with fallback copy: a variant car
         (e.g. RAV4 Hybrid) can have its year paragraph written before its trim one.
         Bullets only when there's no trim or year paragraph at all; the listing
         section has its own card above. */
      var hasBespoke = !!(bespoke.trim || bespoke.model);
      var modelName = d.variantModel || d.model;
      var trimName  = d.variantTrim || d.trim;

      var founderHTML = `<div class="bst-about-founder">Bestest was founded by the former head of vehicle reviews and ratings at Kelley Blue Book and Autotrader, who's helped millions of shoppers choose the right car — and avoid the bad ones.</div>`;

      if (hasBespoke) {
        var trimHeading  = trimName ? `About the ${trimName} trim` : 'About this trim';
        var ymm = [d.year, d.make, modelName].filter(Boolean).join(' ');
        var modelHeading = ymm ? `About the ${ymm}` : 'About this model';

        var blocksHTML = [
          ['About this listing', bespoke.listingHtml ? '' : bespoke.listing],
          [trimHeading,           bespoke.trim],
          [modelHeading,          bespoke.model]
        ].filter(function(b) { return b[1]; }).map(function(b) {
          return `<div>
            <div class="bst-about-bespoke-h"><span class="bst-about-bespoke-check"></span>${escapeHtml(b[0])}</div>
            <p class="bst-about-bespoke-p">${escapeHtml(b[1])}</p>
          </div>`;
        }).join('');
  
        return `<div id="bst-about-block">
          <div class="bst-about-h1">This car isn't just good, it's Bestest.</div>
          <div class="bst-about-h2">It passed all our tests to get here.</div>
          <div class="bst-about-bespoke-blocks">${blocksHTML}</div>
          ${founderHTML}
        </div>`;
      }
  
      var noun = vehicleNoun(d.segment);
      var ymm  = [d.year, d.make, modelName].filter(Boolean).join(' ');
  
      var bullets = [
        {
          label: 'Recommended model',
          body: `The ${ymm} is a reliable, respected, well-reviewed ${noun} — the only kind you'll find on Bestest. Our banned list is more than 50 models long, in fact, because there's no such thing as a <strong class="bst-about-gd">Great Deal!</strong> on a used car any expert would tell you to avoid altogether.`
        },
        {
          label: 'Approved dealer',
          body: `Every Bestest listing comes from an established, reputable, factory-authorized dealership in Orange County, with most providing free vehicle history reports. No corner lots. No private sellers. Just dealers with more to gain by treating you right.`
        },
        {
          label: 'Qualified listing',
          body: `Three to five years old is the sweet spot for used cars, so we don't even list anything with more than five years or 50,000 miles on the clock. If it's on Bestest, it's a car we'd let our friends buy.`
        }
      ];
  
      var bulletsHTML = bullets.map(function(b) {
        return `<div class="bst-about-bullet">
          <div class="bst-about-bullet-check">${CHECK_CIRCLE_SVG}</div>
          <div class="bst-about-bullet-text"><strong>${b.label}</strong>&nbsp;${b.body}</div>
        </div>`;
      }).join('');
  
      return `<div id="bst-about-block">
        <div class="bst-about-h1">This car isn't just good, it's Bestest.</div>
        <div class="bst-about-h2">We've already done the research on this one.</div>
        <div class="bst-about-bullets">${bulletsHTML}</div>
        ${founderHTML}
      </div>`;
    }
  
    /* ── Below fold ── */
    function buildBelowFold(d) {
      var existing = document.getElementById('bst-below-fold');
      if (existing) existing.remove();
  
      var milesStr  = fmtMiles(d.miles);
      var driveLabel = {FWD:'Front-wheel drive',AWD:'All-wheel drive','4WD':'All-wheel drive',RWD:'Rear-wheel drive'}[d.drivetrain] || d.drivetrain;
      var driveShort = {FWD:'FWD',AWD:'AWD','4WD':'4WD',RWD:'RWD'}[d.drivetrain] || d.drivetrain;
      var mpgLabel  = d.cityMpg && d.hwyMpg ? d.cityMpg + ' / ' + d.hwyMpg + ' mpg' : '';
      var ptLabel   = powertrainLabel(d.powertrain);
      var isElectric = d.powertrain === 'BEV';
  
      /* The served facts section owns colors, mileage, VIN, stock no., engine, mpg and transmission, and
         (Jason, 11/11) drivetrain, body type and seating when it carries its drive and body rows. */
      var facts = factsSection();
      var owned = facts ? { 'Engine': 1, 'City MPG': 1, 'Hwy MPG': 1, 'Transmission': 1 } : {};
      if (facts && facts.querySelector('li[data-k="drive"]')) owned['Drivetrain'] = 1;
      if (facts && facts.querySelector('li[data-k="body"]')) { owned['Body type'] = 1; owned['Seating'] = 1; }
      function keep(r) { return r[1] && !owned[r[0]]; }

      var identityRows = [['Make',d.make],['Model',d.variantModel || d.model],['Year',d.year],['Trim',d.trim],['Condition','Used']].filter(function(r){return r[1];});
      var engineRows   = [
        ['Engine', d.engine],
        ['Fuel type', d.fuelType],
        ['City MPG', d.cityMpg],
        ['Hwy MPG', d.hwyMpg],
        ['Powertrain', ptLabel]
      ].filter(keep);
      var bodyRows     = [['Body type', d.bodyType || inferBodyType(d.segment)],['Drivetrain',d.drivetrain],['Transmission',d.transmission],['Seating',d.seating?d.seating+' passengers':'']].filter(keep);
      var colorRows    = [['Exterior',d.extColor],['Interior',d.intColor],['Mileage',milesStr?milesStr+' mi':''],['VIN',d.vin],['Stock no.',d.stockNo]].filter(function(r){return r[1] && !facts;});
  
      var mobileMpgLabel = isElectric ? 'MPGe' : 'MPG';
      var mobileSpecRows = [
        d.extColor ? specRow('Exterior', d.extColor) : '',
        d.intColor ? specRow('Interior', d.intColor) : '',
        driveShort ? specRow('Drive', driveShort) : '',
        d.engine ? specRow('Engine', d.engine) : '',
        mpgLabel ? specRow(mobileMpgLabel, d.cityMpg + ' / ' + d.hwyMpg) : '',
        d.transmission ? specRow('Trans.', d.transmission) : ''
      ].filter(Boolean).join('');
  
      var iconCells = [];
      if (d.extColor)       iconCells.push(iconCell(li('Paintbrush'), d.extColor + ' exterior'));
      if (d.intColor)       iconCells.push(iconCell(li('SwatchBook'), d.intColor + ' interior'));
      if (driveLabel)       iconCells.push(iconCell(awdSVG, driveLabel));
      if (d.engine)         iconCells.push(iconCell(engineSVG, d.engine));
      if (mpgLabel) {
        var fuelIcon = isElectric ? li('Zap') : li('Fuel');
        var fuelText = isElectric ? d.cityMpg + ' / ' + d.hwyMpg + ' MPGe' : mpgLabel;
        iconCells.push(iconCell(fuelIcon, fuelText));
      }
      if (d.transmission)   iconCells.push(iconCell(li('Cog'), d.transmission));
      var iconCols = Math.max(iconCells.length, 1);
  
      var bf = document.createElement('div');
      bf.id = 'bst-below-fold';
      bf.style.cssText = 'font-family:Montserrat,sans-serif;max-width:1400px;margin:0 auto;padding:0 24px;';
  
      var greenBlock = buildAboutBlock(d);
  
      /* 11/25 (Jason): with the facts section on the page these boxes only repeat its rows, so they are gone. */
      var cards = facts ? [] : [
        card('Vehicle identity', identityRows),
        card('Engine &amp; performance', engineRows),
        card('Body &amp; configuration', bodyRows),
        card('Colors &amp; listing info', colorRows)
      ];

      bf.innerHTML = [
        facts ? '' : [
        '<div class="bst-spec-icons" style="padding:20px 0;">',
          '<div style="display:grid;grid-template-columns:repeat(' + iconCols + ',1fr);gap:4px;">',
            iconCells.join(''),
          '</div>',
        '</div>',
        '<div class="bst-spec-rows" style="padding:14px 0;">',
          '<div class="bst-spec-rows-grid">' + mobileSpecRows + '</div>',
        '</div>'
        ].join(''),
        '<div style="padding:' + (facts ? '28px' : '8px') + ' 0 0;">',
          greenBlock,
        '</div>',
        cards.length ? [
        '<div style="padding:36px 0 0;">',
          '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;">',
            cards.join(''),
          '</div>',
        '</div>'
        ].join('') : '',
        '<div class="bst-below-end" style="padding-bottom:48px;"></div>',
      ].join('');
      if (facts) placeFacts(facts, bf);
  
      /* Above the nearby row when the page has one (11/17): nearby-row.js parks that row directly above the
         similar-cars wrap, so inserting at the wrap put the row above this block until it moved, and the
         block jumped ~94 px up on desktop (PageSpeed CLS 0.022). Before the row, the order is right whichever
         script runs first. */
      var simWrap = document.querySelector('.bst-similar-wrap');
      var nearRow = document.querySelector('[data-bst-nearby]');
      var anchor = nearRow && simWrap && nearRow.parentNode === simWrap.parentNode ? nearRow : simWrap;
      if (anchor) anchor.parentNode.insertBefore(bf, anchor);
    }
  
    /* ── Phone bars (12/17, the CarGurus pattern) ──
       Phones split the slim bar in two. Top: a thin info bar (back link, name, price · miles) that slides in once the
       name/price/miles block has scrolled off; the logo header stops sticking, so the top of the screen goes to the car.
       Bottom: the Check availability button, full width where the thumb is, once the main button box has scrolled off.
       The back link follows the crumb: "Back to results" (history.back, same as the crumb) after one of our lists, else
       "All used {model}s", the crumb's last link. The button keeps #bst-slim-cta, so lead-form.js, ask-jason.js, the
       unconfirmed relabel and the slim_cta GA event all work unchanged. Desktop keeps the one top bar.
       Styles ride here, not in css/vdp.css (pasted into the template head), so a pin bump alone ships them. */
    var PHONE_BARS_CSS = [
      '.navbar-2,.navbar-2 .navbar-wrapper{position:relative !important;top:auto !important}',
      'body{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}',
      'html body #bst-slim-bar.bsb-phone{display:block;padding:4px 16px 9px;gap:0}',
      '#bst-slim-bar.bsb-phone .bsb-body{display:flex;align-items:center;gap:10px;min-width:0}',
      '#bst-slim-bar.bsb-phone .bsb-nm{flex:0 1 auto;min-width:0}',
      /* optical alignment (12/17): the wreath's ink is centered on the text's cap-top-to-baseline span (name caps to
         price baseline, 33.7px at these sizes) with ~1px round-shape overshoot top and bottom, not on the line boxes,
         whose descender space below the price would sit it ~1px low */
      '#bst-slim-bar.bsb-phone .bsb-seal{flex:none;display:block;height:41px;padding:0;margin:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;transform:translateY(-1px)}',
      '#bst-slim-bar.bsb-phone .bsb-seal svg{height:41px;width:auto;display:block}',
      '#bst-slim-bar.bsb-phone.bsb-seal-left .bsb-seal{order:-1}',
      'html body #bst-slim-bar.bsb-phone .bsb-back{display:inline-flex;align-items:center;gap:2px;min-height:34px;margin-left:-4px;padding-right:12px;max-width:100%;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:700 15px/1 Montserrat,sans-serif;color:#217b49;text-decoration:none}',
      'html body #bst-slim-bar.bsb-phone .bsb-back svg{width:20px;height:20px;flex:none}',
      'html body #bst-slim-bar.bsb-phone .bsb-title{display:block !important;white-space:nowrap !important;overflow:hidden !important;text-overflow:ellipsis !important;font:700 16px/1.25 Montserrat,sans-serif !important;color:#0E1523}',
      'html body #bst-slim-bar.bsb-phone .bsb-meta{display:block !important;white-space:nowrap !important;font:500 14px/1.3 Montserrat,sans-serif !important;color:#333;margin-top:2px}',
      '#bst-cta-bar{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#fff;border-top:1px solid #e4e1d7;box-shadow:0 -2px 10px rgba(0,0,0,.07);padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));transform:translateY(110%);transition:transform .2s ease-out}',
      '#bst-cta-bar.bsb-visible{transform:none}',
      '#bst-cta-bar .bsb-cta{display:block;box-sizing:border-box;width:100%;text-align:center;background:#217b49;color:#fff !important;font:700 16px/1.2 Montserrat,sans-serif;padding:15px 16px;border-radius:8px;text-decoration:none}',
      '@media (prefers-reduced-motion:reduce){#bst-slim-bar,#bst-cta-bar{transition:none !important}}'
    ].join('');
    var BACK_CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

    function mountPhoneBars(d, mainCta) {
      if (!document.getElementById('bst-phone-bars-css')) {
        var st = document.createElement('style'); st.id = 'bst-phone-bars-css'; st.textContent = PHONE_BARS_CSS;
        document.head.appendChild(st);
      }
      /* back target: the crumb already decided (crumb IIFE above runs first) */
      var crumbBack = document.querySelector('.bst-crumb .bst-crumb-back');
      var links = document.querySelectorAll('.bst-crumb a.bst-crumb-link');
      var modelLink = !crumbBack && links.length ? links[links.length - 1] : null;
      var backLabel = crumbBack ? 'Back to results' : modelLink ? 'All used ' + plural(d.model || modelLink.textContent.trim()) : 'All used cars';   // 'GLC models', not 'Mercedes-Benz GLC models'
      var backHref = crumbBack ? crumbBack.getAttribute('href') : modelLink ? modelLink.getAttribute('href') : '/used-cars';

      var top = document.createElement('div');
      top.id = 'bst-slim-bar'; top.className = 'bsb-phone';
      top.innerHTML = '<a class="bsb-back" href="' + escapeHtml(backHref) + '">' + BACK_CHEVRON + escapeHtml(backLabel) + '</a>'
        + '<div class="bsb-body"><div class="bsb-nm"><div class="bsb-title">' + escapeHtml([d.year, d.make, d.model, d.trim].filter(Boolean).join(' ')) + '</div>'
        + '<div class="bsb-meta">' + escapeHtml([fmtPrice(d.price), d.miles ? fmtMiles(d.miles) + ' mi' : ''].filter(Boolean).join(' · ')) + '</div></div></div>';
      var bottom = document.createElement('div');
      bottom.id = 'bst-cta-bar';
      bottom.innerHTML = '<a class="bsb-cta" id="bst-slim-cta" data-bst-track="slim_cta" data-bst-vin="' + escapeHtml(d.vin) + '" data-bst-dealer="' + escapeHtml(d.dealerName)
        + '" href="' + escapeHtml(d.vdpUrl || '#') + '" target="_blank" rel="noopener">Check availability →</a>';
      document.body.appendChild(top);
      document.body.appendChild(bottom);

      top.querySelector('.bsb-back').addEventListener('click', function (e) {
        if (typeof gtag === 'function') gtag('event', 'back_link_click', { source: 'sticky_back', list: crumbBack ? 'results' : 'model' });
        if (!crumbBack || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;   // model link: a plain link
        e.preventDefault();
        if (window.history.length > 1) window.history.back();   // return to exact scroll/filters, as the crumb does
        else window.location.href = backHref;
      });

      /* 12/17 (Jason): the Bestest-approved wreath as a badge as tall as the name + price/miles lines, right after
         them (class bsb-seal-left puts it ahead of them), cloned from the approved panel once lead-form.js has drawn
         it (same as the cut card). A long name truncates before the badge, so it always shows. Tapping it scrolls
         back to that panel. */
      var sealTries = 0;
      (function seal() {
        var src = document.querySelector('.bst-award .bst-award-seal svg');
        if (src && !top.querySelector('.bsb-seal')) {
          var btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'bsb-seal'; btn.setAttribute('aria-label', 'Bestest approved: see why');
          btn.appendChild(src.cloneNode(true));
          btn.addEventListener('click', function () {
            var panel = document.querySelector('.bst-award');
            if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (typeof gtag === 'function') gtag('event', 'sticky_seal_click', {});
          });
          top.querySelector('.bsb-body').appendChild(btn);
        } else if (!src && sealTries++ < 20) setTimeout(seal, 300);
      })();

      /* each bar shows once its marker has scrolled above the screen. Checked on every scroll frame, not with an
         IntersectionObserver: a fast flick can carry a small marker from below the screen to above it between two
         observer checks, and then the bar never came in (12/17, seen on the live CR-V page). */
      /* The top bar's marker is the last line of the price block (location, else miles), looked up on every check:
         pattern B draws those lines after this runs, and a marker fixed at mount fell back to the H1, so the bar came
         in while the price was still on screen (Jason 12/17, "coming in a little early"). */
      var pending = false;
      var place = function () {
        pending = false;
        var infoMark = document.querySelector('.bstb-rail-loc') || document.querySelector('.bstb-rail-miles') || document.querySelector('h1');
        var topOn = !!infoMark && infoMark.getBoundingClientRect().bottom < 0;
        top.classList.toggle('bsb-visible', topOn);
        bottom.classList.toggle('bsb-visible', !!mainCta && mainCta.getBoundingClientRect().bottom < 0);
      };
      var queue = function () { if (!pending) { pending = true; requestAnimationFrame(place); } };
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue);
      place();
    }

    /* ── Slim sticky bar ── */
    function mountSlimBar(d) {
      var existing = document.getElementById('bst-slim-bar');
      if (existing) existing.remove();
      var oldCtaBar = document.getElementById('bst-cta-bar');
      if (oldCtaBar) oldCtaBar.remove();
      if (window.matchMedia && window.matchMedia('(max-width: 600px)').matches) {
        mountPhoneBars(d, document.getElementById('bst-main-cta-frame'));
        return;
      }
      var milesStr   = fmtMiles(d.miles);
      var priceStr   = fmtPrice(d.price);
      var titleText  = [d.year, d.make, d.model, d.trim].filter(Boolean).join(' ');
      var vdpUrlSafe = escapeHtml(d.vdpUrl || '#');
      // 88x64 thumb reuses the photo the hero already loaded (same URL, so the browser cache serves it and
      // Cloudinary makes no extra size). The old w_176 thumb was ~12% of daily transformations (12/3), on the free
      // plan's 25-credit cap. Until the hero has loaded the thumb waits for it, so it never competes with the LCP
      // image; with no hero on the page it falls back to the 640px card photo Cloudinary already holds.
      var heroEl     = document.querySelector('img[data-bst-hero]');
      var heroReady  = heroEl && heroEl.complete && heroEl.currentSrc;
      var thumbUrl   = heroReady ? heroEl.currentSrc : (heroEl ? '' : (d.heroImage || ''));
      var thumbWait  = !!(heroEl && !heroReady);

      var bar = document.createElement('div');
      bar.id = 'bst-slim-bar';
      bar.innerHTML = [
        (thumbUrl ? '<img src="' + escapeHtml(thumbUrl) + '" alt="" width="88" height="64" fetchpriority="low" decoding="async">'
                  : thumbWait ? '<img alt="" width="88" height="64" decoding="async" hidden>' : ''),
        '<div class="bsb-text">',
          '<div class="bsb-title">' + escapeHtml(titleText) + '</div>',
          '<div class="bsb-meta">' + escapeHtml(d.dealerName) + ' · ' + escapeHtml(milesStr) + ' miles</div>',
        '</div>',
        '<div class="bsb-actions">',
          '<div class="bsb-price">' + priceStr + '</div>',
          '<a class="bsb-cta" id="bst-slim-cta" data-bst-track="slim_cta" data-bst-vin="' + escapeHtml(d.vin) + '" data-bst-dealer="' + escapeHtml(d.dealerName) + '" href="' + vdpUrlSafe + '" target="_blank" rel="noopener">Check availability →</a>',
        '</div>',
      ].join('');
      document.body.appendChild(bar);
      if (thumbWait) {
        var fillThumb = function () {
          var im = bar.querySelector('img'), src = heroEl.currentSrc || d.heroImage || '';
          if (im && src) { im.src = src; im.hidden = false; }
        };
        heroEl.addEventListener('load', fillThumb, { once: true });
        heroEl.addEventListener('error', function () { setTimeout(fillThumb, 0); }, { once: true });
      }
  
      var mainCta = document.getElementById('bst-main-cta-frame');
      if (!mainCta) return;
      var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          var ctaIsAboveViewport = entry.boundingClientRect.bottom < 0;
          bar.classList.toggle('bsb-visible', ctaIsAboveViewport);
        });
      }, { threshold: 0, rootMargin: '0px' });
      observer.observe(mainCta);
    }
  
    /* ── GA4 ──
       Fires a tagged view_vdp pageview on load, then one event per dealer-bound
       click. Every event carries vehicle context (make, model, year, segment,
       trim, dealer, price) from the data div via vp, so GA4 can slice engagement
       and CTR by model and tally clicks by dealer. Add data-bst-track="source"
       to any anchor/button to track it; optional data-bst-vin / data-bst-dealer
       override the page vehicle's vin / dealer for that element. */
    function setupGA4(d) {
      /* Vehicle context merged into every VDP event. Per-element data-bst-vin /
         data-bst-dealer override vin / dealer_name (params win over vp below), so
         a similar-card click is attributed to the card's own vin/dealer while the
         page vehicle's make/model/segment ride along. */
      var vp = {
        vin:           d.vin,
        model_year:    d.year,
        vehicle_make:  d.make,
        vehicle_model: d.model,
        vehicle_trim:  d.trim,
        segment:       d.segment,
        dealer_name:   d.dealerName,
        listing_price: d.price
      };
      if (d.layout) vp.vdp_layout = d.layout;   /* pattern B pages, for the Phase 4 GA4 read */
  
      function fire(name, params) { if (typeof gtag === 'function') gtag('event', name, Object.assign({}, vp, params || {})); }
  
      /* Tagged pageview — the denominator for per-model engagement and CTR. */
      fire('view_vdp', {});
  
      var EVENT_MAP = {
        'main_cta':            'dealer_referral_click',
        'slim_cta':            'dealer_referral_click_sticky',
        'phone_chip':          'dealer_phone_tap',
        'email_chip':          'dealer_email_tap',
        'bespoke_dealer_link': 'dealer_referral_click_bespoke',
        'dealer_page_link':    'dealer_page_click',   // internal: the store's /dealers/ page, not a referral
        'carfax_link':         'carfax_link_click',
        'similar_card':        'similar_listing_click',
        'segment_link':        'segment_link_click',
        'more_segment':        'back_link_click'
      };
  
      document.addEventListener('click', function(e) {
        var t = e.target.closest('[data-bst-track], a.bst-carfax-link, .bst-sc');
        if (!t) return;
  
        var source = t.getAttribute('data-bst-track');
        if (!source && t.classList.contains('bst-carfax-link')) source = 'carfax_link';
        if (!source && t.classList.contains('bst-sc')) source = 'similar_card';
        if (!source) return;
  
        /* Skip back-link "back" actions — the standalone back-link embed fires
           its own GA event because it calls preventDefault. */
        if (source === 'back_to_segment' || source === 'back_to_results') return;
  
        var eventName = EVENT_MAP[source] || 'dealer_referral_click';
        var params = {
          source: source,
          link_url: t.href || ''
        };
        var vin = t.getAttribute('data-bst-vin');
        var dealer = t.getAttribute('data-bst-dealer');
        if (vin)    params.vin = vin;
        if (dealer) params.dealer_name = dealer;
  
        fire(eventName, params);
      });
    }
  
    /* ── Linkify external dealer URLs in bespoke paragraphs ──
       Auto-styles + tags any anchor inside the green box that points off-site,
       so they pick up Carfax-link styling and GA4 tracking automatically. */
    /* Styles for the rich listing section. Also in css/vdp.css; carried here so a vdp.js
       pin change alone is enough (the template head inlines vdp.css). A link to
       #check-availability opens the lead form. */
    var RICH_CSS = [
      /* the column (style D, Jason 10/27): a 700px measure (~66 characters a line), no box; serif stays with Jason's take */
      '.bst-listing-card{max-width:700px;margin:0 0 28px;font-family:Montserrat,sans-serif}',
      '.bst-listing-h{font:800 20px/1.3 Montserrat,sans-serif;color:#1a1a1a;margin:0 0 12px}',
      '.bst-about-rich p{font:400 16px/1.7 Montserrat,sans-serif;color:#1a1a1a;margin:0 0 12px}',
      '.bst-about-rich p:last-child{margin-bottom:0}',
      '.bst-about-rich p:first-child strong{font-weight:600;font-size:17px;line-height:1.5;color:#155539}',   /* the lead */
      '.bst-about-rich strong{font-weight:600;color:#155539}',
      '.bst-about-rich h3,.bst-listing-h3{font:800 16px/1.35 Montserrat,sans-serif;color:#155539;margin:22px 0 8px}',
      '.bst-about-rich a{color:#217b49;text-decoration:underline}',
      '.bst-about-rich ul,.bst-about-rich ol{margin:0 0 12px 22px;padding:0}',
      '.bst-listing-qs{margin-top:4px}',
      '#bst-about-block{max-width:700px}',
      /* Pattern B cards sit at the column's width (10/27 style D) */
      'body.bstb .bstb-card{max-width:700px;box-sizing:border-box}',
      'body.bstb .bst-listing-card .bstb-card{margin:22px 0 26px}',
      '.bst-about-bespoke-p,.bst-about-bullet-text,.bst-about-founder{font-family:Montserrat,sans-serif}',
      '@media(max-width:600px){.bst-listing-h{font-size:18px}.bst-about-rich p{font-size:15px}.bst-about-rich p:first-child strong{font-size:16px}}'
    ].join('');

    function richListingStyles() {
      if (document.getElementById('bst-about-rich-css')) return;
      var st = document.createElement('style');
      st.id = 'bst-about-rich-css';
      st.textContent = RICH_CSS;
      document.head.appendChild(st);
      document.addEventListener('click', function(e) {
        var a = e.target.closest && e.target.closest('.bst-about-rich a[href="#check-availability"]');
        if (!a) return;
        e.preventDefault();
        var cta = document.getElementById('bst-main-cta');
        if (cta) cta.click();
      });
    }

    function styleBespokeLinks(d) {
      /* The store's own page on Bestest (the facts section's dealer row): its own event, never a referral. */
      [].forEach.call(document.querySelectorAll('.bst-facts a[href*="/dealers/"], .bst-facts-dealer a[href*="/dealers/"], .bst-about-rich a[href*="/dealers/"]'), function (a) {
        var m = DEALER_PAGE_RE.exec(a.getAttribute('href') || '');
        if (!m) return;
        a.setAttribute('href', m[1]);
        a.setAttribute('data-bst-track', 'dealer_page_link');
        if (d.vin) a.setAttribute('data-bst-vin', d.vin);
        if (d.dealerName) a.setAttribute('data-bst-dealer', d.dealerName);
      });
      var box = document.getElementById('bst-about-block');
      if (!box) return;
      var anchors = box.querySelectorAll('a[href]');
      anchors.forEach(function(a) {
        var href = a.getAttribute('href') || '';
        if (!href) return;
        var isExternal = /^https?:\/\//i.test(href) && href.indexOf(window.location.host) === -1;
        var isCarfax   = /carfax\.com/i.test(href);
        if (!isExternal) return;
  
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
  
        if (!a.hasAttribute('data-bst-track')) {
          a.setAttribute('data-bst-track', isCarfax ? 'carfax_link' : 'bespoke_dealer_link');
        }
        if (d.vin && !a.hasAttribute('data-bst-vin')) a.setAttribute('data-bst-vin', d.vin);
        if (d.dealerName && !a.hasAttribute('data-bst-dealer')) a.setAttribute('data-bst-dealer', d.dealerName);
  
        if (!a.classList.contains('bst-carfax-link')) {
          a.classList.add('bst-carfax-link');
        }
      });
    }
  
    /* ── Similar listings ── */
    function readItemsFromList(selector) {
      var wrap = document.querySelector(selector);
      if (!wrap) return [];
      var items = wrap.querySelectorAll('.w-dyn-item[data-vin]');
      var out = [];
      items.forEach(function(el) {
        var vin = el.getAttribute('data-vin');
        if (!vin) return;
        out.push({
          vin:       vin,
          slug:      el.getAttribute('data-slug') || '',
          year:      el.getAttribute('data-year')      || '',
          make:      el.getAttribute('data-make')      || '',
          model:     el.getAttribute('data-model')     || '',
          trim:      el.getAttribute('data-trim')      || '',
          price:     parseFloat(el.getAttribute('data-price')) || 0,
          miles:     parseFloat(el.getAttribute('data-miles')) || 0,
          hero:      el.getAttribute('data-hero-image-url') || '',
          dealer:    el.getAttribute('data-dealer-name')    || '',
          dealerCity: el.getAttribute('data-dealer-city')   || ''
        });
      });
      return out;
    }
  
    function readServedSimilar() {
      var box = document.querySelector('.bst-sim-served');
      if (!box) return null;
      var h = box.querySelector('h2'), items = [];
      [].forEach.call(box.querySelectorAll('a[data-vin]'), function (a) {
        var slug = (a.getAttribute('href') || '').replace(/^\/used\//, '');
        items.push({
          vin: a.getAttribute('data-vin'), slug: slug, name: a.getAttribute('data-name') || '',
          price: parseFloat(a.getAttribute('data-price')) || 0, miles: parseFloat(a.getAttribute('data-miles')) || 0,
          hero: a.getAttribute('data-hero') || '', dealer: a.getAttribute('data-dealer') || ''
        });
      });
      box.parentNode.removeChild(box);
      if (!h || items.length < MIN_RESULTS) return null;
      return { heading: (h.textContent || '').trim(), items: items };
    }

    function pickRandom(arr, n) {
      var a = arr.slice();
      var result = [];
      for (var i = 0; i < n && a.length > 0; i++) {
        var idx = Math.floor(Math.random() * a.length);
        result.push(a.splice(idx, 1)[0]);
      }
      return result;
    }
  
    function scCardHTML(item) {
      var name   = item.name || [item.year, item.make, item.model, item.trim].filter(Boolean).join(' ');
      var dealer = dealerDisplay((item.dealer || '').replace(/, CA$/i, ''));
      var miles  = item.miles ? Math.round(item.miles).toLocaleString('en-US') + ' mi' : '';
      var price  = item.price ? '$' + Math.round(item.price).toLocaleString('en-US') : '';
      var img    = item.hero || '';
      var url    = '/used/' + (item.slug || item.vin);
      return '<a class="bst-sc" data-bst-track="similar_card" data-bst-vin="' + escapeHtml(item.vin) + '" data-bst-dealer="' + escapeHtml(item.dealer || '') + '" href="' + url + '">'
        + (img ? '<img class="bst-sc-img" src="' + escapeHtml(img) + '" alt="' + escapeHtml(name) + '" loading="lazy">' : '<div class="bst-sc-img"></div>')
        + '<div class="bst-sc-body">'
        + '<div class="bst-sc-checks">'
        + '<div class="bst-sc-check">' + CHECK_SVG_SM + ' Recommended model</div>'
        + '<div class="bst-sc-check">' + CHECK_SVG_SM + ' Approved dealer</div>'
        + '<div class="bst-sc-check">' + CHECK_SVG_SM + ' Qualified listing</div>'
        + '</div>'
        + '<div class="bst-sc-name">' + escapeHtml(name) + '</div>'
        + '<div class="bst-sc-dealer">' + escapeHtml(dealer) + '</div>'
        + '<div class="bst-sc-miles">' + escapeHtml(miles) + '</div>'
        + '<div class="bst-sc-price">' + escapeHtml(price) + '</div>'
        + '</div></a>';
    }
  
    /* 11/30 (Gemini review): a car in the same-model row is not shown again in the auto-center row below it. The rows
       come from two scripts in either order, so wait (up to ~6 s) until both are drawn, then drop the repeats from the
       auto-center row. */
    function dedupeNearby() {
      var n = 0;
      (function run() {
        var same = document.getElementById('bst-same-model-row'), near = document.querySelector('[data-bst-nearby] .bst-nr-cards');
        if (same && near && same.querySelector('a[href]')) {
          var seen = {};
          [].forEach.call(same.querySelectorAll('a[href]'), function (a) { seen[a.pathname.replace(/\/$/, '')] = 1; });
          [].forEach.call(near.querySelectorAll('a.bst-nr-card'), function (a) { if (seen[a.pathname.replace(/\/$/, '')]) a.parentNode.removeChild(a); });
          return;
        }
        if (++n < 24) setTimeout(run, 250);
      })();
    }

    function buildSimilar(d) {
      var modelSection = document.getElementById('bst-same-model-section');
      var modelRow     = document.getElementById('bst-same-model-row');
      var modelHeading = document.getElementById('bst-same-model-heading');
      var segSection   = document.getElementById('bst-same-segment-section');
      var segRow       = document.getElementById('bst-same-segment-row');
      var segHeading   = document.getElementById('bst-same-segment-heading');
  
      /* 12/16 (Jason: "lead with as similar as possible ... customize the header to be as accurate as possible ... what's
         best for seo/geo"): the pipeline picks the five cars most like this one and serves them at the foot of
         facts-html (.bst-sim-served, hidden by class), an h2 that names them plus five plain links, so crawlers read
         both. Here they become the photo row in that order (no random draw) under that heading, and the served copy is
         removed. Nothing served (switch off, too few alike cars) = the Webflow hidden list as before. */
      var served = readServedSimilar();
      if (served && modelRow && modelSection) {
        if (modelHeading && modelHeading.tagName !== 'H2') {
          var h2 = document.createElement('h2');
          h2.id = modelHeading.id;
          h2.setAttribute('style', modelHeading.getAttribute('style') || '');
          h2.style.marginTop = '0';
          h2.style.fontFamily = "'Montserrat',sans-serif";
          h2.style.lineHeight = '1.3';
          modelHeading.parentNode.replaceChild(h2, modelHeading);
          modelHeading = h2;
        }
        if (modelHeading) modelHeading.textContent = served.heading;
        modelSection.setAttribute('data-bst-heading', served.heading);
        modelRow.innerHTML = served.items.map(scCardHTML).join('');
        modelSection.style.display = '';
      }

      var modelPool = served ? [] : readItemsFromList('.bst-same-model-list');
      if (!served && modelPool.length === 0) {
        modelPool = readItemsFromList('.best-same-model-list');
      }
  
      if (modelPool.length >= MIN_RESULTS) {
        if (modelHeading) modelHeading.textContent = 'More ' + makeModel(d.make, d.model) + ' listings';
        if (modelRow) modelRow.innerHTML = pickRandom(modelPool, SHOW_COUNT).map(scCardHTML).join('');
        if (modelSection) modelSection.style.display = '';
      }
  
      var segPool = readItemsFromList('.bst-same-segment-list');
  
      if (segPool.length >= MIN_RESULTS) {
        if (segHeading && d.segment) segHeading.textContent = 'More ' + d.segment + ' listings';
        if (segRow) segRow.innerHTML = pickRandom(segPool, SHOW_COUNT).map(scCardHTML).join('');
        if (segSection) segSection.style.display = '';
      }
      dedupeNearby();
    }
  

    /* ── Pattern B modules (Phase 3): mock v13, built from the vdp/1 block ──
       Spec: staged/vdp-full-mock-2026-10-23/build_mock.py. Runs only for slugs on
       TEST_SLUGS (?bstb=0 shows the old page, ?bstb=1 forces it on any car with a block).
       Every module is all or nothing: a missing input drops it, nothing is guessed.
       Text comes from the server-rendered .bst-vdp-body rich text (vdp_body_html), split
       at each h2 into the ids in content.sections, and is moved (not copied) into place. */
    var TEST_SLUGS = ['2024-toyota-rav4-se-042833', '2023-hyundai-tucson-sel-242351'];

    function patternBOn(b) {
      if (!b || !b.listing || !b.bestest) return false;
      var q = ''; try { q = new URLSearchParams(window.location.search).get('bstb') || ''; } catch (e) {}
      if (q === '0') return false;
      return true;   // 10/27: on for every car with a block (was: TEST_SLUGS or ?bstb=1)
    }

    /* The site's one model-plural rule (lead-form.js modelPlural, vdp_facts.model_plural): 'CR-Vs', '3 Series',
       'ES models', 'Priuses'. 11/27: the block now reaches every class, where name + 's' gave '3 Seriess'. */
    function plural(name) {
      var md = String(name || ''), last = md.split(/\s/).pop();
      if (/series$/i.test(md)) return md;
      if (/^[A-Z]{2,3}$/.test(last) || last === 'S') return md + ' models';
      return /(s|x|z|ch|sh)$/.test(md) ? md + 'es' : md + 's';
    }
    function ordinal(n) {
      n = Math.round(n);
      var t = n % 100 >= 10 && n % 100 <= 20 ? 'th' : ({1: 'st', 2: 'nd', 3: 'rd'})[n % 10] || 'th';
      return n + t;
    }
    function fmtDate(iso) {
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
      if (!m) return '';
      var mon = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'][+m[2] - 1];
      return mon + ' ' + (+m[3]) + ', ' + m[1];
    }
    function listPhrase(a) {
      return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
    }

    /* 11/30: the pipeline owns the feature-highlights section (vdp_render content.features_owned, or a served
       "features" section) and this page draws the block (Pattern B). */
    function featuresOwned(b) {
      if (!b || !b.content || !patternBOn(b)) return false;
      return !!b.content.features_owned || (b.content.sections || []).indexOf('features') > -1;
    }

    /* 11/30: "{year} {make} {model} {trim} feature highlights" (locked mock v8), served in .bst-vdp-body as the
       "features" section: the h2, an optional rank sentence, then labelled lists ("Over the LX, the EX adds",
       "Carried over from the LX", "Standard on the LX", "Also standard on the EX"). Drawn as an H3 in the
       "What to know" column where the Airtable trim paragraph used to sit; the nodes are moved, not copied. */
    function mFeatures(nodes, asCard) {
      if (!nodes || !nodes.length) return null;
      if (!document.getElementById('bst-feat-css')) {
        var css = document.createElement('style');
        css.id = 'bst-feat-css';
        css.textContent = '.bst-feat p.bst-feat-sub{font:800 12.5px/1.2 Montserrat,sans-serif!important;letter-spacing:.07em;text-transform:uppercase;color:#155539!important;margin:16px 0 6px!important}'
          + '.bst-feat > p:not(.bst-feat-sub){margin:0 0 4px!important}'
          + '.bst-feat p.bst-feat-sub strong{font:inherit;color:inherit}'
          + '.bst-feat ul{list-style:none;margin:0 0 4px;padding:0;columns:2;column-gap:32px}'
          + '.bst-feat li{font:500 15px/1.45 Montserrat,sans-serif;color:#0E1523;padding:5px 0 5px 24px;margin:0;position:relative;break-inside:avoid}'
          + '.bst-feat li:before{content:"";position:absolute;left:3px;top:10px;width:10px;height:5px;border-left:2px solid #217b49;border-bottom:2px solid #217b49;transform:rotate(-45deg)}'
          + '@media(max-width:767px){.bst-feat ul{columns:1}}';
        document.head.appendChild(css);
      }
      var h = nodes[0], wrap = document.createElement('div');
      wrap.className = 'bst-about-rich bst-feat';
      nodes.slice(1).forEach(function (n) {
        if (n.tagName === 'P' && n.children.length === 1 && n.children[0].tagName === 'STRONG' && n.textContent.trim() === n.children[0].textContent.trim()) n.className = 'bst-feat-sub';
        wrap.appendChild(n);
      });
      var h3 = document.createElement('h3');
      h3.className = 'bst-listing-h3';
      h3.textContent = (h.textContent || '').trim();
      if (h.parentNode) h.parentNode.removeChild(h);
      if (asCard) {
        var h2 = document.createElement('h2'); h2.className = 'bstb-h2s'; h2.textContent = h3.textContent;
        return section('bstb-features', [h2, wrap]);
      }
      var frag = document.createDocumentFragment();
      frag.appendChild(h3); frag.appendChild(wrap);
      return {frag: frag, h3: h3};
    }

    function bodySections(b) {
      var el = document.querySelector('.bst-vdp-body');
      var out = {};
      if (!el) return out;
      var ids = (b.content && b.content.sections) || [], cur = null, i = -1;
      [].slice.call(el.children).forEach(function (n) {
        if (n.tagName === 'H2') { i++; cur = ids[i] || null; if (cur) out[cur] = []; }
        if (cur) out[cur].push(n);
      });
      return out;
    }

    function section(cls, nodes) {
      var sec = document.createElement('section');
      sec.className = 'bstb-card ' + cls;
      nodes.forEach(function (n) { sec.appendChild(n); });
      return sec;
    }

    function mListing(nodes) {
      if (!nodes || !nodes.length) return null;
      var sec = section('bstb-listing', nodes);
      sec.querySelector('h2').className = 'bstb-h2s';
      [].forEach.call(sec.querySelectorAll('a[href="#check-availability"]'), function (a) { a.classList.add('bstb-open-lead'); });
      return sec;
    }

    /* 11/27: "This {year} {make} {model} {trim} is still under factory warranty" (mock v8). Served in .bst-vdp-body as
       the "warranty" section only where the pipeline is sure coverage remains; drawn as its own card after the listing
       copy. The check-availability link opens the lead form, as in the listing card. */
    function mWarranty(b, nodes) {
      if (!nodes || !nodes.length) return null;
      var sec = section('bstb-warranty', nodes);
      sec.querySelector('h2').className = 'bstb-h2s';
      [].forEach.call(sec.querySelectorAll('a[href="#check-availability"]'), function (a) { a.classList.add('bstb-open-lead'); });
      var t = b && b.bestest && b.bestest.warranty;
      if (t && t.rows && t.rows.length) wTable(sec, t);
      return sec;
    }

    /* 12/2 (Jason: "should some of that be in a table? ... pop a little more ... maybe even a button up top"; mock
       staged/warranty-card-2026-12-02). Where the pipeline sends bestest.warranty (VDP_WARRANTY_TABLE=1), the card
       takes the resale check's look: eyebrow, the served heading, a table (coverage + term | runs until | miles left,
       a decorative miles-left bar), the notes sentence and a "Confirm dates with the dealer" button that opens the
       lead form. The served paragraph says the same facts as sentences for crawlers; it is swapped for the table, and
       the certified line after it stays as small print. */
    var WR_SHIELD = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '
      + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'
      + '<path d="m9 12 2 2 4-4"/></svg>';
    function wTable(sec, t) {
      var h2 = sec.querySelector('h2'), prose = sec.querySelector('p');
      if (!h2 || !prose) return;
      sec.id = 'warranty';
      sec.classList.add('bstb-wr');
      h2.insertAdjacentHTML('beforebegin', '<p class="bstb-wr-eye">' + WR_SHIELD + escapeHtml(t.eyebrow || 'Factory warranty') + '</p>');
      var lastChain = null;
      var rows = t.rows.map(function (r, i) {
        /* a chain = one kind of coverage carried by two warranties in turn (original, then certified): no header,
           a rail joins the rows and "Then" marks the handoff (12/2, Jason: say what it covers, nothing more) */
        var next = t.rows[i + 1], inChain = !!r.chain, newChain = inChain && r.chain !== lastChain;
        var endChain = inChain && !(next && next.chain === r.chain);
        var then = inChain && !newChain ? '<em class="bstb-wr-then">Then</em>' : '';
        lastChain = r.chain || null;
        var until = r.post
          ? '<b>' + escapeHtml(r.until) + '</b><span>' + escapeHtml(r.post) + '</span>'
          : r.until_sub
          ? '<b class="bstb-wr-soft">' + escapeHtml(r.until) + '</b><span>' + escapeHtml(r.until_sub) + '</span>'
          : (r.pre ? '<em>' + escapeHtml(r.pre) + '</em>' : '') + '<b' + (r.pre ? '' : ' class="bstb-wr-soft"') + '>' + escapeHtml(r.until) + '</b>';
        var left = r.left_text ? '<b>' + escapeHtml(r.left_text) + '</b>' + (r.left_sub ? '<span>' + escapeHtml(r.left_sub) + '</span>' : '')
          : r.left
          ? '<em>' + escapeHtml(r.left_pre || 'About') + '</em><b>' + Number(r.left).toLocaleString('en-US') + '</b>'
            + '<span class="bstb-wr-bar" aria-hidden="true"><i style="width:' + Math.max(4, Math.min(100, Math.round(100 * r.left / r.limit))) + '%"></i></span>'
            /* 12/4 (Jason: "shouldn't the little bar be 25/60th?"): the bar is what's left, like a fuel gauge, so it
               says out of what */
            + (r.limit ? '<span>of ' + Number(r.limit).toLocaleString('en-US') + '</span>' : '')
          : '<b class="bstb-wr-soft">None</b>';
        var cert = /certified/i.test(r.tag || '');
        var tag = r.tag ? '<i class="bstb-wr-tag' + (cert ? ' bstb-wr-cert' : '') + '">' + escapeHtml(r.tag) + '</i>' : '';
        var cls = inChain ? ' class="bstb-wr-seg' + (cert ? ' bstb-wr-seg-cert' : '') + (endChain ? ' bstb-wr-seg-end' : '') + '"' : '';
        return '<tr' + cls + '><th scope="row">' + then + tag + '<b>' + escapeHtml(r.name) + '</b><span>' + escapeHtml(r.sub) + '</span></th>'
          + '<td data-l="Runs until">' + until + '</td><td data-l="Miles left">' + left + '</td></tr>';
      }).join('');
      prose.insertAdjacentHTML('beforebegin',
        '<table class="bstb-wr-t"><thead><tr><th>Coverage</th><th>Runs until</th><th>Miles left</th></tr></thead><tbody>' + rows + '</tbody></table>'
        + (t.notes ? '<p class="bstb-wr-notes">' + escapeHtml(t.notes) + '</p>' : '')
        + '<p class="bstb-wr-cta"><a class="bstb-wr-btn bstb-open-lead" href="#check-availability">' + escapeHtml(t.cta || 'Confirm dates with the dealer') + ' &rarr;</a></p>');
      prose.remove();
      [].forEach.call(sec.querySelectorAll('p:not([class])'), function (p) { p.className = 'bstb-wr-small'; });
      if (document.getElementById('bstb-wr-css')) return;
      var css = document.createElement('style');
      css.id = 'bstb-wr-css';
      css.textContent = '.bstb-card.bstb-wr{background:#eef6f1!important;border:1.5px solid #217b49!important;border-radius:14px!important;padding:18px 22px 16px!important;box-shadow:none!important;scroll-margin-top:96px}'
        + '.bstb-wr p{margin:0!important}'
        + '.bstb-wr .bstb-wr-eye{display:flex;align-items:center;gap:7px;font:700 11px/1 Montserrat,sans-serif!important;letter-spacing:2px;text-transform:uppercase;color:#1a6f4a!important;margin:0 0 8px!important}'
        + '.bstb-wr h2.bstb-h2s{font:800 19px/1.25 Montserrat,sans-serif!important;color:#0E1523!important;letter-spacing:-.2px;margin:0 0 14px!important}'
        + '.bstb-wr-t{width:100%;border-collapse:separate;border-spacing:0;background:#fff;border:1px solid #cfe3d7;border-radius:12px;overflow:hidden;font-family:Montserrat,sans-serif;margin:0 0 12px}'
        + '.bstb-wr-t thead th{font:700 11px/1.2 Montserrat,sans-serif;letter-spacing:1px;text-transform:uppercase;color:#4b5563;text-align:left;padding:10px 14px;background:#f6faf7;border-bottom:1px solid #e3e7e4}'
        + '.bstb-wr-t tbody th{width:46%}'
        + '.bstb-wr-t tbody th,.bstb-wr-t td{padding:13px 14px;vertical-align:top;text-align:left;border-bottom:1px solid #eef1ef}'
        + '.bstb-wr-t tbody tr:last-child th,.bstb-wr-t tbody tr:last-child td{border-bottom:0}'
        + '.bstb-wr-t tbody th b{display:block;font:800 15.5px/1.25 Montserrat,sans-serif;color:#0E1523}'
        + '.bstb-wr-t th span,.bstb-wr-t td span{display:block;font:500 13px/1.4 Montserrat,sans-serif;color:#4b5563;margin-top:3px}'
        + '.bstb-wr-t em{display:block;font:600 12.5px/1.2 Montserrat,sans-serif;font-style:normal;color:#1a6f4a;margin-bottom:2px}'
        + '.bstb-wr-t td b{display:block;white-space:nowrap;font:800 22px/1.2 Montserrat,sans-serif;color:#155539;letter-spacing:-.3px}'
        + '.bstb-wr-t td b.bstb-wr-soft{white-space:normal;font-size:15.5px;color:#0E1523;letter-spacing:0}'
        + '.bstb-wr-t .bstb-wr-bar{display:block;height:6px;border-radius:3px;background:#e3e7e4;margin-top:8px;max-width:150px;overflow:hidden}'
        + '.bstb-wr-t .bstb-wr-bar i{display:block;height:100%;background:#31b56b;border-radius:3px}'
        + '.bstb-wr .bstb-wr-notes{font:500 14.5px/1.55 Montserrat,sans-serif!important;color:#0E1523!important;margin:0 0 12px!important}'
        + '.bstb-wr .bstb-wr-cta{margin:0 0 12px!important}'
        + '.bstb-wr a.bstb-wr-btn{display:inline-block;background:#1a6f4a;color:#fff!important;text-decoration:none!important;font:700 14.5px/1 Montserrat,sans-serif;padding:13px 18px;border-radius:10px}'
        + '.bstb-wr .bstb-wr-small{font:500 13.5px/1.5 Montserrat,sans-serif!important;color:#374151!important;margin:0 0 6px!important}'
        + '.bstb-wr-t i.bstb-wr-tag{display:inline-block;font:700 10px/1 Montserrat,sans-serif;font-style:normal;letter-spacing:1px;text-transform:uppercase;color:#4b5563;border:1px solid #cfd5d1;border-radius:999px;padding:4px 7px 3px;margin:0 0 6px}'
        + '.bstb-wr-t i.bstb-wr-tag.bstb-wr-cert{color:#fff;background:#1a6f4a;border-color:#1a6f4a}'
        + '.bstb-wr-t tr.bstb-wr-seg th,.bstb-wr-t tr.bstb-wr-seg td{border-bottom:0;padding-top:8px;padding-bottom:8px}'
        + '.bstb-wr-t tr.bstb-wr-seg th{padding-left:30px;position:relative}'
        + '.bstb-wr-t tr.bstb-wr-seg th:before{content:"";position:absolute;left:16px;top:8px;bottom:8px;width:3px;border-radius:2px;background:#cfd5d1}'
        + '.bstb-wr-t tr.bstb-wr-seg-cert th:before{background:#31b56b}'
        + '.bstb-wr-t tr.bstb-wr-seg-end th,.bstb-wr-t tr.bstb-wr-seg-end td{border-bottom:1px solid #eef1ef;padding-bottom:14px}'
        + '.bstb-wr-t tr.bstb-wr-seg-end:last-child th,.bstb-wr-t tr.bstb-wr-seg-end:last-child td{border-bottom:0}'
        + '.bstb-wr-t tr.bstb-wr-seg th b{font-size:14.5px}'
        + '.bstb-wr-t em.bstb-wr-then{display:block;font:700 11px/1 Montserrat,sans-serif;font-style:normal;letter-spacing:1px;text-transform:uppercase;color:#1a6f4a;margin:2px 0 6px}'
        
        + '@media(max-width:560px){.bstb-card.bstb-wr{padding:16px 16px 14px!important}.bstb-wr h2.bstb-h2s{font-size:17.5px!important}'
        + '.bstb-wr-t thead{display:none}.bstb-wr-t tbody tr{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #eef1ef}'
        + '.bstb-wr-t tbody tr:last-child{border-bottom:0}.bstb-wr-t tbody th{width:auto;grid-column:1/-1;border-bottom:0!important;padding-bottom:4px}'
        + '.bstb-wr-t td{border-bottom:0!important;padding-top:6px}'
        + '.bstb-wr-t tbody tr.bstb-wr-seg{border-bottom:0}.bstb-wr-t tbody tr.bstb-wr-seg-end{border-bottom:1px solid #eef1ef}.bstb-wr-t tbody tr.bstb-wr-seg-end:last-child{border-bottom:0}'
        + '.bstb-wr-t tr.bstb-wr-seg td{padding-left:30px}.bstb-wr-t tr.bstb-wr-seg td+td{padding-left:14px}'
        + '.bstb-wr-t td:before{content:attr(data-l);display:block;font:700 10.5px/1.2 Montserrat,sans-serif;letter-spacing:1px;text-transform:uppercase;color:#6b7280;margin-bottom:4px}'
        + '.bstb-wr-t td b{font-size:19px}.bstb-wr a.bstb-wr-btn{display:block;text-align:center}}';
      document.head.appendChild(css);
    }

    /* 12/2: the warranty chip under the miles line, only where the pipeline is sure coverage remains (the "is still
       under factory warranty" heading, bestest.warranty.sure) and the table card is on the page to jump to. */
    function wChip(b) {
      var t = b && b.bestest && b.bestest.warranty;
      var miles = document.querySelector('.bstb-rail-miles');
      if (!t || !t.sure || !miles || !document.getElementById('warranty') || document.querySelector('.bstb-wr-strip')) return;
      /* 12/4 (Jason picked mock B over the pill: "inelegant, and the city/distance item is misplaced"): a soft full-width
         strip that gives the answer (the longest-running coverage, its end and the miles left) without a click. It sits
         under the location line, which now has its own line under the miles. */
      var best = null;
      (t.rows || []).forEach(function (r) {
        if (r.until && r.pre && r.left && (!best || r.left > best.left)) best = r;
      });
      var sub = best ? best.name + ' to ' + best.pre.toLowerCase() + ' ' + best.until + ' or about '
        + Number(best.left).toLocaleString('en-US') + ' more miles' : '';
      if (!document.getElementById('bstb-wr-strip-css')) {
        var st = document.createElement('style');
        st.id = 'bstb-wr-strip-css';
        st.textContent = 'a.bstb-wr-strip{display:flex;align-items:center;gap:12px;background:#eef6f1;border-radius:10px;padding:11px 14px;margin:4px 0 14px;text-decoration:none!important;color:#0E1523!important}'
          + 'a.bstb-wr-strip:hover{background:#e3f0e8}'
          + '.bstb-wr-strip .bstb-wr-ic{width:34px;height:34px;flex:none;border-radius:50%;background:#217b49;color:#fff;display:grid;place-items:center}'
          + '.bstb-wr-strip .bstb-wr-ic svg{width:18px;height:18px}'
          + '.bstb-wr-strip b{display:block;font:800 14.5px/1.25 Montserrat,sans-serif}'
          + '.bstb-wr-strip span.bstb-wr-s{display:block;font:500 13px/1.35 Montserrat,sans-serif;color:#4b5563;margin-top:2px}'
          + '.bstb-wr-strip i{margin-left:auto;padding-left:8px;font:700 13px/1 Montserrat,sans-serif;font-style:normal;color:#155539;white-space:nowrap}'
          + 'body.bstb .bstb-rail-loc{display:flex!important;align-items:center;gap:4px;margin:0 0 10px!important}'
          + '@media(max-width:480px){.bstb-wr-strip i{display:none}}';      /* phones: the whole strip is the link */
        document.head.appendChild(st);
      }
      var loc = document.querySelector('.bstb-rail-loc');
      var anchor = loc && loc.previousElementSibling === miles ? loc : miles;
      anchor.insertAdjacentHTML('afterend', '<a class="bstb-wr-strip" href="#warranty"><span class="bstb-wr-ic">' + WR_SHIELD + '</span>'
        + '<span><b>' + escapeHtml(t.chip || 'Still under factory warranty') + '</b>'
        + (sub ? '<span class="bstb-wr-s">' + escapeHtml(sub) + '</span>' : '') + '</span><i>Details &darr;</i></a>');
      wJump(anchor.nextElementSibling);
      wBand(t);
    }

    /* our own scroll: Webflow's anchor handler ignores scroll-margin, so the sticky car bar covered the heading */
    function wJump(a) {
      a.addEventListener('click', function (e) {
        var card = document.getElementById('warranty');
        if (!card) return;
        e.preventDefault();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        window.scrollTo({ top: card.getBoundingClientRect().top + window.pageYOffset - 100, behavior: 'smooth' });
      }, true);
    }

    /* 12/2 (VDP_CERT_TABLE): with the certified card on the page, the facts box's certified band keeps the program's
       name and its first line ("Honda's own certified program.") and points down to the card instead of repeating
       the powertrain term. The served band keeps its full line for crawlers. */
    function wBand(t) {
      var span = document.querySelector('.bst-facts .bst-cpo span');
      if (!t.eyebrow || !/certified/i.test(t.eyebrow) || !span || span.querySelector('a')) return;
      var first = (span.textContent.match(/^[^.]*\./) || [''])[0];
      span.innerHTML = (first ? escapeHtml(first) + ' ' : '') + '<a href="#warranty" style="color:#217b49;text-decoration:underline;text-underline-offset:2px">'
        + 'See the ' + escapeHtml(t.eyebrow.toLowerCase()) + ' below &darr;</a>';
      wJump(span.querySelector('a'));
    }

    /* 11/28: the reliability sentence (mock v8's "Reliability" row), served in .bst-vdp-body as the "reliability"
       section only for models on Bestest's hand-kept tag list (pipeline reliability_tags.py, off until
       VDP_RELIABILITY_TAGS=1). The claim leads in bold; the line saying how Bestest ranks reliability follows in grey. */
    function mReliability(b, nodes) {
      var r = b.bestest.reliability;
      if (!r || !r.text || !nodes || !nodes.length) return null;
      var sec = section('bstb-reliability', nodes);
      sec.querySelector('h2').className = 'bstb-h2s';
      var p = sec.querySelector('p');
      if (p && p.textContent.indexOf(r.text) === 0) {
        var rest = p.textContent.slice(r.text.length).trim();
        p.innerHTML = '<strong>' + escapeHtml(r.text) + '</strong>' + (rest ? ' <span style="color:#6b7280">' + escapeHtml(rest) + '</span>' : '');
      }
      return sec;
    }

    /* 11/30: the Bestest resale check (Jason: "just one big number, followed by explanation and whatever else we need
       for seo/geo"). Served in .bst-vdp-body as the "resale" section (pipeline resale_check.py, off until
       VDP_RESALE_CHECK=1): an h2 question, the quotable lead sentence, a ul of plain lines and the source paragraph with
       the method link. Every fact is in that served text; the card only adds the eyebrow and the big number from
       bestest.resale.gap (the same figure the lead sentence states). Drawn low, after the awards and before the gold
       made-the-cut card, as a featured green card (mock: staged/vdp-cost-to-own-2026-11-30). */
    function mResale(b, nodes) {
      /* 11/30 pm (Jason: "too big (need to hide some copy) and the headline isn't really answered immediately"; the
         11/22 A1 compact card): eyebrow, the question, the served answer right under it, the big number, then the
         served sentence, lines and source inside a closed "What $N means" toggle. Everything stays in the page's
         text (a closed <details> is still read by search engines and AI crawlers). */
      var r = b.bestest && b.bestest.resale;
      if (!r || !r.gap || !nodes || !nodes.length) return null;
      var sec = section('bstb-resale', nodes);
      sec.id = 'resale-check';
      var h2 = sec.querySelector('h2');
      if (!h2) return null;
      h2.className = 'bstb-rs-h';
      h2.insertAdjacentHTML('beforebegin', '<p class="bstb-rs-eye">Bestest resale check</p>');
      var ps = [].slice.call(sec.querySelectorAll('p:not(.bstb-rs-eye)'));
      var answer = ps.length > 2 ? ps.shift() : null;
      if (answer) answer.className = 'bstb-rs-ans';
      var gap = '$' + Number(r.gap).toLocaleString('en-US');
      (answer || h2).insertAdjacentHTML('afterend', '<p class="bstb-rs-big"><b>+' + gap + '</b><span>back when you sell</span></p>');
      var det = document.createElement('details');
      det.className = 'bstb-rs-more';
      det.innerHTML = '<summary>What ' + gap + ' means</summary>';
      var rest = [].slice.call(sec.children).filter(function (n) {
        return n !== h2 && n !== answer && !n.classList.contains('bstb-rs-eye') && !n.classList.contains('bstb-rs-big');
      });
      rest.forEach(function (n) { det.appendChild(n); });
      if (rest[0] && rest[0].tagName === 'P') rest[0].className = 'bstb-rs-lead';
      var last = rest[rest.length - 1];
      if (last && last.tagName === 'P' && last !== rest[0]) last.className = 'bstb-rs-src';
      sec.appendChild(det);
      if (!document.getElementById('bstb-resale-css')) {
        var css = document.createElement('style');
        css.id = 'bstb-resale-css';
        css.textContent = '.bstb-card.bstb-resale{background:#eef6f1!important;border:1.5px solid #217b49!important;border-radius:14px!important;padding:16px 20px 14px!important;box-shadow:none!important}'
          + '.bstb-resale p{margin:0!important}'
          + '.bstb-resale .bstb-rs-eye{font:700 11px/1 Montserrat,sans-serif!important;letter-spacing:2px;text-transform:uppercase;color:#1a6f4a!important;margin:0 0 6px!important}'
          + '.bstb-resale .bstb-rs-h{font:800 18px/1.3 Montserrat,sans-serif!important;color:#0E1523!important;margin:0 0 2px!important}'
          + '.bstb-resale .bstb-rs-ans{font:700 15px/1.4 Montserrat,sans-serif!important;color:#155539!important;margin:0 0 8px!important}'
          + '.bstb-resale .bstb-rs-big{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:0 0 6px!important}'
          + '.bstb-resale .bstb-rs-big b{font:800 40px/1 Montserrat,sans-serif;color:#155539;letter-spacing:-1px}'
          + '.bstb-resale .bstb-rs-big span{font:700 16px/1.2 Montserrat,sans-serif;color:#155539}'
          + '.bstb-resale summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:6px;font:700 13.5px/1.4 Montserrat,sans-serif;color:#1a6f4a;margin-top:2px}'
          + '.bstb-resale summary::-webkit-details-marker{display:none}'
          + '.bstb-resale summary:after{content:"";width:7px;height:7px;border:solid #1a6f4a;border-width:0 2px 2px 0;transform:rotate(45deg);margin-top:-4px;transition:transform .15s}'
          + '.bstb-resale details[open] summary:after{transform:rotate(-135deg);margin-top:3px}'
          + '.bstb-resale .bstb-rs-lead{font:600 14.5px/1.5 Montserrat,sans-serif!important;color:#0E1523!important;margin:10px 0 0!important}'
          + '.bstb-resale ul{list-style:none!important;margin:8px 0 0!important;padding:0!important}'
          + '.bstb-resale li{font:400 14px/1.5 Montserrat,sans-serif!important;color:#2c3340!important;padding:3px 0 3px 18px!important;margin:0!important;border:0!important;position:relative;list-style:none!important}'
          + '.bstb-resale li:before{content:"";position:absolute;left:1px;top:10px;width:8px;height:8px;border-radius:50%;background:#217b49}'
          + '.bstb-resale .bstb-rs-src{font:400 12px/1.5 Montserrat,sans-serif!important;color:#5b6370!important;margin:10px 0 0!important}'
          + '.bstb-resale .bstb-rs-src a{color:#1a6f4a!important;font-weight:600;text-decoration:none!important}'
          + '@media(max-width:479px){.bstb-card.bstb-resale{padding:14px 16px 12px!important}.bstb-resale .bstb-rs-big b{font-size:36px}.bstb-resale .bstb-rs-big span{font-size:15px}}';
        document.head.appendChild(css);
      }
      return sec;
    }

    /* 11/28: "Awards for the {year} {make} {model}", no count since 11/28 pm (rulings EDITORIAL-NOTES 11/27, 11/28, layout mock-vdp-awards9-tight.html).
       Served in .bst-vdp-body as the "awards" section only where every award is confirmed for this car's model year and
       version: an h2 with the count, then one li per award ("<strong>name</strong>, year line"). Every award shows; none
       is hidden behind "show all". Drawn after the chart, before the gold made-the-cut card. */
    var AW_MEDAL = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 11.5 5 18l5-2.6 5 2.6-1.5-6.5" fill="#ecd9a0" stroke="#b8912f" stroke-width="1.3" stroke-linejoin="round"/>'
      + '<circle cx="10" cy="7.5" r="5.4" fill="#155539" stroke="#b8912f" stroke-width="1.5"/><path d="M7.7 7.6l1.6 1.6 3-3.2" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function mAwards(nodes) {
      if (!nodes || !nodes.length) return null;
      var h2 = nodes[0], ul = null;
      nodes.forEach(function (n) { if (n.tagName === 'UL') ul = n; });
      /* 11/28 (Jason): no count ring; the heading prints exactly as served ("Awards for the 2021 Honda CR-V"). Rows
         written before template 11-28.3 still serve "3 awards for ..." and show it as plain text until rewritten. */
      var head = (h2.textContent || '').trim();
      if (!head || !ul || !ul.children.length) return null;
      /* 11/28 (Jason): no years on the badges; the heading names the model year. A badge's small line is the category
         ("midsize car", "top 10 overall") or nothing. */
      var items = [].map.call(ul.children, function (li) {
        var st = li.querySelector('strong'), name = st ? st.textContent.trim() : '';
        var line = (li.textContent || '').trim().slice(name.length).replace(/^,\s*/, '');
        return '<li class="bstb-aw">' + AW_MEDAL + '<div><b>' + escapeHtml(name) + '</b>' + (line ? '<span><i class="bstb-aw-sep">, </i>' + escapeHtml(line) + '</span>' : '') + '</div></li>';
      }).filter(function (x, i) { return ul.children[i].querySelector('strong'); });
      if (!items.length) return null;
      var sec = document.createElement('section');
      sec.className = 'bstb-card bstb-awards';
      sec.innerHTML = '<h2 class="bstb-aw-h">' + escapeHtml(head) + '</h2><ul class="bstb-aw-list">' + items.join('') + '</ul>';
      nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      return sec;
    }

    /* 12/1 (Jason: "let's launch our first Jason says"): the box in the founder sign-off's look, as ruled 10/28
       (green block, big green quote glyph, Montserrat; the serif is gone). The box carries the page's one photo,
       because it is the first place the page names him (Jason 12/1: "first mention"); the Ask Jason box lower
       down drops its own on these pages (body.bstb-has-take) and keeps the KBB line. The CSS rides here, like
       bstb-fq, because the VDPs Template head inlines its own copy of vdp.css: a pin bump alone ships it. The
       pipeline (vdp_render.body_html) serves <h2>Jason says</h2> + a blockquote with his paragraph, as section id
       'says' (not the old 'take', so a page whose script pin is older than this never draws the box at all). */
    var TAKE_PHOTO = 'https://cdn.prod.website-files.com/69b859ffef6f024daf9962a7/6af780fee064d45e0a481ce2_ja-headshot-circle-160.webp';   // same cutout as the Ask Jason box
    var TAKE_CSS = [
      'body.bstb .bstb-take{background:#e8f4ea;border:0;border-radius:18px;padding:24px 26px 22px;position:relative;overflow:hidden;font-family:\'Montserrat\',sans-serif}',
      'body.bstb .bstb-take-h{font:800 20px/1.3 \'Montserrat\',sans-serif;color:#155539;margin:0 0 12px;position:relative}',
      'body.bstb .bstb-take-mark{position:absolute;top:14px;right:22px;font:800 110px/.8 \'Montserrat\',sans-serif;color:#217b49;opacity:.3;height:50px;overflow:hidden;pointer-events:none;user-select:none}',
      'body.bstb .bstb-take blockquote{margin:0;padding:0;border:0;background:none;position:relative;text-align:left}',
      'body.bstb .bstb-take blockquote p{font:500 16px/1.65 \'Montserrat\',sans-serif;color:#1a3d1f;margin:0 0 12px;text-align:left}',
      'body.bstb .bstb-take blockquote p::before{content:none}',
      'body.bstb .bstb-take blockquote p:last-child{margin-bottom:0}',
      'body.bstb .bstb-take .bstb-byline{display:flex;align-items:center;gap:10px;margin:16px 0 0;position:relative;font:500 13px/1.4 \'Montserrat\',sans-serif;color:#3d5e41}',
      'body.bstb .bstb-take .bstb-byline img{width:44px;height:44px;flex:none;display:block}',
      'body.bstb .bstb-take .bstb-byline b{display:inline;font:700 13px/1.4 \'Montserrat\',sans-serif;letter-spacing:0;text-transform:none;color:#1a3d1f}',
      'body.bstb-has-take .bstaj-photo{display:none}',
      '@media(max-width:600px){body.bstb .bstb-take{padding:20px 18px 18px}body.bstb .bstb-take blockquote p{font-size:15px}body.bstb .bstb-take-mark{font-size:100px;right:10px;height:46px}}'
    ].join('');

    function mTake(nodes) {
      if (!nodes || !nodes.length) return null;
      if (!document.getElementById('bstb-take-css')) {
        var st = document.createElement('style');
        st.id = 'bstb-take-css';
        st.textContent = TAKE_CSS;
        document.head.appendChild(st);
      }
      var sec = section('bstb-take', nodes);
      sec.querySelector('h2').className = 'bstb-take-h';
      sec.insertAdjacentHTML('afterbegin', '<div class="bstb-take-mark" aria-hidden="true">&ldquo;</div>');
      sec.insertAdjacentHTML('beforeend', '<div class="bstb-byline"><img src="' + TAKE_PHOTO + '" alt="Jason Allan" width="44" height="44" loading="lazy" decoding="async">'
        + '<span><b>Jason Allan</b>, Bestest founder</span></div>');
      document.body.classList.add('bstb-has-take');
      return sec;
    }

    /* 12/5: per-model notice (head gasket warranty extension, pipeline model_notices.json). Served in .bst-vdp-body as the
       "notice" section: an h2 and plain paragraphs. Drawn as the last card on the page, after the made-the-cut card
       (Jason: toward the bottom). */
    function mNotice(nodes) {
      if (!nodes || !nodes.length || !nodes[0].textContent) return null;
      var sec = section('bstb-notice', nodes);
      sec.querySelector('h2').className = 'bstb-h2s';
      return sec;
    }

    function mFunnel(b, nodes) {
      var f = b.bestest.funnel, l = b.listing;
      if (!f || !f.oc_total || !nodes || !nodes.length) return null;
      var sec = section('bstb-funnel', nodes);
      var h2 = sec.querySelector('h2');
      h2.className = 'bstb-h2';
      /* 11/24 (Jason): the gold panel at the top already gives "N of M", so this card no longer repeats the ratio as its
         headline or draws the two-colour bar. The heading names the list under it; the served HTML (.bst-vdp-body, hidden)
         keeps the dated ratio sentence, the only copy of that number a crawler reads, since the panel is built by script. */
      h2.textContent = 'How this ' + (l.variant_model || l.model || 'one') + ' made the cut';
      var how = document.createElement('div');
      how.className = 'bstb-how';
      nodes.slice(1).forEach(function (n) { how.appendChild(n); });
      sec.appendChild(how);
      var first = how.querySelector('p');
      if (first && first.querySelector('strong') && first.textContent.trim() === first.querySelector('strong').textContent.trim()) first.parentNode.removeChild(first);
      /* 11/25 (Jason): each reason leads with its verdict ("Approved model:"), and the card borrows the gold of the
         "Bestest approved" panel at the top so the two read as one award. The seal is cloned from that panel once
         lead-form.js has drawn it; without it the card simply has no icon. */
      var CUT_LABELS = { 'Model:': 'Approved model:', 'Year:': 'Approved year:', 'Trim:': 'Approved trim:', 'Powertrain:': 'Approved powertrain:',
        'Trim and powertrain:': 'Approved trim and powertrain:', 'Miles:': 'Low miles:', 'Dealer:': 'Approved dealer:' };
      [].forEach.call(how.querySelectorAll('li > strong:first-child'), function (st) { var t = st.textContent.trim(); if (CUT_LABELS[t]) st.textContent = CUT_LABELS[t]; });
      sec.classList.add('bstb-cutcard');
      if (!document.getElementById('bstb-cut-css')) {
        var css = document.createElement('style');
        css.id = 'bstb-cut-css';
        css.textContent = '.bstb-cutcard{background:#fdf9ec!important;border:1.5px solid #e3c873!important;border-radius:14px!important;box-shadow:none!important}'
          + '.bstb-cutcard .bstb-h2{display:flex;align-items:center;gap:12px}.bstb-cut-ic{width:40px;height:40px;flex:none;display:block}.bstb-cut-ic svg{width:40px;height:auto;display:block}'
          + '.bstb-cutcard li{border-color:rgba(160,120,30,.2)!important}.bstb-cutcard li strong{color:#7a5a12}';
        document.head.appendChild(css);
      }
      var tries = 0;
      (function seal() {
        var src = document.querySelector('.bst-award .bst-award-seal svg');
        if (src && !h2.querySelector('.bstb-cut-ic')) {
          var ic = document.createElement('span');
          ic.className = 'bstb-cut-ic'; ic.setAttribute('aria-hidden', 'true');
          ic.appendChild(src.cloneNode(true));
          h2.insertBefore(ic, h2.firstChild);
        } else if (!src && tries++ < 20) setTimeout(seal, 300);
      })();
      return sec;
    }

    function mBars(b) {
      var l = b.listing, bb = b.bestest, seg = bb.segment, ranks = bb.ranks || [];
      if (!seg || ranks.length < 3 || !seg.rejected || !seg.rejected.length) return null;
      var hasVariant = l.variant_model && l.variant_model !== l.model;
      function name(scope) { return hasVariant ? (scope === 'variant' ? l.variant_model : l.model + ' (all trims)') : l.model; }
      var rows = ranks.map(function (r) {
        var me = (r.of - r.rank + 1) / r.of * 100, rej = (r.of - r.rejected_avg + 1) / r.of * 100;
        return '<div class="bstb-row" role="img" aria-label="' + escapeHtml(r.label + ': ' + ordinal(r.rank) + ' of ' + r.of + '; the models not on Bestest average ' + ordinal(r.rejected_avg)) + '">'
          /* 12/4 (Jason): beside the resale check the resale bar is labelled with its dollar figure ("+$1,200 extra
             back when you sell", pipeline r.display); the gray bar carries no words, so its end is the comparison */
          + '<div class="bstb-lbl">' + escapeHtml(r.display || r.label) + '</div>'
          + '<div class="bstb-hb bstb-me" style="width:' + me.toFixed(1) + '%">' + escapeHtml(name(r.scope)) + '</div>'
          + '<div class="bstb-hb bstb-rej" style="width:' + rej.toFixed(1) + '%"></div></div>';
      }).join('');
      var has = function (lbl) { return ranks.some(function (r) { return r.label === lbl; }); };
      var every = hasVariant ? ' (every ' + l.model + ')' : '';
      var f = bb.funnel;
      /* 11/30: the "Bar length is rank..." sentence is gone (Jason 11/25 (6), chart narration) */
      var cap = '<p>Gray is the average rank of the ' + seg.rejected.length + ' ' + seg.plural + ' Bestest rejects: ' + escapeHtml(listPhrase(seg.rejected)) + '.</p>'
        + (bb.reviews_year && (has('Car and Driver rating') || has('Kelley Blue Book rating') || has('Edmunds rating'))
            ? '<p><b>Reviews:</b> Car and Driver, Kelley Blue Book and Edmunds ratings of ' + bb.reviews_year + ' models.</p>' : '')
        + (has('Reliability') ? '<p><b>Reliability' + every + ':</b> expected repair costs at about 30,000 miles, from California extended-warranty rate filings.</p>' : '')
        + (has('Five-year resale') ? '<p><b>Resale' + every + ':</b> value kept after five years, from CarEdge and iSeeCars.</p>' : '')
        /* 12/2: the sale-age resale bar (the resale check's own numbers); the pipeline writes the note, so a later change
           to the measure needs no script change */
        + (has('Resale when you sell') && bb.resale_note ? '<p><b>Resale when you sell' + every + ':</b> ' + escapeHtml(bb.resale_note) + '</p>' : '')
        + (f && f.as_of ? '<p><b>Listings:</b> used ' + escapeHtml(plural(l.model)) + ' for sale at Orange County dealers on ' + fmtDate(f.as_of) + ' (Marketcheck) and on Bestest today.</p>' : '');
      var sec = document.createElement('section');
      sec.className = 'bstb-card bstb-why';
      /* 11/25 (Jason): a plain title, no "bar length" sentence on the face of the chart, and the grey notes behind an
         info circle that opens them under the bars. A native <details>: the notes (who the sources are) stay in the DOM. */
      sec.innerHTML = '<style>.bstb-why{position:relative}.bstb-why .bstb-h2{padding-right:34px}'
        + '.bstb-info summary{position:absolute;top:18px;right:18px;cursor:pointer;list-style:none;width:22px;height:22px;box-sizing:border-box;border:1.5px solid #6b7280;border-radius:50%;'
        + 'font:italic 700 13px/19px Georgia,serif;text-align:center;color:#6b7280}.bstb-info summary::-webkit-details-marker{display:none}'
        + '.bstb-info[open] summary{background:#155539;border-color:#155539;color:#fff}'
        /* 12/4 (Jason: the "Non-Bestest average" text after the gray bar "obscures the bar delta"): one key under the
           title names the gray bars, and every bar ends clean */
        + '.bstb-why .bstb-key{display:flex;flex-wrap:wrap;gap:6px 18px;margin:-4px 0 18px!important;padding-bottom:14px!important;border-bottom:1px solid #eef1ef;font:600 13px/1.3 Montserrat,sans-serif;color:#4b5563}'
        + '.bstb-why .bstb-key span{display:inline-flex;align-items:center;gap:7px}'
        + '.bstb-why .bstb-key i{width:14px;height:14px;border-radius:3px;display:inline-block}</style>'
        + '<h2 class="bstb-h2">' + escapeHtml(makeModel(l.make, l.model)) + ' vs. non-Bestest ' + seg.plural + '</h2>'
        + '<p class="bstb-key"><span><i style="background:#217b49"></i>' + escapeHtml(hasVariant ? l.variant_model : makeModel(l.make, l.model)) + '</span>'
        + '<span><i style="background:#9aa3a0"></i>Non-Bestest average</span></p>'
        + rows + '<details class="bstb-info"><summary aria-label="About this chart" title="About this chart">i</summary><div class="bstb-cap">' + cap + '</div></details>';
      return sec;
    }

    function fitBarLabels(sec) {   // if any gray name won't fit inside its bar, every gray name sits just outside
      var rej = sec.querySelectorAll('.bstb-rej');
      var tight = [].some.call(rej, function (x) { return x.scrollWidth > x.clientWidth + 1; });
      if (tight) [].forEach.call(rej, function (x) { x.setAttribute('data-l', x.textContent); x.textContent = ''; x.classList.add('bstb-out'); });
    }

    function slideCard(b) {
      var f = b.bestest.funnel, l = b.listing;
      var slides = document.querySelectorAll('.slider-3 .w-slider-mask .w-slide');
      if (!f || !f.oc_total || slides.length < 4) return;
      var card = document.createElement('div');
      card.className = slides[0].className;
      card.innerHTML = '<div class="bstb-slide"><div class="bstb-slide-logo">Best<span>est</span></div>'
        + '<p class="bstb-slide-top">Only ' + f.listed + ' of the ' + f.oc_total + ' used ' + escapeHtml(plural(l.model)) + ' for sale in Orange County made Bestest&rsquo;s cut.</p>'
        + '<p class="bstb-slide-big">This is one of them.</p>'
        + '<p class="bstb-slide-sm">Bestest already did the research for you. Shop the shortlist.</p></div>';
      slides[3].parentNode.insertBefore(card, slides[3]);
      try { window.Webflow.require('slider').redraw(); } catch (e) {}
    }

    function railB() {
      var rb = document.getElementById('bst-rail-bottom'), dist = document.getElementById('bst-dealer-distance');
      var miles = rb && rb.firstElementChild;
      if (miles && !miles.classList.contains('bst-cta-frame')) {
        miles.classList.add('bstb-rail-miles');
        /* 11/25 (Jason): miles is the second thing a shopper compares, so it sits at about 60% of the price size. */
        miles.style.setProperty('font-size', '18px', 'important'); miles.style.setProperty('color', '#0E1523', 'important');
        if (dist) { dist.classList.add('bstb-rail-loc'); miles.insertAdjacentElement('afterend', dist); }
      }
      ctaBox();
    }

    /* The main button box, on every car page (11/12: railB runs only on cars with a data block, about 146 of
       1,282, so these lived there first by mistake). Idempotent: railB and the page init both call it. */
    function ctaBox() {
      var tel = document.querySelector('#bst-main-cta-frame .bcf-phone-wrap');
      /* The chip says whose number it is ("Call dealer"); the separate "Calls go straight to the dealer."
         line is gone (Jason, 11/12: one grey line in this box is enough). */
      var lab = tel && tel.querySelector('.bcf-phone-label'); if (lab) lab.textContent = 'Call dealer';
      /* No phone chip on a desktop (Jason, 11/12): a tap-to-call link does nothing there, and a number dialed
         by hand is a contact we never see. Touch devices keep it. */
      try { if (tel && !window.matchMedia('(pointer: coarse)').matches) tel.remove(); } catch (e) {}
      /* Why to ask (Jason, 11/11): a dealer's listing can outlive the sale, which most shoppers don't know.
         Said here, at the button, and not on the "Listing verified" row. renderUnconfirmed removes it:
         a likely-sold page already says so in its own notice. Styled inline: the VDP stylesheet is pasted into
         the Webflow template head, so a css/vdp.css change would not reach the page with a pin bump. */
      var cta = document.getElementById('bst-main-cta');
      /* 12/4 (Jason picked mock option 1, "dial back 'goes straight to dealer', which isn't really true"): a taller
         button with depth and three short facts under it in place of the paragraph. Each fact is true of the form:
         nothing to pay, no account, and only first name, last name and email are required (phone is optional).
         Same class, so renderUnconfirmed still removes it on a likely-sold page.
         12/16 (Jason picked option C, kept "no account" over "no signup"): one plain line, "Free" dropped. Still true of
         the form: first name, last name and email are required, phone is optional, no account. */
      if (!document.getElementById('bstb-cta-css')) {
        var cs = document.createElement('style');
        cs.id = 'bstb-cta-css';
        cs.textContent = '#bst-main-cta-frame{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important}'
          + '#bst-main-cta.bcf-button{display:flex!important;align-items:center;justify-content:center;gap:10px;background:#217b49!important;color:#fff!important;'
          + 'font:800 19px/1 Montserrat,sans-serif!important;padding:20px!important;border-radius:12px!important;box-shadow:0 6px 16px rgba(33,123,73,.28)!important;'
          + 'transition:transform .12s ease,box-shadow .12s ease}'
          + '#bst-main-cta.bcf-button:hover{transform:translateY(-1px);box-shadow:0 9px 20px rgba(33,123,73,.34)!important;background:#1d6e41!important}'
          + '.bstb-cta-note.bstb-cta-facts{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 16px;margin:11px 0 4px;font:600 13px/1.3 Montserrat,sans-serif;color:#155539}'
          + '.bstb-cta-facts span{display:inline-flex;align-items:center;gap:5px}'
          /* 12/16 (Jason): on phones the call pill sat right on the facts box's top rule (0px gap measured); give it
             the same 22px of air the facts heading has above it. Desktop has no pill. */
          + '#bst-main-cta-frame .bcf-phone-wrap{margin-bottom:22px}';
        document.head.appendChild(cs);
      }
      if (cta && !document.querySelector('#bst-main-cta-frame .bstb-cta-note')) cta.insertAdjacentHTML('afterend', '<div class="bstb-cta-note bstb-cta-facts">'
        + 'Name and email only. No account needed.</div>');
    }

    function slimB(b, d) {
      var t = document.querySelector('#bst-slim-bar .bsb-title'), m = document.querySelector('#bst-slim-bar .bsb-meta');
      if (t && b.listing.short_name) t.textContent = b.listing.short_name;
      var phone = document.querySelector('#bst-slim-bar.bsb-phone');   // phone bar: name, price · miles (no city)
      if (m) m.textContent = [fmtPrice(d.price), d.miles ? fmtMiles(d.miles) + ' mi' : '', phone ? '' : d.dealerCity].filter(Boolean).join(' · ');
    }

    function h1B(b) {
      var l = b.listing, h1 = document.querySelector('h1');
      if (!h1 || !l.variant_model || l.variant_model === l.model || h1.textContent.indexOf(l.variant_model) > -1) return;
      /* 1/1/27: an H1 that already says the variant's word is right as served. Honda puts the trim first ("2024 Honda
         CR-V Sport Hybrid", pipeline CRV_HYBRID_ORDER); without this the line below made it "CR-V Hybrid Sport Hybrid". */
      var word = l.variant_model.indexOf(l.model + ' ') === 0 ? l.variant_model.slice(l.model.length) + ' ' : '';
      if (word && (h1.textContent.replace(/\s+/g, ' ') + ' ').indexOf(word) > -1) return;
      h1.textContent = h1.textContent.replace(new RegExp('(^|\\s)' + l.model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=\\s|$)'), '$1' + l.variant_model);
    }

    function similarB(b) {
      var l = b.listing, claim = b.bestest.claim;
      var same = document.getElementById('bst-same-model-section');
      var hd = document.getElementById('bst-same-model-heading');
      if (same && hd && same.style.display !== 'none') {
        var srp = SEGMENT_TO_SLUG[l.segment];
        hd.innerHTML = escapeHtml(same.getAttribute('data-bst-heading') || ('More Bestest-approved ' + makeModel(l.make, plural(l.model))))
          + (srp && claim && claim.kind === 'model'
              ? ' <a class="bstb-all" href="' + escapeHtml(srp + '?model=' + encodeURIComponent(l.model)) + '">See all ' + claim.count + ' Bestest ' + escapeHtml(plural(l.model)) + ' &rsaquo;</a>' : '');
        [].forEach.call(same.querySelectorAll('.bst-sc-checks'), function (c) {
          c.innerHTML = '<div class="bst-sc-check">' + CHECK_SVG_SM + ' Bestest-approved</div>';
        });
      }
      nearbyB(same);
      var segSec = document.getElementById('bst-same-segment-section');
      if (segSec) segSec.style.display = 'none';
      var brand = document.querySelector('.bst-brand-wrap');
      if (brand) brand.style.display = 'none';
    }

    /* 11/27 (Jason, locked mock v8; copy ruled 11/24): the "also at / also nearby" row sits BELOW the same-model
       row, inside the same wrap, and an auto-center row reads as a heading plus one line ("More Bestest-approved
       midsize sedans near this one" / "Several solid options to see and drive back-to-back at the Santa Ana Auto
       Mall"), no dealer names. The words are served (auto_centers.py); this only moves the row and styles its first
       sentence as the heading. nearby-row.js re-seats the row above the wrap on window load, so the move is repeated
       after that handler has run. Older served text (not starting "More Bestest-approved") is moved but not restyled. */
    function nearbyB(same) {
      var nr = document.querySelector('.bst-nr');
      if (!nr || !same || same.style.display === 'none') return;
      function seat() {
        if (same.nextElementSibling !== nr) same.insertAdjacentElement('afterend', nr);
        nr.style.cssText = 'margin:0 0 3rem;padding:0;max-width:none';
      }
      seat();
      window.addEventListener('load', function () { setTimeout(seat, 0); });
      var p = nr.querySelector('.bst-nr-text'), a = nr.querySelector('.bst-nr-link');
      var txt = p ? (p.textContent || '').trim() : '', cut = txt.indexOf('. ');
      if (!p || p.getAttribute('data-bstb') || !/^More Bestest-approved /.test(txt)) return;
      var head = cut > -1 ? txt.slice(0, cut) : txt.replace(/\.$/, ''), line = cut > -1 ? txt.slice(cut + 2).replace(/\.$/, '') : '';
      p.setAttribute('data-bstb', '1');
      p.innerHTML = '<span class="bstb-nr-h">' + escapeHtml(head) + '</span>' + (line ? '<span class="bstb-nr-l">' + escapeHtml(line) + '</span>' : '');
      if (a) { a.className += ' bstb-all'; a.innerHTML = escapeHtml((a.textContent || 'See them all').trim()) + ' &rsaquo;'; p.querySelector('.bstb-nr-h').appendChild(document.createTextNode(' ')); p.querySelector('.bstb-nr-h').appendChild(a); }
    }

    function closerB(b) {
      var dl = b.dealer || {}, anchor = document.getElementById('bst-same-model-section');
      if (!anchor) return;
      var hasTake = ((b.content && b.content.sections) || []).indexOf('says') > -1;
      var addr = [dl.street, dl.city, ['CA', dl.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
      /* 10/28 (Jason): founder sign-off redesigned (green block, big green quote glyph, headshot) and moved
         BELOW the dealer disclosure so it is the last human word before the footer. Self-contained CSS
         (class bstb-fq) so the template's old .bstb-pq rules can be removed later without a sync. */
      var quote = '<style id="bstb-fq-css">'
        + '.bstb-fq{max-width:960px;margin:8px auto 24px;background:#e8f4ea;border-radius:18px;padding:28px 32px 36px;text-align:center;overflow:hidden;font-family:\'Montserrat\',sans-serif}'
        + '.bstb-fq blockquote{margin:0;padding:0;border:0;background:none}'
        + '.bstb-fq-mark{font-family:\'Montserrat\',sans-serif;font-size:120px;line-height:.8;font-weight:800;color:#217b49;opacity:.35;height:56px;margin-bottom:2px}'
        + '.bstb-fq p{font-family:\'Montserrat\',sans-serif;font-size:26px;font-weight:800;line-height:1.3;color:#1a3d1f;margin:0 auto 20px;max-width:680px;letter-spacing:-.015em;text-wrap:balance}'
        + '.bstb-fq figcaption{font-family:\'Montserrat\',sans-serif;display:inline-flex;align-items:center;gap:10px;font-size:13px;font-weight:500;color:#3d5e41;margin:0}'
        + '.bstb-fq figcaption img{width:36px;height:36px;border-radius:50%;object-fit:cover;display:block}'
        + '.bstb-fq figcaption b{color:#1a3d1f;font-weight:700}'
        + '@media(max-width:767px){.bstb-fq{padding:22px 20px 28px}.bstb-fq p{font-size:22px}.bstb-fq-mark{font-size:100px;height:48px}}'
        + '</style>'
        + '<figure class="bstb-fq"><div class="bstb-fq-mark" aria-hidden="true">&ldquo;</div>'
        + '<blockquote><p>If it&rsquo;s not on Bestest, just do your homework.</p></blockquote>'
        /* 11/28 (Jason): no headshot here; the Ask Jason box above the similar cars carries the only photo. */
        + '<figcaption><span><b>Jason Allan</b>, Bestest founder</span></figcaption></figure>';
      var html = '';
      /* 11/11 (Jason): the served dealer group (name, link, city and county) heads this note when the page has
         one, and the note itself drops its "For sale at" opener so the store is named once. */
      var served = document.querySelector('.bst-facts-dealer');
      if (dl.name && served) {
        html += '<div class="bstb-seller">This vehicle is offered for sale by ' + dealerNameHtml(dl.name, (b.listing || {}).vin) + ', a Bestest-approved dealer' + (addr ? ' at ' + escapeHtml(addr) : '') + '. '
          + (b.bestest.approved_dealers ? 'Bestest lists cars from only ' + b.bestest.approved_dealers + ' of the more than 400 dealers selling used cars in Orange County. ' : '')
          + 'Listing and photos come from the dealer. The picks' + (hasTake ? ', ranks and Jason&rsquo;s take are' : ' and ranks are')
          + ' Bestest&rsquo;s own: Bestest isn&rsquo;t a dealer, isn&rsquo;t affiliated with any dealership, and no dealer or automaker pays to be listed or ranked.</div>';
      } else if (dl.name) {
        html += '<div class="bstb-seller">This vehicle is offered for sale by ' + dealerNameHtml(dl.name, (b.listing || {}).vin) + ', a Bestest-approved dealer' + (addr ? ' at ' + escapeHtml(addr) : '') + '. '
          + (b.bestest.approved_dealers ? 'Bestest lists cars from only ' + b.bestest.approved_dealers + ' of the more than 400 dealers selling used cars in Orange County. ' : '')
          + 'Listing and photos come from the dealer. The picks' + (hasTake ? ', ranks and Jason&rsquo;s take are' : ' and ranks are')
          + ' Bestest&rsquo;s own: Bestest isn&rsquo;t a dealer, isn&rsquo;t affiliated with any dealership, and no dealer or automaker pays to be listed or ranked.</div>';
      }
      anchor.insertAdjacentHTML('afterend', html + quote);
      /* 11/25 (Jason): the served dealer group (bold "For sale at", city and county) no longer heads the note; the
         sentence above names and links the store once. The group stays in the served HTML for crawlers. */
      if (served && html) served.parentNode.removeChild(served);
    }

    function renderPatternB(b, d) {
      document.body.classList.add('bstb');
      var secs = bodySections(b);
      var col = document.querySelector('.bst-listing-card');   // the "What to know" column (listing field, trim, year, questions)
      var about = document.getElementById('bst-about-block');
      if (col) {
        /* 10/27 order (Jason): the car's own copy, take, funnel, then the trim and year paragraphs,
           then the rank bars, then the questions. Take and funnel go in before the first H3 (trim or
           year) or the questions; the bars go in before the questions; anything with no anchor goes last. */
        var firstH3 = col.querySelector('.bst-listing-h3'), qs = col.querySelector('.bst-listing-qs');
        function putBefore(m, anchor) { if (!m) return; if (anchor) anchor.insertAdjacentElement('beforebegin', m); else col.appendChild(m); }
        /* 11/30: feature highlights where the trim paragraph sat: after the car's own copy, ahead of "About the
           {year} {make} {model}" and the questions; the warranty and take still go ahead of it (mock v8). */
        var feat = mFeatures(secs.features);
        if (feat) { var fa = firstH3 || qs; if (fa) col.insertBefore(feat.frag, fa); else col.appendChild(feat.frag); firstH3 = feat.h3; }
        putBefore(mWarranty(b, secs.warranty), firstH3 || qs);
        putBefore(mTake(secs.says), firstH3 || qs);
        var bars = mBars(b);
        putBefore(mReliability(b, secs.reliability), qs);      // just ahead of the chart whose Reliability bar it explains
        if (bars) { putBefore(bars, qs); fitBarLabels(bars); }
        putBefore(mAwards(secs.awards), qs);     // right after the chart, as in the mock
        putBefore(mResale(b, secs.resale), qs);   // 11/30 (Jason): low, after the awards, before the gold cut card
        /* 11/27 (Jason, locked mock v8): the gold made-the-cut card is the last thing before the rows of other
           cars, after the chart (and here after the questions), not ahead of them. */
        var cut = mFunnel(b, secs.funnel);
        if (cut) col.appendChild(cut);
        var nt = mNotice(secs.notice);
        if (nt) col.appendChild(nt);
      } else if (about) {
        [mListing(secs.listing), mWarranty(b, secs.warranty), mFeatures(secs.features, true), mTake(secs.says)].forEach(function (m) {
          if (m) about.parentNode.insertBefore(m, about);
        });
        var bars = mBars(b);
        if (bars) { about.insertAdjacentElement('afterend', bars); fitBarLabels(bars); }
        var rel = mReliability(b, secs.reliability);
        if (rel) about.insertAdjacentElement('afterend', rel);
        var aw = mAwards(secs.awards);
        if (aw) (bars || rel || about).insertAdjacentElement('afterend', aw);
        var rs = mResale(b, secs.resale);
        if (rs) (aw || bars || rel || about).insertAdjacentElement('afterend', rs);
        var cut = mFunnel(b, secs.funnel);
        if (cut) (rs || aw || bars || rel || about).insertAdjacentElement('afterend', cut);
        var nt = mNotice(secs.notice);
        if (nt) (cut || rs || aw || bars || rel || about).insertAdjacentElement('afterend', nt);
        // the generic three-bullet card (no bespoke trim/model text) repeats the funnel, so it goes
        if (about.querySelector('.bst-about-bullets') && secs.funnel) about.style.display = 'none';
      }
      var body = document.querySelector('.bst-vdp-body');
      if (body && !body.querySelector('h2')) body.remove();
      slideCard(b);
      railB();
      wChip(b);
      slimB(b, d);
      h1B(b);
      similarB(b);
      closerB(b);
      document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('.bstb-open-lead');
        if (!t) return;
        e.preventDefault();
        var cta = document.getElementById('bst-main-cta');
        if (cta) cta.click();
      });
    }

  
    /* ── "Likely sold" notice (grace period, 2026-11-09) ──
       A car missing from the data pull is Unconfirmed for 3 days before it is Sold. Its VDP stays
       live; the sentence ("We haven't seen this listing since Nov 8, which usually means it sold.")
       is SERVER-RENDERED into #bst-unc .bst-unc-note from the CMS field listing-status (empty while
       Active), so crawlers and AI engines read the fact without JS. This adds the chrome only:
       heading, the three closest live cars of the same model, the dealer check line, the CTA label,
       and drops "right now" from the Pattern B trust line. Nothing here states a fact of its own. */
    function renderUnconfirmed(d) {
      var box = document.getElementById('bst-unc');
      if (!box) return;
      var note = box.querySelector('.bst-unc-note');
      var text = note ? (note.textContent || '').trim() : '';
      if (!text) { box.style.display = 'none'; return; }
      document.documentElement.classList.add('bst-unconfirmed');
      box.classList.add('is-on');
      var css = document.createElement('style');
      css.textContent = [
        '.bst-unc-h{font:800 17px/1.35 Montserrat,sans-serif;color:#1a1a1a;margin:0 0 4px}',
        '.bst-unc-h::before{content:"";display:inline-block;width:11px;height:11px;border-radius:50%;background:#e0a526;margin:0 9px 1px 0}',
        '.bst-unc-p{font:500 14.5px/1.55 Montserrat,sans-serif;color:#3d3d3d;margin:8px 0 0}',
        '.bst-unc-all{font-weight:700;color:#217b49;text-decoration:none}',
        '.bst-unc-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:14px 0 12px}',
        '.bst-unc-cards:empty{display:none}',
        '.bst-unc-card{display:block;background:#fff;border:1px solid #e4e1d7;border-radius:10px;overflow:hidden;text-decoration:none;color:#1a1a1a}',
        '.bst-unc-card img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:#f0f0f0}',
        '.bst-unc-card-body{padding:10px 12px 12px}',
        '.bst-unc-card-title{font:700 13.5px/1.3 Montserrat,sans-serif;margin-bottom:4px}',
        '.bst-unc-card-meta{font:500 12.5px/1.4 Montserrat,sans-serif;color:#555}',
        '.bst-unc-card-meta b{color:#155539;font-weight:800}',
        '.bst-unc-foot{font:500 12.5px/1.5 Montserrat,sans-serif;color:#6b7280;margin:0}',
        '.bst-unc-foot a{color:#217b49;font-weight:600;text-decoration:underline;text-underline-offset:2px}',
        '@media (max-width:600px){.bst-unc.is-on{padding:14px 14px 12px}.bst-unc-cards{grid-template-columns:1fr 1fr}.bst-unc-card:nth-child(3){display:none}.bst-unc-h{font-size:15.5px}}'
      ].join('');
      document.head.appendChild(css);

      var h = document.createElement('p'); h.className = 'bst-unc-h'; h.textContent = 'Likely sold';
      box.insertBefore(h, note);
      var srp = SEGMENT_TO_SLUG[d.segment] || '/used-cars';
      var intro = document.createElement('p'); intro.className = 'bst-unc-p';
      intro.innerHTML = 'Here are the closest Bestest matches. <a class="bst-unc-all" data-bst-track="unconfirmed_see_all" data-bst-vin="' + escapeHtml(d.vin) + '" href="'
        + escapeHtml(srp + '?model=' + encodeURIComponent(d.model)) + '">See all Bestest ' + escapeHtml(d.model) + 's &rsaquo;</a>';
      box.appendChild(intro);
      var cards = document.createElement('div'); cards.className = 'bst-unc-cards'; cards.id = 'bst-unc-cards';
      box.appendChild(cards);
      if (d.vdpUrl) {
        var foot = document.createElement('p'); foot.className = 'bst-unc-foot';
        foot.innerHTML = 'Want to be sure it’s gone? <a href="' + escapeHtml(d.vdpUrl) + '" target="_blank" rel="noopener" data-bst-track="unconfirmed_dealer_click" data-bst-vin="'
          + escapeHtml(d.vin) + '" data-bst-dealer="' + escapeHtml(d.dealerName) + '">Check the dealer’s listing ↗</a>';
        box.appendChild(foot);
      }

      var lag = document.querySelector('#bst-main-cta-frame .bstb-cta-note'); if (lag) lag.remove();
      /* the CTA stays: the dealer may still have it. Relabel both buttons. */
      ['bst-main-cta', 'bst-slim-cta'].forEach(function (id) {
        var a = document.getElementById(id); if (a) a.textContent = 'Ask if it’s still available →';
      });
      /* Car Offer availability: the template embed says InStock; no CMS field is free (60-field cap, every
         field bound), so patch the JSON-LD here. Googlebot renders JS; non-JS engines still read the sentence. */
      [].slice.call(document.querySelectorAll('script[type="application/ld+json"]')).forEach(function (sc) {
        if (/schema\.org\/InStock/.test(sc.textContent)) sc.textContent = sc.textContent.replace(/schema\.org\/InStock/g, 'schema.org/LimitedAvailability');
      });
      /* Pattern B trust line was rendered while the car was Active: drop "right now". */
      [].slice.call(document.querySelectorAll('.bst-vdp-body p, .bstb-card p, .bst-about-h1, .bst-about-bullet-text')).forEach(function (el) {
        if (/for sale in Orange County right now/.test(el.textContent)) el.innerHTML = el.innerHTML.replace(/ right now/, '');
      });

      /* three closest live cars of the same model (same rules as the sold page: trim, powertrain, year, 15+ photos, newest) */
      var feedUrl = (typeof window.BS_FEED_URL === 'string' && window.BS_FEED_URL) || 'https://bestest-inventory-feed.sweet-paper-5a21.workers.dev/';
      var vin6 = (d.vin || '').slice(-6).toLowerCase();
      function slugify(x) { return (x || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
      function fmt(n) { return Number(n).toLocaleString('en-US'); }
      fetch(feedUrl, { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : []; }).then(function (recs) {
        var pool = recs.filter(function (x) { return x.md === d.model && x.mk === d.make && (x.slug || '').slice(-6).toLowerCase() !== vin6; });
        if (!pool.length) pool = recs.filter(function (x) { return x.sg === d.segment && (x.slug || '').slice(-6).toLowerCase() !== vin6; });
        var t = slugify(d.trim), yr = parseInt(d.year, 10) || 0, pt = (d.powertrain || '').toLowerCase();
        function key(x) {
          return [slugify(x.tr) === t ? 1 : 0, (x.pt || '').toLowerCase() === pt ? 1 : 0, -Math.abs((x.y || 0) - yr), (x.pho || 0) >= 15 ? 1 : 0, x.fs || '', x.pm || ''];
        }
        var top = pool.map(function (x) { return { x: x, k: key(x) }; }).sort(function (a, b) {
          for (var i = 0; i < a.k.length; i++) { if (a.k[i] > b.k[i]) return -1; if (a.k[i] < b.k[i]) return 1; }
          return 0;
        }).slice(0, 3).map(function (o) { return o.x; });
        cards.innerHTML = top.map(function (x, i) {
          return '<a class="bst-unc-card" href="/used/' + escapeHtml(x.slug) + '" data-bst-track="unconfirmed_match" data-bst-pos="' + (i + 1) + '">'
            + (x.img ? '<img src="' + escapeHtml(x.img) + '" alt="' + escapeHtml(x.t || '') + '" loading="lazy" decoding="async">' : '')
            + '<div class="bst-unc-card-body"><div class="bst-unc-card-title">' + escapeHtml(x.t || '') + '</div>'
            + '<div class="bst-unc-card-meta">' + (x.p ? '<b>$' + fmt(x.p) + '</b> · ' : '') + (x.mi != null ? fmt(x.mi) + ' mi · ' : '') + escapeHtml(x.dc || '') + '</div></div></a>';
        }).join('');
        if (!top.length) intro.style.display = 'none';
      }).catch(function () { intro.style.display = 'none'; });
    }

    onReady(function () {
      var d = getData();
      if (!d) return;
      var blk = readBlock(), pb = patternBOn(blk);
      d.layout = pb ? 'b' : '';
      ensureMarkup();
      buildRightRail(d);
      renderDistanceLine(d);
      buildBelowFold(d);
      styleBespokeLinks(d);
      richListingStyles();
      mountSlimBar(d);
      ctaBox();
      renderUnconfirmed(d);
      setupGA4(d);
      buildSimilar(d);
      if (pb) renderPatternB(blk, d);
      document.documentElement.classList.add('bst-vdp-ready');
    });
  
  })();
})();
