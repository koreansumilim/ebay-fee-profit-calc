# BidMargin — eBay Seller Fee, Promoted Listings & Profit Calculator (US)

Free static eBay fee & profit calculator for US sellers (2026–2027 rate card).
Live: https://koreansumilim.github.io/ebay-fee-profit-calc/

## What it does

- **Total amount of the sale** = item price + buyer-paid shipping + sales tax (eBay's final value fee base)
- **Final value fee** by category with eBay's tier thresholds — e.g. most categories 13.6% up to $7,500 per item then 2.35%; Basic+ Store 12.7% up to $2,500 then 2.35%; whole-sale bands for jewelry, handbags, bullion, watches; sneakers 8% (7% Store) at $150+
- **Per-order fee** $0.30 (order $10 or less) / $0.40 (over $10); athletic shoes $150+ pay none
- **International fee** 1.65% (US-registered seller, buyer outside US, not using eBay International Shipping); EIS exempt
- **Store plans** — No Store / Starter / Basic / Premium / Anchor, monthly or yearly billing; monthly tier comparison with pay-off order count
- **Promoted Listings** ad rate 2%–100% of the total sale (general strategy, formerly Standard); attributed-sale toggle
- **Top Rated Plus** −10% on the final value fee percentage portion (not the per-order fee)
- Net profit, margin, ROI, effective eBay fee rate, breakdown bars
- **Break-even ad rate** and **break-even item price** (bisection)
- Monthly profit at your order volume
- Copy results, URL query sync (restore on refresh)

## Rate sources (checked 2026-12-30)

- eBay — Selling fees: https://www.ebay.com/help/selling/fees-credits-invoices/fee-tables?id=4822
- eBay — Store selling fees: https://www.ebay.com/help/selling/selling-fees/store-fees?id=4809
- eBay — Promoted listings: https://www.ebay.com/help/selling/listings/listing-tips/promoted-listings?id=4164
- eBay — Suggested ad rate: https://www.ebay.com/help/selling/ebay-advertising/promoted-listings/suggested-ad-rates?id=5839
- eBay — Top Rated Seller & Top Rated Plus: https://export.ebay.com/en/growth/seller-performance/top-rated-seller/
- eBay — eBay International Shipping: https://www.ebay.com/sellercenter/shipping/ebay-international-shipping/details

No US fee change for 2027 had been announced as of 2026-12-30. Not modelled: below-standard surcharges,
optional listing upgrades, insertion fees, refunds/returns, taxes on seller fees, eBay Live and Motors vehicle fees.

## Files

- `index.html` — page, SEO meta, JSON-LD (WebApplication + FAQPage), promo cards
- `config.js` — deploy URL, ListingPull Pro card, EverBee affiliate inset
- `app.js` — `POLICY` fee tables, `calcCore` / `calcAll` (public API `window.BidMargin`)
- `styles.css` — soft teal · butter cream · lavender gray · worksheet + receipt + store cards
- `a2hs.js` — shared "Add to Home Screen" module (byte-identical to `projects/shared/a2hs.js`)
- `previews/og.png` — 1200×630 social image; other screenshots regenerate on verify
- `tests/verify.py` — Playwright verification + independent Python reference model

## Verify

```bash
cd projects/ebay-fee-profit-calc && python3 tests/verify.py
# writes tests/report.json and screenshots under previews/ and downloads/
```

## Monetization slots

- Our own product card: ListingPull Pro ($9.99, Gumroad, `utm_source=ebay-fee-profit-calc`) + free Chrome Web Store link
- Affiliate editor's-tip inset: EverBee (`rel="sponsored noopener"`, 11px disclosure)
- No shopping-network banners on English tools
- GoatCounter `koreansumilim` static tag (one per page)
