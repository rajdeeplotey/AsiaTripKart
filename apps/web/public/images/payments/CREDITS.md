# Payment acceptance marks

Unmodified files (no recolouring, cropping, stretching or redrawing). Used directly on the background in the homepage
payment slider (`components/home/PaymentSlider.tsx`) and on white tiles in the footer's "We accept" row
(`components/Footer.tsx`).

Footer uses: `upi.svg`, `visa.svg`, `mastercard-symbol.svg`, `rupay.svg`, `amex.svg` (the full "AMERICAN EXPRESS" Blue Box;
Amex's own pack only has the "Alternate" design, `amex.png`, which crops the letters to "AM EX" on purpose).
Slider uses: `upi.svg`, `visa.svg`, `mastercard.svg`, `rupay.svg`, `amex.svg`.

Official files from the brand owners:

| File | Mark | Source (official) | Terms / guidance |
| --- | --- | --- | --- |
| `visa.svg` | Visa Brand Mark, Visa Blue #1434CB (includes clear space) | Visa Brand Center, "Download main logo pack": https://brand.visa.com/d/jRrXyxW9FN93/logos (file `Visa Brand Mark Blue.svg`) | Visa ecommerce brand standards: merchants display the Visa Brand Mark in solid Visa Blue, at a legible size, with equal prominence to other schemes' marks. |
| `amex.png` | American Express Blue Box logo, 700×700 RGB (includes clear space) | American Express merchant digital supplies, "American Express Digital Logo" (WEBLOGO1): https://www.americanexpress.com/en-gb/business/merchant/supplies/details/?pid=WEBLOGO1 → https://www.americanexpress.com/content/dam/amex/us/merchant/supplies-uplift/product/digital/WEBLOGO1.zip (file `AXP_BlueBoxLogo_Alternate_REGULARscale_RGB_DIGITAL_700x700.png`) | For merchants to show on their website/checkout that they accept American Express. Scale proportionally; never above 280px high. Amex supplies this logo as PNG only. |

From Wikimedia Commons, because the brands' own pages (npci.org.in, rupay.co.in, brand.mastercard.com) return
403 / no downloadable files to automated requests. Each is the brand's artwork as published there, saved byte-for-byte:

| File | Mark | Source | Notes |
| --- | --- | --- | --- |
| `amex.svg` | American Express "Blue Box" logo (2018), vector, white "AMERICAN EXPRESS" on Amex blue | https://commons.wikimedia.org/wiki/File:American_Express_logo_(2018).svg (original: https://upload.wikimedia.org/wikipedia/commons/f/fa/American_Express_logo_%282018%29.svg) | Added a `viewBox` matching its own width and height (1000 × 997.51703) so it scales; shapes and colours untouched. Used in the payment slider and the footer. |
| `upi.svg` | UPI logo: orange and green arrow, dark grey "UPI" wordmark, "Unified Payments Interface" | https://commons.wikimedia.org/wiki/File:UPI-Logo-vector.svg (original: https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg) | Unmodified. |
| `rupay.svg` | RuPay logo: blue wordmark with orange and green arrow | https://commons.wikimedia.org/wiki/File:RuPay.svg (original: https://upload.wikimedia.org/wikipedia/commons/d/d1/RuPay.svg) | Unmodified. Used in the payment slider and the footer (shown at least 10.5px tall, NPCI's minimum). |
| `mastercard-symbol.svg` | Mastercard Symbol (2019, circles only), red #EB001B / yellow #F79E1B / orange #FF5F00 | https://commons.wikimedia.org/wiki/File:Mastercard_2019_logo.svg | Added a `viewBox` matching its own width and height so it scales; shapes and colours untouched. Used in the footer. |
| `mastercard.svg` | Mastercard logo: red and yellow circles with the "mastercard" wordmark | https://commons.wikimedia.org/wiki/File:Mastercard-logo.svg (original: https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg) | Unmodified. Used in the payment slider. |

To swap in the brands' own files (recommended before launch), download them in a normal browser, replace the files
here and update their size and `fillW`/`fillH`/`ratio` in PAYMENT_MARKS in `components/Footer.tsx`:

- **Mastercard**: https://www.mastercard.com/brandcenter/us/en/download-artwork.html.
- **UPI** and **RuPay**: NPCI digital media kit, https://www.npci.org.in/digital-media-kit (UPI tab → "UPI all logo formats", RuPay tab → "RuPay all logo formats").
