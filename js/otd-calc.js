/* Bestest out-the-door calculator: used car bought from a dealer, registered in Orange County, CA.
 * Mounts into <div id="bst-otd-calc" data-...></div> on the tax-and-fees guide. No data leaves the browser.
 *
 * One home for every number: this file holds the arithmetic only.
 * - City tax rates are read from the page's own table (table[data-otd-rates]: one <tr id> per city,
 *   name in the first cell, "7.75%" in the second), so a quarterly rate change is one edit to the article.
 * - Fees come from the mount's data attributes (data-reg, data-chp, data-vlf, data-tif, data-county,
 *   data-abate, data-transfer, data-smogx, data-smogtest, data-doc, data-rif, data-asof).
 * If either is missing the box does not mount: the page's tables still carry every fact.
 *
 * Rules, as the guide states them (sources in the article's NOTES.md):
 * - sales tax = the rate where the car is registered x (price + doc fee); no trade-in credit
 * - doc fee at the $85 cap; DMV transfer fee on every sale
 * - registration paid up: nothing more to the DMV. Due: a year of registration, CHP, vehicle license
 *   (0.65% of value), transportation improvement (by value tier), county fees, and for gas cars the
 *   smog abatement fee; electric cars add the road improvement fee
 * - smog on the sale: gas/hybrid four model years old or newer pay the smog transfer fee; older gas
 *   cars get a dealer smog check (up to data-smogtest); electric cars nothing
 * Class prefix bstot- avoids collisions with Webflow and the article styles. */
