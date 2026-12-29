/* ==========================================================================
   BidMargin — eBay Seller Fee, Promoted Listings & Profit Calculator (US)
   --------------------------------------------------------------------------
   Edit this file to change links; fee rules live in app.js POLICY.

   1) siteUrl    — deploy URL (canonical · og:url)
   2) listingPull — our own product card (ListingPull Pro, $9.99, Gumroad)
   3) everbee    — editor's tip affiliate inset under the fee table
      · rel="sponsored noopener" · 11px affiliate disclosure caption
   4) No shopping-network banners on English tools (affiliate inset + own product only)
   ========================================================================== */

window.BIDMARGIN_CONFIG = {
  siteName: 'BidMargin — eBay Fee & Profit Calculator (US)',
  publisherName: 'BidMargin',
  updated: '2026-12-30',

  /* deploy URL */
  siteUrl: 'https://koreansumilim.github.io/ebay-fee-profit-calc/',

  /* our own product card */
  listingPull: {
    enabled: true,
    name: 'ListingPull Pro',
    url: 'https://standby76.gumroad.com/l/listingpull-pro?utm_source=ebay-fee-profit-calc',
    cwsUrl: 'https://chromewebstore.google.com/detail/jgbldlbfefhgninaphkdkghalpfinbem?utm_source=ebay-fee-profit-calc',
    price: '$9.99'
  },

  /* affiliate editor's tip inset (EverBee — ecommerce/seller topic) */
  everbee: {
    enabled: true,
    url: 'https://www.everbee.io/?via=sumi',
    rel: 'sponsored noopener',
    disclosure: 'Affiliate link — we may earn a commission at no extra cost to you.'
  }
};
