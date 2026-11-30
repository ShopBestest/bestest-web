// ask-jason.js: the "Ask Jason" box on VDPs (2026-11-28).
// A shopper's question about the car goes to Jason by email (bestest-leads Worker, POST /ask);
// he replies himself. Sits just above the similar-cars rows, sized like the 700px cards above it
// (v2 11/28, Jason: "seems bigger than everything else"). Hides the green panel's grey founder line
// (shown on likely-sold pages) so the KBB credential appears once.
// The example question pairs the model with its key rival (RIVALS, drafted 11/28, Jason to redline;
// source list: Bestest Project Folder/staged/ask-jason-rivals-2026-11-28.csv).
// "Ask the dealer" clicks the existing dealer CTA, so lead-form.js opens its own form.
// Self-gates: does nothing unless the page has #bst-vin-data and a place to sit (the similar-cars rows, else the
// green panel #bst-about-block). 11/29 fix: the green panel only exists on cars without the "What to know" card,
// and once every car got that card (11/28 listing copy) the box stopped showing anywhere; the panel is now optional.
// GA4: ask_jason_start (first keystroke), ask_jason_submit, ask_jason_error.
(function () {
  'use strict';
  var ENDPOINT = ((typeof window.BS_LEADS_URL === 'string' && window.BS_LEADS_URL) ||
    'https://bestest-leads.sweet-paper-5a21.workers.dev').replace(/\/+$/, '') + '/ask';
  var HEADSHOT = 'https://cdn.prod.website-files.com/69b859ffef6f024daf9962a7/6af780fee064d45e0a481ce2_ja-headshot-circle-160.webp'; // floating-head cutout, same as the site's founder quote
  var RIVALS = {"Honda Civic":"Toyota Corolla","Kia Forte":"Hyundai Elantra","Toyota Corolla":"Honda Civic","Hyundai Elantra":"Toyota Corolla","Mazda Mazda3":"Honda Civic","Toyota Prius":"Hyundai Elantra Hybrid","Subaru Impreza":"Mazda3","Honda Civic Hatchback":"Mazda3","Kia K4":"Hyundai Elantra","Honda CR-V":"Toyota RAV4","Toyota RAV4":"Honda CR-V","Mazda CX-5":"Honda CR-V","Hyundai Tucson":"Honda CR-V","Kia Sportage":"Hyundai Tucson","Mazda CX-50":"Subaru Forester","Subaru Forester":"Toyota RAV4","Toyota Tacoma":"Chevrolet Colorado","Ford Maverick":"Hyundai Santa Cruz","Honda Ridgeline":"Toyota Tacoma","Tesla Model Y":"Hyundai Ioniq 5","Hyundai Ioniq 5":"Tesla Model Y","Tesla Model 3":"Hyundai Ioniq 6","Ford Mustang Mach-E":"Tesla Model Y","Kia EV6":"Hyundai Ioniq 5","Kia EV9":"Rivian R1S","BMW iX":"Audi Q8 e-tron","Porsche Taycan":"Tesla Model S","Hyundai Ioniq 6":"Tesla Model 3","Kia Niro EV":"Hyundai Kona Electric","Tesla Model S":"Porsche Taycan","BMW i5":"Mercedes-Benz EQE","Ford F-150 Lightning":"Rivian R1T","Audi e-tron GT":"Porsche Taycan","BMW i7":"Mercedes-Benz EQS","Genesis GV60":"Audi Q4 e-tron","Chevrolet Equinox EV":"Tesla Model Y","Hyundai IONIQ 9":"Kia EV9","Hyundai Kona EV":"Kia Niro EV","Rivian R2":"Tesla Model Y","Subaru Trailseeker":"Toyota bZ Woodland","Subaru Uncharted":"Toyota C-HR","Toyota bZ":"Tesla Model Y","Ford Expedition":"Chevrolet Tahoe","Chevrolet Tahoe":"Ford Expedition","GMC Yukon":"Chevrolet Tahoe","Chevrolet Suburban":"Ford Expedition Max","GMC Yukon XL":"Chevrolet Suburban","Toyota Land Cruiser (200 Series)":"Lexus LX","Ford F-150":"Chevrolet Silverado 1500","Ram 1500":"Ford F-150","Chevrolet Silverado 1500":"Ford F-150","GMC Sierra 1500":"Ram 1500","Toyota Tundra":"Ford F-150","BMW X3":"Mercedes-Benz GLC","Mercedes-Benz GLC":"BMW X3","Audi Q5":"BMW X3","Lexus NX":"Acura RDX","Acura RDX":"Lexus NX","Porsche Macan":"BMW X3","Genesis GV70":"Mercedes-Benz GLC","Porsche Panamera":"BMW 8 Series Gran Coupe","Mercedes-Benz S-Class":"BMW 7 Series","Genesis G90":"Mercedes-Benz S-Class","BMW 7 Series":"Mercedes-Benz S-Class","BMW 8 Series":"Porsche Panamera","Lexus LS":"Genesis G90","BMW X7":"Mercedes-Benz GLS","Lincoln Navigator":"Cadillac Escalade","Lexus LX":"Land Rover Range Rover","Cadillac Escalade":"Lincoln Navigator","Mercedes-Benz E-Class":"BMW 5 Series","BMW 5 Series":"Mercedes-Benz E-Class","Lexus ES":"Genesis G80","Audi A6":"BMW 5 Series","Acura TLX":"Lexus ES","Genesis G80":"Mercedes-Benz E-Class","Mercedes-Benz CLE":"BMW 4 Series","Lexus RX":"Acura MDX","BMW X5":"Mercedes-Benz GLE","Acura MDX":"Lexus RX","Audi Q7":"BMW X5","Lexus GX":"Land Rover Defender","Audi Q8":"BMW X6","Genesis GV80":"BMW X5","Lexus TX":"Acura MDX","BMW 3 Series":"Mercedes-Benz C-Class","BMW 4 Series":"Audi A5","Acura Integra":"Honda Civic Si","Audi A4":"BMW 3 Series","Audi A5":"BMW 4 Series","Lexus IS":"BMW 3 Series","BMW 2 Series":"Audi A3","Genesis G70":"BMW 3 Series","Audi A3":"Mercedes-Benz CLA","Audi Q3":"BMW X1","BMW X1":"Audi Q3","Acura ADX":"Lexus UX","Lexus UX":"Audi Q3","Honda Pilot":"Toyota Highlander","Hyundai Santa Fe":"Kia Sorento","Hyundai Palisade":"Kia Telluride","Toyota 4Runner":"Ford Bronco","Subaru Outback":"Subaru Forester","Toyota Highlander":"Honda Pilot","Honda Passport":"Toyota 4Runner","Kia Sorento":"Hyundai Santa Fe","Toyota Land Cruiser":"Lexus GX","Kia Telluride":"Hyundai Palisade","Toyota Crown Signia":"Lexus RX","Toyota Grand Highlander":"Kia Telluride","Honda Accord":"Toyota Camry","Toyota Camry":"Honda Accord","Kia K5":"Honda Accord","Toyota Crown":"Lexus ES","Hyundai Sonata":"Toyota Camry","Honda Odyssey":"Toyota Sienna","Toyota Sienna":"Honda Odyssey","Kia Carnival":"Toyota Sienna","Mazda CX-30":"Subaru Crosstrek","Honda HR-V":"Toyota Corolla Cross","Hyundai Kona":"Kia Seltos","Toyota Corolla Cross":"Honda HR-V","Subaru Crosstrek":"Mazda CX-30","Kia Niro":"Toyota Corolla Cross Hybrid","Kia Soul":"Nissan Kicks","Nissan Kicks":"Kia Soul","Kia Seltos":"Hyundai Kona"};

  function displayName(make, model) {
    // "Mazda Mazda3" reads "Mazda3" (house style); everything else is make + model.
    return model.toLowerCase().indexOf(make.toLowerCase()) === 0 ? model : (make + ' ' + model);
  }

  function rivalFor(make, model, body) {
    var key = make + ' ' + model;
    if (/hatch/i.test(body || '') && RIVALS[key + ' Hatchback']) return RIVALS[key + ' Hatchback'];
    return RIVALS[key] || '';
  }

  function track(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var CSS =
    '.bstaj{max-width:700px;margin:0 0 32px;padding:18px 22px;border:1px solid #e3e7e4;border-radius:14px;background:#fff;color:#1a1a1a;text-align:left;}' +
    '.bstaj,.bstaj *{font-family:"Montserrat Self",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;box-sizing:border-box;}' +
    '.bstaj-top{display:flex;align-items:center;gap:12px;margin:0 0 8px;}' +
    '.bstaj-photo{width:44px;height:44px;flex:none;display:block;}' +
    '.bstaj-eyebrow{margin:0 0 2px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#217b49;line-height:1.3;}' +
    '.bstaj h2.bstaj-h{margin:0;font-size:17px;font-weight:800;line-height:1.3;color:#1a1a1a;letter-spacing:0;}' +
    '.bstaj p.bstaj-lede{margin:0 0 12px;font-size:14px;line-height:1.55;color:#3b4a42;}' +
    '.bstaj-fields{display:grid;grid-template-columns:1fr 1fr;gap:8px;}' +
    '.bstaj-fields textarea{grid-column:1/-1;height:64px;min-height:64px;resize:vertical;}' +
    '.bstaj input,.bstaj textarea{width:100%;margin:0;padding:8px 11px;font-size:14px;line-height:1.4;color:#1a1a1a;background:#fff;border:1px solid #cfd5dc;border-radius:8px;box-shadow:none;}' +
    '.bstaj input:focus,.bstaj textarea:focus{outline:2px solid #217b49;outline-offset:0;border-color:#217b49;}' +
    '.bstaj-hp{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;opacity:0!important;}' +
    '.bstaj-send{display:flex;align-items:center;flex-wrap:wrap;gap:10px 14px;margin-top:10px;}' +
    '.bstaj-btn{margin:0;padding:9px 16px;font-size:14px;font-weight:700;line-height:1.2;color:#fff;background:#217b49;border:0;border-radius:8px;cursor:pointer;}' +
    '.bstaj-btn:hover{background:#155539;}.bstaj-btn[disabled]{opacity:.6;cursor:default;}' +
    '.bstaj-dealer{padding:0;margin:0;border:0;background:none;font-size:13px;font-weight:600;color:#217b49;cursor:pointer;text-align:left;}' +
    '.bstaj-dealer:hover{text-decoration:underline;}' +
    '.bstaj p.bstaj-fine{margin:8px 0 0;font-size:12px;line-height:1.5;color:#6b7a72;}' +
    '.bstaj p.bstaj-err{margin:8px 0 0;font-size:13px;color:#b42318;}' +
    '.bstaj-done p{margin:4px 0 0;font-size:14px;line-height:1.55;color:#3b4a42;}' +
    '@media (max-width:640px){.bstaj{padding:16px 16px;margin-bottom:24px;}.bstaj-fields{grid-template-columns:1fr;}}';

  function build(vin, about) {
    var d = vin.dataset || {};
    var make = (d.make || '').trim(), model = (d.model || '').trim();
    if (!make || !model) return;
    var name = displayName(make, model);
    var rival = rivalFor(make, model, d.bodyType);
    var example = rival
      ? 'Example: What are your thoughts on ' + name + ' vs. ' + rival + '?'
      : 'Example: What are your thoughts on the ' + name + '?';
    var title = [d.isCertified === 'true' ? 'Certified' : '', d.year, make, model, d.trim].filter(Boolean).join(' ');

    if (!document.getElementById('bstaj-css')) {
      var st = document.createElement('style'); st.id = 'bstaj-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }

    var box = document.createElement('section');
    box.className = 'bstaj';
    box.id = 'bst-ask-jason';
    box.setAttribute('aria-label', 'Ask Jason');
    box.innerHTML =
      '<form class="bstaj-form" novalidate>' +
        '<div class="bstaj-top">' +
          '<img class="bstaj-photo" src="' + HEADSHOT + '" alt="Jason Allan" width="44" height="44" loading="lazy" decoding="async">' +
          '<div><p class="bstaj-eyebrow">Ask Jason</p>' +
          '<h2 class="bstaj-h">Have a question about the ' + esc(name) + '?</h2></div>' +
        '</div>' +
        '<p class="bstaj-lede">Send it to me. I\u2019m Jason Allan, Bestest\u2019s founder and the former head of vehicle reviews and ratings at Kelley Blue Book. I\u2019ve driven this generation ' + esc(name) + ', and I answer every question myself, by email.</p>' +
        '<div class="bstaj-fields">' +
          '<textarea name="question" aria-label="Your question" placeholder="' + esc(example) + '" maxlength="2000" required></textarea>' +
          '<input name="first_name" aria-label="First name" placeholder="First name" autocomplete="given-name" maxlength="60" required>' +
          '<input name="email" type="email" aria-label="Email" placeholder="Email" autocomplete="email" maxlength="200" required>' +
          '<input name="company" class="bstaj-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '</div>' +
        '<div class="bstaj-send">' +
          '<button type="submit" class="bstaj-btn">Send to Jason</button>' +
          '<button type="button" class="bstaj-dealer" hidden>Want to know if this one\u2019s still available? Ask the dealer \u2192</button>' +
        '</div>' +
        '<p class="bstaj-err" role="alert" hidden></p>' +
        '<p class="bstaj-fine">Your question goes to me, not the dealer.</p>' +
      '</form>' +
      '<div class="bstaj-done" hidden aria-live="polite">' +
        '<div class="bstaj-top">' +
          '<img class="bstaj-photo" src="' + HEADSHOT + '" alt="" width="44" height="44" loading="lazy" decoding="async">' +
          '<div><p class="bstaj-eyebrow">Ask Jason</p><h2 class="bstaj-h"></h2></div>' +
        '</div>' +
        '<p></p>' +
      '</div>';

    // Just above the similar-cars rows; falls back to after the green panel.
    var anchor = document.getElementById('bst-same-model-section') || document.getElementById('bst-same-segment-section');
    if (anchor) anchor.parentNode.insertBefore(box, anchor);
    else if (about) about.parentNode.insertBefore(box, about.nextSibling);
    else return;
    var founder = about && about.querySelector('.bst-about-founder');
    if (founder) founder.style.display = 'none';

    // Tighten the gap above the box (Jason 11/28): the page's end-of-section spacer (.bst-below-end, 48px)
    // plus the last card's 24px margin left 72px. Shrink the spacer instead of measuring (a measured pull-up
    // ran before vdp.js finished laying out the cards and overlapped them).
    var spacer = document.querySelector('.bst-below-end');
    if (spacer) { spacer.style.height = '8px'; spacer.style.minHeight = '0'; spacer.style.padding = '0'; spacer.style.margin = '0'; }

    var form = box.querySelector('form'), err = box.querySelector('.bstaj-err');
    var btn = box.querySelector('.bstaj-btn'), dealerBtn = box.querySelector('.bstaj-dealer');
    var shownAt = Date.now(), started = false;

    function dealerCta() { return document.getElementById('bst-main-cta') || document.getElementById('bst-slim-cta'); }
    // The dealer CTA is built by another embed, sometimes after this runs.
    var tries = 0;
    (function showDealer() {
      if (dealerCta()) { dealerBtn.hidden = false; return; }
      if (++tries < 40) setTimeout(showDealer, 250);
    })();
    dealerBtn.addEventListener('click', function () {
      var cta = dealerCta();
      if (cta) cta.click();
      track('ask_jason_dealer_click', { vin: d.vin || '' });
    });

    form.addEventListener('input', function () {
      if (started) return; started = true;
      track('ask_jason_start', { vin: d.vin || '', model: name });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = form.question.value.trim(), fn = form.first_name.value.trim(), em = form.email.value.trim();
      var problem = q.length < 3 ? 'Type your question first.'
        : !fn ? 'Add your first name, so I know who I’m writing to.'
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? 'Check your email address. That’s where my answer goes.' : '';
      if (problem) { err.textContent = problem; err.hidden = false; return; }
      err.hidden = true; btn.disabled = true; btn.textContent = 'Sending…';

      var payload = {
        question: q, first_name: fn, email: em, company: form.company.value,
        elapsed_ms: Date.now() - shownAt,
        model: name, vehicle_title: title, vin: d.vin || '', price: d.price || '',
        dealer_name: d.dealerName || '', vdp_url: location.origin + location.pathname,
        example_shown: example
      };
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      fetch(ENDPOINT, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || !j.ok) throw new Error((j && j.error) || ('http_' + r.status));
        });
      }).then(function () {
        clearTimeout(timer);
        var done = box.querySelector('.bstaj-done');
        done.querySelector('h2').textContent = 'Got it, ' + fn + '.';
        done.querySelector(':scope > p').textContent = 'Your question is in my inbox. I’ll reply to ' + em + ' myself.';
        form.hidden = true; done.hidden = false;
        track('ask_jason_submit', { vin: d.vin || '', model: name, had_rival_example: !!rival });
      }).catch(function (ex) {
        clearTimeout(timer);
        btn.disabled = false; btn.textContent = 'Send to Jason';
        err.textContent = 'That didn’t go through. Try again, or email me at jason@shopbestest.com.';
        err.hidden = false;
        track('ask_jason_error', { error: String((ex && ex.message) || ex).slice(0, 80) });
      });
    });
  }

  function init() {
    if (document.getElementById('bst-ask-jason')) return;
    var vin = document.getElementById('bst-vin-data');
    if (!vin) return;
    // The rows and the green panel are both built by other scripts after DOMContentLoaded.
    var n = 0;
    (function wait() {
      var about = document.getElementById('bst-about-block');
      var rows = document.getElementById('bst-same-model-section') || document.getElementById('bst-same-segment-section');
      // The rows are the anchor; the panel is only a fallback (most cars have none since 11/28), so wait up to
      // ~3 s for the rows before settling for the panel, and up to ~10 s in all.
      if (rows || (about && n >= 12)) { build(vin, about); return; }
      if (++n < 40) setTimeout(wait, 250);
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