(function () {
  var SANS = '"Montserrat",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif';
  var CSS =
    '.bstot{font-family:' + SANS + ';background:#f4f8f5;border:1px solid #d3e8da;border-radius:12px;padding:22px 22px 18px;margin:8px 0 30px;color:#0E1523}' +
    '.bstot h3.bstot-h{font-family:' + SANS + ';font-size:20px;font-weight:800;line-height:1.3;margin:0 0 4px;color:#0E1523}' +
    // p rules carry 2 classes + element so they beat the article template's .ba-col p (serif)
    '.bstot p.bstot-sub{font-family:' + SANS + ';font-size:14px;line-height:1.5;color:#4b5563;margin:0 0 16px}' +
    '.bstot-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px}' +
    '.bstot label{display:block;font-family:' + SANS + ';font-size:13px;font-weight:700;margin:0 0 5px;color:#1f2937}' +
    '.bstot input,.bstot select{width:100%;box-sizing:border-box;font:500 16px "Montserrat",sans-serif;padding:10px 12px;border:1px solid #c5d3ca;border-radius:8px;background:#fff;color:#0E1523}' +
    '.bstot input:focus,.bstot select:focus{outline:2px solid #217b49;outline-offset:1px}' +
    '.bstot-out{margin:16px 0 0;background:#fff;border-radius:10px;padding:16px 18px;border:1px solid #d3e8da}' +
    '.bstot .bstot-out p{font-family:' + SANS + ';margin:6px 0 0;font-size:15px;font-weight:500;line-height:1.55;color:#1f2937}' +
    '.bstot .bstot-out p.bstot-k{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#217b49;margin:0}' +
    '.bstot .bstot-out p.bstot-big{font-size:30px;font-weight:800;line-height:1.15;color:#155539;margin:2px 0 2px}' +
    '.bstot .bstot-out p.bstot-over{margin:0 0 12px;color:#4b5563}' +
    '.bstot-rows{border-top:1px solid #e3e7e4}' +
    '.bstot-row{display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-bottom:1px solid #e3e7e4;font-family:' + SANS + ';font-size:15px;line-height:1.4;color:#1f2937}' +
    '.bstot-row span:last-child{font-weight:700;white-space:nowrap;color:#0E1523}' +
    '.bstot-row small{display:block;font-size:12.5px;font-weight:500;color:#6b7280}' +
    '.bstot .bstot-out p.bstot-fine{font-size:12.5px;color:#6b7280;margin-top:12px}' +
    '@media (max-width:600px){.bstot{padding:18px 16px 14px}.bstot-grid{grid-template-columns:1fr}.bstot .bstot-out p.bstot-big{font-size:27px}}';

  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function num(v) { var n = parseFloat(String(v).replace(/[^0-9.]/g, '')); return isNaN(n) ? null : n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }

  /* Cities and rates from the article's own table. */
  function readRates() {
    var rows = document.querySelectorAll('table[data-otd-rates] tr[id]'), out = [];
    for (var i = 0; i < rows.length; i++) {
      var td = rows[i].querySelectorAll('td');
      if (td.length < 2) continue;
      var rate = parseFloat(td[1].textContent);
      var name = td[0].textContent.replace(/\s+/g, ' ').trim();
      if (name && rate > 0 && rate < 20) out.push({ id: rows[i].id, name: name, rate: rate });
    }
    return out;
  }

  /* Fees from the mount's data attributes; null if any is missing or not a number. */
  function readFees(root) {
    var keys = ['reg', 'chp', 'vlf', 'county', 'abate', 'transfer', 'smogx', 'smogtest', 'doc', 'rif'], f = {};
    for (var i = 0; i < keys.length; i++) {
      var v = parseFloat(root.getAttribute('data-' + keys[i]));
      if (isNaN(v)) return null;
      f[keys[i]] = v;
    }
    // data-tif="5000:35,25000:69,35000:138,60000:208,max:242": fee for a value below each ceiling
    var tif = (root.getAttribute('data-tif') || '').split(',').map(function (p) {
      var a = p.split(':'); return { under: a[0] === 'max' ? Infinity : parseFloat(a[0]), fee: parseFloat(a[1]) };
    });
    if (!tif.length || tif.some(function (t) { return isNaN(t.fee) || (t.under !== Infinity && isNaN(t.under)); })) return null;
    if (tif[tif.length - 1].under !== Infinity) return null;
    f.tif = tif;
    f.asof = root.getAttribute('data-asof') || '';
    return f;
  }

  function tifFor(fees, price) {
    for (var i = 0; i < fees.tif.length; i++) if (price < fees.tif[i].under) return fees.tif[i].fee;
    return fees.tif[fees.tif.length - 1].fee;
  }

  /* The whole calculation. type: new-gas | old-gas | ev. reg: paid | due | unsure. Exposed for tests. */
  function compute(fees, price, rate, type, reg) {
    var lines = [];
    var tax = price * rate / 100, docTax = fees.doc * rate / 100;
    lines.push({ k: 'Price', v: price });
    lines.push({ k: 'Sales tax on the car', note: rate.toFixed(2) + '%', v: tax });
    lines.push({ k: 'Doc fee', note: 'the most a dealer can charge', v: fees.doc });
    lines.push({ k: 'Sales tax on the doc fee', v: docTax });
    lines.push({ k: 'DMV transfer fee', v: fees.transfer });
    if (type === 'new-gas') lines.push({ k: 'Smog transfer fee', v: fees.smogx });
    if (type === 'old-gas') lines.push({ k: 'Smog check', note: 'up to this much, plus the state’s certificate fee, if the dealer charges for it', v: fees.smogtest });
    var year = fees.reg + fees.chp + fees.vlf * price + tifFor(fees, price) + fees.county +
      (type === 'ev' ? fees.rif : fees.abate);
    if (reg === 'due') lines.push({ k: 'A year of DMV registration fees', note: 'up to this much', v: year });
    var total = 0;
    for (var i = 0; i < lines.length; i++) total += lines[i].v;
    return { lines: lines, total: total, year: year, over: total - price };
  }

  function mount(root) {
    if (root.getAttribute('data-ready')) return;
    var fees = readFees(root), cities = readRates();
    if (!fees || cities.length < 2) return; // fail closed: the page's tables carry the facts
    root.setAttribute('data-ready', '1');
    if (!document.getElementById('bstot-css')) {
      var s = document.createElement('style'); s.id = 'bstot-css'; s.textContent = CSS;
      (document.head || document.documentElement).appendChild(s);
    }
    var opts = '<option value="">Choose your city</option>';
    for (var i = 0; i < cities.length; i++) opts += '<option value="' + i + '">' + esc(cities[i].name) + '</option>';
    var box = el(
      '<div class="bstot">' +
      '<h3 class="bstot-h">What will my car cost out the door?</h3>' +
      '<p class="bstot-sub">Enter the price and the city where you live. Nothing you type leaves this page.</p>' +
      '<div class="bstot-grid">' +
        '<div><label for="bstot-price">Car’s price</label><input id="bstot-price" inputmode="numeric" placeholder="$25,000" autocomplete="off"></div>' +
        '<div><label for="bstot-city">City where you’ll register it</label><select id="bstot-city">' + opts + '</select></div>' +
        '<div><label for="bstot-type">Type of car</label><select id="bstot-type">' +
          '<option value="new-gas">Gas or hybrid, 4 years or newer</option>' +
          '<option value="old-gas">Gas or hybrid, 5 years or older</option>' +
          '<option value="ev">Electric</option></select></div>' +
        '<div><label for="bstot-reg">Is the registration paid up?</label><select id="bstot-reg">' +
          '<option value="unsure">Not sure</option><option value="paid">Yes, it’s paid up</option><option value="due">No, it’s due or expired</option></select></div>' +
      '</div>' +
      '<div class="bstot-out" hidden aria-live="polite"></div>' +
      '</div>');
    root.appendChild(box);

    var $ = function (id) { return box.querySelector('#' + id); };
    var out = box.querySelector('.bstot-out');
    var tracked = false;

    function update() {
      var price = num($('bstot-price').value), ci = $('bstot-city').value;
      if (price == null || price <= 0 || ci === '') { out.hidden = true; return; }
      var city = cities[+ci], type = $('bstot-type').value, reg = $('bstot-reg').value;
      var r = compute(fees, price, city.rate, type, reg);
      var rows = '';
      for (var i = 0; i < r.lines.length; i++) {
        var L = r.lines[i];
        rows += '<div class="bstot-row"><span>' + esc(L.k) + (L.note ? '<small>' + esc(L.note) + '</small>' : '') + '</span><span>' + money(L.v) + '</span></div>';
      }
      var more = reg === 'unsure'
        ? '<p>If the registration turns out to be due or expired, add up to about ' + money(r.year) + ' for a year of DMV fees. Ask the dealer when it runs out.</p>'
        : '';
      out.hidden = false;
      out.innerHTML =
        '<p class="bstot-k">Out the door in ' + esc(city.name) + '</p>' +
        '<p class="bstot-big">About ' + money(r.total) + '</p>' +
        '<p class="bstot-over">That’s ' + money(r.over) + ' on top of the price.</p>' +
        '<div class="bstot-rows">' + rows + '</div>' + more +
        '<p class="bstot-fine">An estimate' + (fees.asof ? ' from ' + esc(fees.asof) + ' tax rates and DMV fees' : '') +
        ', not a quote. If the price you entered already includes the dealer’s doc fee, take ' + money(fees.doc * (1 + city.rate / 100)) + ' off. A trade-in doesn’t lower the tax. Dealer add-ons and any electronic filing charge aren’t included.</p>';
      if (!tracked && typeof window.gtag === 'function') {
        tracked = true;
        try { window.gtag('event', 'otd_calc_result', { tax_rate: city.rate.toFixed(2) }); } catch (e) {}
      }
    }

    ['bstot-price', 'bstot-city', 'bstot-type', 'bstot-reg'].forEach(function (id) {
      $(id).addEventListener('input', update);
      $(id).addEventListener('change', update);
    });
    // tidy the price as the shopper leaves the field: 25000 -> $25,000
    $('bstot-price').addEventListener('blur', function () { var n = num(this.value); if (n != null && n > 0) this.value = money(n); });
  }

  function init() {
    var roots = document.querySelectorAll('#bst-otd-calc, .bst-otd-calc');
    for (var i = 0; i < roots.length; i++) mount(roots[i]);
  }
  window.BestestOTD = { compute: compute, readFees: readFees, readRates: readRates };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
