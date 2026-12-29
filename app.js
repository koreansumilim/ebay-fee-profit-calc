/* ==========================================================================
   BidMargin — eBay Seller Fee, Promoted Listings & Profit Calculator (US)
   Pure browser calculation · no external requests · inputs sync to URL query
   --------------------------------------------------------------------------
   POLICY — verified 2026-12-30 against eBay's official US fee pages:
   · Selling fees (id=4822): final value fee % + per-order fee ($0.30 orders
     of $10 or less, $0.40 over $10); category exceptions; 1.65% international
     fee (US registered address, not using eBay International Shipping);
     seller currency conversion charge 3.25% (US registered address).
   · Store selling fees (id=4809): Starter/Basic/Premium/Anchor subscription
     prices (monthly / yearly-billed-monthly) and the Basic+ store fee table.
   · Promoted Listings general strategy (formerly Standard): ad rate 2%–100%
     of the total amount of the sale, charged when a promoted item sells after
     an ad interaction (30-day click attribution).
   · Top Rated Plus: 10% off the percentage portion of the final value fee
     (not the per-order fee).
   · No US fee change had been announced for 2027 as of 2026-12-30.
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.BIDMARGIN_CONFIG || {};

  /* ---------- fee structures ---------- */
  function M() { return { kind: 'marginal', tiers: Array.prototype.slice.call(arguments) }; }
  function W() { return { kind: 'whole', bands: Array.prototype.slice.call(arguments) }; }
  function F(rate) { return { kind: 'flat', rate: rate }; }

  var STORE_PLANS = {
    none:    { label: 'No Store', monthly: 0,     yearly: 0,     storeRates: false },
    starter: { label: 'Starter',  monthly: 7.95,  yearly: 4.95,  storeRates: false },
    basic:   { label: 'Basic',    monthly: 27.95, yearly: 21.95, storeRates: true },
    premium: { label: 'Premium',  monthly: 74.95, yearly: 59.95, storeRates: true },
    anchor:  { label: 'Anchor',   monthly: 349.95, yearly: 299.95, storeRates: true }
  };

  var POLICY = {
    verified: '2026-12-30',
    effective: '2026–2027 US rate card (no 2027 US fee change announced as of 2026-12-30)',
    perOrder: { lowThreshold: 10, low: 0.30, high: 0.40 },
    internationalRate: 1.65,        /* % of total amount of the sale (US-registered sellers) */
    currencyConversionRate: 3.25,   /* % — only when eBay converts currency on another eBay site */
    trpDiscount: 0.10,              /* Top Rated Plus: 10% off the FVF percentage portion */
    promoted: { min: 2, max: 100, windowDays: 30 },
    storePlans: STORE_PLANS,

    categories: {
      'most': {
        label: 'Most categories (Home & Garden, Clothing, Toys, Auto parts…)',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 12.7], [Infinity, 2.35])
      },
      'books': {
        label: 'Books & Magazines, Movies & TV, Music (except Vinyl)',
        noStore: M([7500, 15.3], [Infinity, 2.35]),
        store:   M([2500, 15.3], [Infinity, 2.35])
      },
      'vinyl': {
        label: 'Vinyl Records',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 12.7], [Infinity, 2.35])
      },
      'coins': {
        label: 'Coins & Paper Money (except Bullion)',
        noStore: M([7500, 13.25], [Infinity, 2.35]),
        store:   M([4000, 9], [Infinity, 2.35])
      },
      'bullion': {
        label: 'Coins & Paper Money > Bullion',
        noStore: W([7500, 13.6], [Infinity, 7]),
        store:   W([1500, 7.5], [10000, 5], [Infinity, 4.5])
      },
      'handbags': {
        label: "Women's Bags & Handbags",
        noStore: W([2000, 15], [Infinity, 9]),
        store:   W([2000, 13], [Infinity, 7])
      },
      'collectibles': {
        label: 'Select Collectibles (comics, trading cards, CCG)',
        noStore: M([7500, 13.25], [Infinity, 2.35]),
        store:   M([2500, 12.35], [Infinity, 2.35])
      },
      'jewelry': {
        label: 'Jewelry & Watches (except Watches, Parts & Accessories)',
        noStore: W([5000, 15], [Infinity, 9]),
        store:   W([5000, 13], [Infinity, 7])
      },
      'watches': {
        label: 'Jewelry & Watches > Watches, Parts & Accessories',
        noStore: M([1000, 15], [7500, 6.5], [Infinity, 3]),
        store:   M([1000, 12.5], [5000, 4], [Infinity, 3])
      },
      'nft': {
        label: 'NFT categories',
        noStore: F(5),
        store:   F(5)
      },
      'business-special': {
        label: 'Select Business & Industrial (heavy equipment, printing presses…)',
        noStore: M([15000, 3], [Infinity, 0.5]),
        store:   M([15000, 2.5], [Infinity, 0.5])
      },
      'guitars': {
        label: 'Musical Instruments > Guitars & Basses',
        noStore: M([7500, 6.7], [Infinity, 2.35]),
        store:   M([2500, 6.7], [Infinity, 2.35])
      },
      'sneakers': {
        label: 'Athletic Shoes (Men\'s / Women\'s)',
        sneakers: true,
        noStore: F(13.6),
        store:   F(12.7)
      },
      'cameras': {
        label: 'Most Cameras & Photo categories',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 9.35], [Infinity, 2.35])
      },
      'cell-phones': {
        label: 'Most Cell Phones & Accessories categories',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 9.35], [Infinity, 2.35])
      },
      'consumer-electronics': {
        label: 'Most Consumer Electronics categories',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 9.35], [Infinity, 2.35])
      },
      'computers': {
        label: 'Most Computers/Tablets & Networking categories',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 9.35], [Infinity, 2.35])
      },
      'laptops': {
        label: 'Laptops, Desktops, Tablets, Monitors, Printers, Drives, CPUs…',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 7.35], [Infinity, 2.35])
      },
      'game-consoles': {
        label: 'Video Game Consoles',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 7.35], [Infinity, 2.35])
      },
      'video-games': {
        label: 'Video Games & Accessories',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 12.7], [Infinity, 2.35])
      },
      'musical-instruments': {
        label: 'Most Musical Instruments & Gear categories',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 10.35], [Infinity, 2.35])
      },
      'dj-audio': {
        label: 'DJ Equipment, Pro Audio Equipment',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 9.35], [Infinity, 2.35])
      },
      'automotive': {
        label: 'eBay Motors — Parts & Accessories (most)',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([1000, 11.5], [Infinity, 2.35])
      },
      'tires': {
        label: 'eBay Motors — Tires',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([1000, 9.5], [Infinity, 2.35])
      },
      'stamps': {
        label: 'Stamps',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 9.7], [Infinity, 2.35])
      },
      'other': {
        label: 'All other categories',
        noStore: M([7500, 13.6], [Infinity, 2.35]),
        store:   M([2500, 12.7], [Infinity, 2.35])
      }
    }
  };

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function num(v, fb) {
    var n = parseFloat(String(v).replace(/[$,]/g, ''));
    return isFinite(n) ? n : (fb || 0);
  }
  function clampNum(v, min, max, fb) {
    var n = num(v, fb);
    if (n < min) n = min;
    if (n > max) n = max;
    return n;
  }
  function round2(x) { return Math.floor(x * 100 + 0.5 + 1e-9) / 100; }
  function fmtUsd(n) {
    var v = Math.abs(round2(n)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < 0 ? '-$' : '$') + v;
  }
  function fmtPct(n, digits) {
    var d = digits === undefined ? 1 : digits;
    return (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d) + '%';
  }
  function money0(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }
  function assign(base, over) {
    var out = {};
    for (var k in base) out[k] = base[k];
    for (var j in over) out[j] = over[j];
    return out;
  }

  /* ---------- final value fee ---------- */
  function structFor(catKey, storeRates) {
    var cat = POLICY.categories[catKey] || POLICY.categories.most;
    return storeRates ? cat.store : cat.noStore;
  }

  function tierFee(struct, base, sneakers, storeRates) {
    if (sneakers) {
      if (base >= 150) return base * (storeRates ? 7 : 8) / 100;
      return base * (storeRates ? 12.7 : 13.6) / 100;
    }
    if (struct.kind === 'flat') return base * struct.rate / 100;
    if (struct.kind === 'whole') {
      for (var i = 0; i < struct.bands.length; i++) {
        if (base <= struct.bands[i][0]) return base * struct.bands[i][1] / 100;
      }
      var last = struct.bands[struct.bands.length - 1];
      return base * last[1] / 100;
    }
    var total = 0, prev = 0;
    for (var j = 0; j < struct.tiers.length; j++) {
      var upTo = struct.tiers[j][0], rate = struct.tiers[j][1];
      var upper = Math.min(base, upTo);
      if (upper > prev) total += (upper - prev) * rate / 100;
      prev = upTo;
      if (base <= upTo) break;
    }
    return total;
  }

  function moneyTier(v) {
    return '$' + v.toLocaleString('en-US');
  }

  function rateLabel(catKey, storeRates, base) {
    var cat = POLICY.categories[catKey] || POLICY.categories.most;
    if (cat.sneakers) {
      if (base >= 150) return (storeRates ? '7%' : '8%') + ' (athletic shoes ≥ $150)';
      return (storeRates ? '12.7%' : '13.6%') + ' (athletic shoes < $150)';
    }
    var s = storeRates ? cat.store : cat.noStore;
    if (s.kind === 'flat') return s.rate + '%';
    if (s.kind === 'whole') {
      var parts = [];
      for (var i = 0; i < s.bands.length; i++) {
        var b = s.bands[i];
        parts.push(s.bands[i][1] + '% ' + (b[0] === Infinity ? 'over' : 'up to ' + moneyTier(b[0])));
      }
      return parts.join(' · ');
    }
    var out = [];
    var prev = 0;
    for (var j = 0; j < s.tiers.length; j++) {
      var upTo = s.tiers[j][0], rate = s.tiers[j][1];
      if (upTo === Infinity) {
        out.push(rate + '% ' + (prev > 0 ? 'over ' + moneyTier(prev) : ''));
      } else if (j === 0) {
        out.push(rate + '% up to ' + moneyTier(upTo));
      } else {
        out.push(rate + '% ' + moneyTier(prev) + '–' + moneyTier(upTo));
      }
      prev = upTo;
    }
    return out.join(' + ').replace(/\s+/g, ' ').trim();
  }

  /* ---------- core calculation ---------- */
  function calcCore(inp) {
    var price = Math.max(0, num(inp.price, 0));
    var ship = Math.max(0, num(inp.ship, 0));
    var taxRate = clampNum(inp.taxRate, 0, 30, 0);
    var catKey = POLICY.categories[inp.category] ? inp.category : 'most';
    var cat = POLICY.categories[catKey];
    var planKey = STORE_PLANS[inp.store] ? inp.store : 'none';
    var plan = STORE_PLANS[planKey];
    var billing = inp.billing === 'yearly' ? 'yearly' : 'monthly';
    var storeRates = plan.storeRates;
    var trp = inp.trp === true || inp.trp === 'true' || inp.trp === 'on';
    var intlMode = (inp.intl === 'intl' || inp.intl === 'eis') ? inp.intl : 'domestic';
    var adRate = clampNum(inp.adRate, 0, 100, 0);
    var attributed = !(inp.attributed === false || inp.attributed === 'false');
    var productCost = Math.max(0, num(inp.productCost, 0));
    var sellerShipping = Math.max(0, num(inp.sellerShipping, 0));
    var packaging = Math.max(0, num(inp.packaging, 0));
    var otherCost = Math.max(0, num(inp.otherCost, 0));
    var orders = Math.max(0, num(inp.orders, 0));

    var tax = round2((price + ship) * taxRate / 100);
    var feeBase = round2(price + ship + tax);           /* total amount of the sale */

    var sneakers = !!cat.sneakers;
    var fvfRaw = tierFee(structFor(catKey, storeRates), feeBase, sneakers, storeRates);
    var fvf = round2(fvfRaw * (trp ? (1 - POLICY.trpDiscount) : 1));

    var noPerOrder = sneakers && feeBase >= 150;
    var perOrder = noPerOrder ? 0 : (feeBase <= POLICY.perOrder.lowThreshold ? POLICY.perOrder.low : POLICY.perOrder.high);

    var intlFee = intlMode === 'intl' ? round2(feeBase * POLICY.internationalRate / 100) : 0;
    var adFee = attributed ? round2(feeBase * adRate / 100) : 0;

    var feeSubtotal = round2(fvf + perOrder + intlFee);
    var totalEbayFees = round2(feeSubtotal + adFee);
    var payout = round2(price + ship - totalEbayFees);

    var costs = round2(productCost + sellerShipping + packaging + otherCost);
    var storeMonthly = billing === 'yearly' ? plan.yearly : plan.monthly;
    var storePerOrder = (storeMonthly > 0 && orders > 0) ? storeMonthly / orders : 0;
    var net = round2(payout - costs - storePerOrder);

    var revenue = round2(price + ship);
    var margin = revenue > 0 ? net / revenue * 100 : 0;
    var roi = costs > 0 ? net / costs * 100 : 0;
    var effectiveRate = feeBase > 0 ? feeSubtotal / feeBase * 100 : 0;

    var profitBeforeAds = round2(net + adFee);
    var breakEvenAdRate = (feeBase > 0 && profitBeforeAds > 0) ? profitBeforeAds / feeBase * 100 : 0;

    var warnings = [];
    if (price <= 0) warnings.push('Enter an item price above $0.');
    if (storeMonthly > 0 && orders <= 0) warnings.push('Enter your monthly order count to spread the ' + plan.label + ' Store subscription ($' + storeMonthly.toFixed(2) + '/mo) across orders.');
    if (attributed && adRate > 0 && profitBeforeAds <= 0) warnings.push('This order loses money before ads — any Promoted Listings ad rate makes it worse.');
    else if (attributed && adRate > 0 && adRate > breakEvenAdRate) warnings.push('Your ' + fmtPct(adRate, 1) + ' ad rate is above the ' + fmtPct(breakEvenAdRate, 1) + ' break-even ad rate — attributed sales lose money.');
    if (cat.sneakers && feeBase >= 150 && trp) warnings.push('Top Rated Plus discount applies to the percentage portion only — the per-order fee ($0 for athletic shoes ≥ $150) is not discounted.');

    return {
      price: price, ship: ship, taxRate: taxRate, tax: tax, feeBase: feeBase,
      category: catKey, categoryLabel: cat.label, planKey: planKey, planLabel: plan.label,
      billing: billing, storeRates: storeRates, storeMonthly: storeMonthly, storePerOrder: storePerOrder,
      trp: trp, intlMode: intlMode, adRate: adRate, attributed: attributed,
      productCost: productCost, sellerShipping: sellerShipping, packaging: packaging, otherCost: otherCost,
      orders: orders, costs: costs, revenue: revenue,
      fvf: fvf, fvfRateLabel: rateLabel(catKey, storeRates, feeBase),
      perOrder: perOrder, intlFee: intlFee, adFee: adFee,
      feeSubtotal: feeSubtotal, totalEbayFees: totalEbayFees, payout: payout,
      net: net, margin: margin, roi: roi, effectiveRate: effectiveRate,
      profitBeforeAds: profitBeforeAds, breakEvenAdRate: breakEvenAdRate,
      monthlyFees: round2(orders * totalEbayFees + storeMonthly),
      monthlyProfit: round2(orders * net),
      warnings: warnings
    };
  }

  /* ---------- break-even price (bisection over item price) ---------- */
  function solveBreakEvenPrice(inp) {
    var probe = assign(inp, { price: 200000 });
    if (calcCore(probe).net <= 0) return null;
    var lo = 0.01, hi = 200000;
    for (var i = 0; i < 60; i++) {
      var mid = (lo + hi) / 2;
      var r = calcCore(assign(inp, { price: mid }));
      if (r.net >= 0) hi = mid; else lo = mid;
    }
    return round2(hi);
  }

  /* ---------- store tier comparison ---------- */
  function compareStores(inp) {
    var keys = ['none', 'starter', 'basic', 'premium', 'anchor'];
    var baseRes = calcCore(assign(inp, { store: 'none' }));
    var rows = [];
    keys.forEach(function (k) {
      var r = calcCore(assign(inp, { store: k }));
      var saving = Math.max(0, baseRes.feeSubtotal - r.feeSubtotal);
      var beOrders = (k !== 'none' && saving > 0.0001 && r.storeMonthly > 0) ? Math.ceil(r.storeMonthly / saving) : null;
      rows.push({
        key: k, label: r.planLabel, storeMonthly: r.storeMonthly, billing: r.billing,
        fvf: r.fvf, feeSubtotal: r.feeSubtotal, perOrderNet: r.net,
        monthlyFees: r.monthlyFees, monthlyNet: r.monthlyProfit,
        savingPerOrder: saving, breakEvenOrders: beOrders,
        fvfRateLabel: r.fvfRateLabel, hasStoreRates: r.storeRates
      });
    });
    var best = rows[0];
    rows.forEach(function (row) { if (row.monthlyNet > best.monthlyNet + 0.0001) best = row; });
    return { rows: rows, bestKey: best.key, baseFeeSubtotal: baseRes.feeSubtotal };
  }

  function calcAll(inp) {
    var res = calcCore(inp);
    res.breakEvenPrice = solveBreakEvenPrice(inp);
    res.storeComparison = compareStores(inp);
    return res;
  }

  /* ---------- rendering ---------- */
  function readInputs() {
    return {
      price: ($('#itemPrice') || {}).value,
      ship: ($('#buyerShipping') || {}).value,
      taxRate: ($('#taxRate') || {}).value,
      category: ($('#category') || {}).value,
      store: ($('#storePlan') || {}).value,
      billing: ($('#storeBilling') || {}).value,
      trp: ($('#topRatedPlus') || {}).checked,
      intl: ($('#intlMode') || {}).value,
      adRate: ($('#adRate') || {}).value,
      attributed: ($('#adAttributed') || {}).checked,
      productCost: ($('#productCost') || {}).value,
      sellerShipping: ($('#sellerShipping') || {}).value,
      packaging: ($('#packaging') || {}).value,
      otherCost: ($('#otherCost') || {}).value,
      orders: ($('#ordersMonth') || {}).value
    };
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function renderBreakdown(res) {
    var host = $('#breakdownBars');
    if (!host) return;
    var items = [
      { key: 'fvf', label: 'Final value fee', value: res.fvf },
      { key: 'perorder', label: 'Per-order fee', value: res.perOrder },
      { key: 'intl', label: 'International fee', value: res.intlFee },
      { key: 'ads', label: 'Promoted ads', value: res.adFee },
      { key: 'costs', label: 'Costs + shipping', value: res.costs },
      { key: 'store', label: 'Store subscription', value: res.storePerOrder },
      { key: 'profit', label: 'Net profit', value: res.net }
    ];
    var scale = Math.max(res.feeBase, res.revenue, 1);
    host.innerHTML = items.map(function (it) {
      var isLoss = it.key === 'profit' && it.value < 0;
      var width = Math.max(0, Math.min(100, Math.abs(it.value) / scale * 100));
      if (Math.abs(it.value) > 0.0001 && width < 2) width = 2;
      var pctText = res.feeBase > 0 ? fmtPct(it.value / res.feeBase * 100, 1) : '0.0%';
      return '<div class="brow' + (isLoss ? ' is-loss' : '') + '" role="listitem" data-key="' + it.key + '" title="' + esc(pctText + ' of total sale') + '">' +
        '<span class="brow-label">' + esc(it.label) + '</span>' +
        '<span class="brow-track" aria-hidden="true"><span class="brow-fill" style="width:' + Math.round(width) + '%"></span></span>' +
        '<span class="brow-val">' + esc(fmtUsd(it.value)) + '</span>' +
      '</div>';
    }).join('');
  }

  function renderStores(res) {
    var host = $('#storeGrid');
    if (!host) return;
    var sc = res.storeComparison;
    host.innerHTML = sc.rows.map(function (row) {
      var isBest = row.key === sc.bestKey && res.orders > 0;
      var badge = row.key === 'none'
        ? 'Pay as you sell'
        : (row.hasStoreRates ? 'Lower FVF' : 'Listing fees only');
      var beText;
      if (row.key === 'none') beText = 'Baseline';
      else if (row.breakEvenOrders === null) beText = row.hasStoreRates ? 'No saving at this order' : 'No FVF saving';
      else beText = row.breakEvenOrders.toLocaleString('en-US') + ' orders/mo to pay off';
      return '<div class="store-card' + (isBest ? ' is-best' : '') + '" data-tier="' + row.key + '" data-best="' + (isBest ? '1' : '0') + '">' +
        '<div class="store-top"><span class="store-name">' + esc(row.label) + '</span>' + (isBest ? '<span class="store-best">Best here</span>' : '<span class="store-badge">' + esc(badge) + '</span>') + '</div>' +
        '<p class="store-sub">' + (row.storeMonthly > 0 ? fmtUsd(row.storeMonthly) + '/mo · ' + esc(row.billing) : '$0/mo') + '</p>' +
        '<dl class="store-lines">' +
          '<div><dt>FVF</dt><dd>' + esc(fmtUsd(row.fvf)) + '</dd></div>' +
          '<div><dt>eBay fees / order</dt><dd>' + esc(fmtUsd(row.feeSubtotal)) + '</dd></div>' +
          '<div><dt>Net / order</dt><dd>' + esc(fmtUsd(row.perOrderNet)) + '</dd></div>' +
          '<div class="is-strong"><dt>Net / month</dt><dd>' + esc(money0(row.monthlyNet)) + '</dd></div>' +
        '</dl>' +
        '<p class="store-be">' + esc(beText) + '</p>' +
      '</div>';
    }).join('');

    var verdict = $('#storeVerdict');
    if (verdict) {
      if (res.orders <= 0) {
        verdict.textContent = 'Enter your monthly order count to compare Store tiers and find when the subscription pays for itself.';
      } else if (sc.bestKey === 'none') {
        var basic = sc.rows[2];
        verdict.textContent = 'At ' + res.orders.toLocaleString('en-US') + ' orders a month, no Store plan beats paying as you sell. A Basic Store starts paying off at about ' +
          (basic.breakEvenOrders ? basic.breakEvenOrders.toLocaleString('en-US') : '—') + ' orders a month in this category.';
      } else {
        var bestRow = sc.rows.filter(function (r) { return r.key === sc.bestKey; })[0];
        verdict.textContent = 'At ' + res.orders.toLocaleString('en-US') + ' orders a month, the ' + bestRow.label + ' Store (' + fmtUsd(bestRow.storeMonthly) + '/mo) nets the most: ' +
          money0(bestRow.monthlyNet) + ' a month, ' + money0(bestRow.monthlyNet - sc.rows[0].monthlyNet) + ' more than no Store.';
      }
    }
  }

  function render() {
    var inp = readInputs();
    var res = calcAll(inp);

    /* sticky bar */
    setText('stickyProfit', fmtUsd(res.net));
    setText('stickyMargin', 'margin ' + fmtPct(res.margin, 1));
    setText('stickyFees', fmtUsd(res.totalEbayFees) + ' fees');
    setText('stickyRate', 'eBay fee ' + fmtPct(res.effectiveRate, 1) + ' (excl. ads)');

    /* receipt */
    setText('netProfit', fmtUsd(res.net));
    setText('netProfitSub', 'Net margin ' + fmtPct(res.margin, 1) + ' · ROI on costs ' + fmtPct(res.roi, 1));
    setText('receiptPrice', fmtUsd(res.price));
    setText('receiptShip', fmtUsd(res.ship));
    setText('receiptTax', fmtUsd(res.tax) + (res.taxRate > 0 ? ' (' + fmtPct(res.taxRate, 2) + ')' : ''));
    setText('receiptBase', fmtUsd(res.feeBase));
    setText('feeFvf', fmtUsd(res.fvf));
    setText('feeFvfLabel', res.fvfRateLabel + (res.trp ? ' · −10% TRP' : ''));
    setText('feePerOrder', fmtUsd(res.perOrder));
    setText('feePerOrderLabel', res.category === 'sneakers' && res.feeBase >= 150 ? 'not charged (athletic shoes ≥ $150)' : (res.feeBase <= 10 ? 'order $10 or less' : 'order over $10'));
    setText('feeIntl', fmtUsd(res.intlFee));
    setText('feeIntlLabel', res.intlMode === 'intl' ? '1.65% of total sale' : (res.intlMode === 'eis' ? 'exempt — eBay International Shipping' : 'US buyer'));
    setText('feeAd', fmtUsd(res.adFee));
    setText('feeAdLabel', res.attributed ? fmtPct(res.adRate, 1) + ' ad rate · attributed sale' : fmtPct(res.adRate, 1) + ' ad rate · not attributed this order');
    setText('feeTotal', fmtUsd(res.totalEbayFees));
    setText('feeTotalLabel', 'incl. ads · ' + fmtPct(res.feeBase > 0 ? res.totalEbayFees / res.feeBase * 100 : 0, 1) + ' of total sale');
    setText('payout', fmtUsd(res.payout));
    setText('costTotal', fmtUsd(res.costs));
    setText('costLabel', 'product ' + fmtUsd(res.productCost) + ' · shipping ' + fmtUsd(res.sellerShipping) + ' · packing ' + fmtUsd(res.packaging) + (res.otherCost > 0 ? ' · other ' + fmtUsd(res.otherCost) : ''));
    setText('storeAlloc', fmtUsd(res.storePerOrder));
    setText('storeAllocLabel', res.storeMonthly > 0 ? (res.planLabel + ' ' + fmtUsd(res.storeMonthly) + '/mo ÷ ' + res.orders.toLocaleString('en-US') + ' orders') : 'no Store subscription');
    setText('netProfitRow', fmtUsd(res.net));

    /* stats */
    setText('beAdRate', res.breakEvenAdRate > 0 ? fmtPct(res.breakEvenAdRate, 1) : '0%');
    setText('beAdNote', 'max ad fee ' + fmtUsd(Math.max(0, res.profitBeforeAds)) + ' / order');
    setText('bePrice', res.breakEvenPrice !== null ? fmtUsd(res.breakEvenPrice) : '—');
    setText('bePriceNote', 'item price where net profit = $0');
    setText('effectiveRate', fmtPct(res.effectiveRate, 1));
    setText('effectiveRateNote', 'FVF + per-order + intl ÷ ' + fmtUsd(res.feeBase));
    setText('monthlyProfit', money0(res.monthlyProfit));
    setText('monthlyProfitNote', res.orders.toLocaleString('en-US') + ' orders × ' + fmtUsd(res.net) + ' · ' + money0(res.monthlyFees) + ' fees/mo');

    var warn = $('#calcWarning');
    if (warn) {
      warn.hidden = res.warnings.length === 0;
      warn.textContent = res.warnings.join(' ');
    }

    var verdict = $('#verdictText');
    if (verdict) {
      var loss = res.net <= 0;
      verdict.classList.toggle('is-loss', loss);
      if (res.price <= 0) {
        verdict.textContent = 'Enter an item price to see what this order keeps.';
      } else if (loss) {
        verdict.textContent = 'At ' + fmtUsd(res.price) + ' this order loses ' + fmtUsd(Math.abs(res.net)) +
          ' after eBay fees, ads and costs. Raise the price, lower landed cost, or cut the ad rate below ' +
          (res.breakEvenAdRate > 0 ? fmtPct(res.breakEvenAdRate, 1) : '0%') + '.';
      } else {
        verdict.textContent = 'At ' + fmtUsd(res.price) + ' this order keeps ' + fmtUsd(res.net) + ' (' + fmtPct(res.margin, 1) + ' margin). ' +
          'Promoted Listings can take up to ' + fmtPct(res.breakEvenAdRate, 1) + ' of the total sale before the order breaks even.';
      }
    }

    renderBreakdown(res);
    renderStores(res);
    syncQuery();
  }

  /* ---------- query sync ---------- */
  var QUERY_MAP = [
    ['price', 'itemPrice'], ['ship', 'buyerShipping'], ['tax', 'taxRate'], ['cat', 'category'],
    ['store', 'storePlan'], ['bill', 'storeBilling'], ['trp', 'topRatedPlus'], ['intl', 'intlMode'],
    ['ad', 'adRate'], ['attr', 'adAttributed'], ['cogs', 'productCost'], ['sship', 'sellerShipping'],
    ['pack', 'packaging'], ['other', 'otherCost'], ['orders', 'ordersMonth']
  ];

  function syncQuery() {
    if (!window.history || !window.history.replaceState) return;
    try {
      var p = new URLSearchParams();
      QUERY_MAP.forEach(function (pair) {
        var el = $('#' + pair[1]);
        if (!el) return;
        if (el.type === 'checkbox') p.set(pair[0], el.checked ? '1' : '0');
        else p.set(pair[0], el.value);
      });
      window.history.replaceState(null, '', window.location.pathname + '?' + p.toString());
    } catch (e) { /* ignore */ }
  }

  function readQuery() {
    try {
      var q = new URLSearchParams(window.location.search || '');
      QUERY_MAP.forEach(function (pair) {
        var v = q.get(pair[0]);
        var el = $('#' + pair[1]);
        if (v === null || !el) return;
        if (el.type === 'checkbox') el.checked = (v === '1' || v === 'true');
        else el.value = v;
      });
    } catch (e) { /* ignore */ }
  }

  /* ---------- copy summary ---------- */
  function summary() {
    var res = calcAll(readInputs());
    return [
      '[BidMargin] eBay fee & profit estimate (US rates, checked ' + POLICY.verified + ')',
      'Item ' + fmtUsd(res.price) + ' + shipping ' + fmtUsd(res.ship) + ' + tax ' + fmtUsd(res.tax) + ' = total sale ' + fmtUsd(res.feeBase),
      res.categoryLabel + ' · ' + res.planLabel + ' Store · FVF ' + fmtUsd(res.fvf) + ' (' + res.fvfRateLabel + (res.trp ? ', Top Rated Plus −10%' : '') + ')',
      'Per-order fee ' + fmtUsd(res.perOrder) + ' · international fee ' + fmtUsd(res.intlFee) + ' · Promoted ads ' + fmtUsd(res.adFee) + ' (' + fmtPct(res.adRate, 1) + (res.attributed ? ', attributed' : ', not attributed') + ')',
      'Total eBay fees ' + fmtUsd(res.totalEbayFees) + ' → payout ' + fmtUsd(res.payout),
      'Costs ' + fmtUsd(res.costs) + ' · store allocation ' + fmtUsd(res.storePerOrder),
      'Net profit ' + fmtUsd(res.net) + ' / order · margin ' + fmtPct(res.margin, 1) + ' · ROI ' + fmtPct(res.roi, 1),
      'Break-even ad rate ' + fmtPct(res.breakEvenAdRate, 1) + ' · break-even price ' + (res.breakEvenPrice !== null ? fmtUsd(res.breakEvenPrice) : 'n/a'),
      res.orders.toLocaleString('en-US') + ' orders/month → net ' + money0(res.monthlyProfit) + ' / month',
      'Estimate only — confirm final fees in eBay Seller Hub.'
    ].join('\n');
  }

  function copyText(text) {
    var fallback = function () {
      return new Promise(function (resolve, reject) {
        try {
          var ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
          document.body.appendChild(ta); ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          ok ? resolve() : reject(new Error('copy failed'));
        } catch (e) { reject(e); }
      });
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(fallback);
    }
    return fallback();
  }

  /* ---------- promo slot rendering (config-driven) ---------- */
  function renderSlots() {
    var lp = CFG.listingPull || {};
    if (lp.enabled && lp.url) {
      var link = $('#listingPullLink');
      if (link) link.href = lp.url;
      var cws = $('#listingPullCws');
      if (cws && lp.cwsUrl) cws.href = lp.cwsUrl;
    }
    var ev = CFG.everbee || {};
    if (ev.enabled && ev.url) {
      var eLink = $('#everbeeLink');
      if (eLink) { eLink.href = ev.url; eLink.rel = ev.rel || 'sponsored noopener'; }
      var disc = $('#affiliateDisclosure');
      if (disc && ev.disclosure) disc.textContent = ev.disclosure;
    }
  }

  function init() {
    var form = $('#calcForm');
    if (!form) return;
    readQuery();
    renderSlots();

    form.addEventListener('input', render);
    form.addEventListener('change', render);

    var ad = $('#adRate'), range = $('#adRateRange');
    if (ad && range) {
      range.addEventListener('input', function () { ad.value = range.value; render(); });
      ad.addEventListener('input', function () { range.value = ad.value; });
    }

    var billing = $('#storeBilling');
    if (billing) {
      var syncBilling = function () { billing.disabled = (($('#storePlan') || {}).value === 'none'); };
      var planEl = $('#storePlan');
      if (planEl) planEl.addEventListener('change', syncBilling);
      syncBilling();
    }

    var copyBtn = $('#copyBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var st = $('#copyStatus');
        copyText(summary()).then(function () { if (st) st.textContent = 'Copied'; })
          .catch(function () { if (st) st.textContent = 'Select and copy manually'; });
        window.setTimeout(function () { if (st && (st.textContent === 'Copied' || st.textContent === 'Select and copy manually')) st.textContent = ''; }, 2400);
      });
    }

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* public API for tests / debugging (no network) */
  window.BidMargin = {
    POLICY: POLICY,
    STORE_PLANS: STORE_PLANS,
    tierFee: tierFee,
    rateLabel: rateLabel,
    calcCore: calcCore,
    calcAll: calcAll,
    compareStores: compareStores,
    solveBreakEvenPrice: solveBreakEvenPrice
  };
})();
