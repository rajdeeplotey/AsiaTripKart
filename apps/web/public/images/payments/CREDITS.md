# Payment acceptance marks

Unmodified files (no recolouring, cropping, stretching or redrawing). Used directly on the background in the homepage
payment slider (`components/home/PaymentSlider.tsx`) and, for the brand-owner files only, on white tiles in the
footer's "We accept" row (`components/Footer.tsx`).

Footer: only marks downloaded from the brand owner are shown as logos there: `visa.svg` and `amex.png`. UPI, RuPay
and Mastercard show their names as text until their official files are added (see the end of this file).

Official files from the brand owners:

| File | Mark | Source (official) | Terms / guidance |
| --- | --- | --- | --- |
| `visa.svg` | Visa Brand Mark, Visa Blue #1434CB (includes clear space) | Visa Brand Center, "Download main logo pack": https://brand.visa.com/d/jRrXyxW9FN93/logos (file `Visa Brand Mark Blue.svg`) | Visa ecommerce brand standards: merchants display the Visa Brand Mark in solid Visa Blue, at a legible size, with equal prominence to other schemes' marks. |
| `amex.png` | American Express Blue Box logo, 700×700 RGB (includes clear space) | American Express merchant digital supplies, "American Express Digital Logo" (WEBLOGO1): https://www.americanexpress.com/en-gb/business/merchant/supplies/details/?pid=WEBLOGO1 → https://www.americanexpress.com/content/dam/amex/us/merchant/supplies-uplift/product/digital/WEBLOGO1.zip (file `AXP_BlueBoxLogo_Alternate_REGULARscale_RGB_DIGITAL_700x700.png`) | For merchants to show on their website/checkout that they accept American Express. Scale proportionally; never above 280px high. Amex supplies this logo as PNG only. |

From Wikimedia Commons, because the brands' own pages (npci.org.in, rupay.co.in, brand.mastercard.com) return
403 / no downloadable files to automated requests. Each is the brand's artwork as published there, saved byte-for-byte:

| File | Mark | Source | Notes |
| --- | --- | --- | --- |
| `amex.svg` | American Express "Blue Box" logo (2018), vector, white "AMERICAN EXPRESS" on Amex blue | https://commons.wikimedia.org/wiki/File:American_Express_logo_(2018).svg (original: https://upload.wikimedia.org/wikipedia/commons/f/fa/American_Express_logo_%282018%29.svg) | Added a `viewBox` matching its own width and height (1000 × 997.51703) so it scales; shapes and colours untouched. Used in the payment slider (the footer keeps the official `amex.png`). |
| `upi.svg` | UPI logo: orange and green arrow, dark grey "UPI" wordmark, "Unified Payments Interface" | https://commons.wikimedia.org/wiki/File:UPI-Logo-vector.svg (original: https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg) | Unmodified. |
| `rupay.svg` | RuPay logo: blue wordmark with orange and green arrow | https://commons.wikimedia.org/wiki/File:RuPay.svg (original: https://upload.wikimedia.org/wikipedia/commons/d/d1/RuPay.svg) | Unmodified. Used in the payment slider. |
| `mastercard.svg` | Mastercard logo: red and yellow circles with the "mastercard" wordmark | https://commons.wikimedia.org/wiki/File:Mastercard-logo.svg (original: https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg) | Unmodified. Used in the payment slider. |

To swap in the brands' own files (recommended before launch; the footer then shows them as logos instead of names),
download them in a normal browser, add them here and set their `file`, size and `fill` in PAYMENT_MARKS in
`components/Footer.tsx`:

- **Mastercard**: https://www.mastercard.com/brandcenter/us/en/download-artwork.html.
- **UPI** and **RuPay**: NPCI digital media kit, https://www.npci.org.in/digital-media-kit (UPI tab → "UPI all logo formats", RuPay tab → "RuPay all logo formats").
