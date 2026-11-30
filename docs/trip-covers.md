# Changing a trip's cover photo

Every trip page opens with a large cover photo, with the white card (trip name, price, "Book now") sitting across its bottom edge. The same photo appears as a thin strip in the booking summary. You can change it yourself. No code is needed.

## Change a cover in three steps

1. **Pick a photo.** Use a landscape photo at least **2400 px wide**, as a .jpg, .jpeg, .png or .webp file. Keep the main subject in the middle and upper part of the picture: the page crops it to a wide strip, and the white card covers the bottom of the strip.
2. **Name it after the trip.** Rename the photo to the trip's file name from the table below, for example `phuket-krabi-escape.jpg`. The name must match exactly. Upper or lower case doesn't matter.
3. **Put it in the covers folder.** Copy it into `apps/web/public/trip covers/`.

That photo is now the trip's cover, on the trip page and in the booking summary.

- **To change it again**, replace the file with a new photo of the same name.
- **To go back**, delete the file. The trip returns to its previous cover.

## When you will see it

- **On your own computer** (the site running locally): a new file shows the next time you refresh the trip page. If you replace a photo with another of the same name, allow about a minute and refresh twice. The site keeps a resized copy of each photo for 60 seconds.
- **On the live site**: after the next build and deploy. The pages are prepared in advance, so the live site picks up the folder only when it is rebuilt.

## Good to know

- A photo in the covers folder always wins. The order is: (1) your photo in `public/trip covers/`, (2) the cover set for the trip in the site's data, (3) the trip's first photo.
- Your photo is shown centred. Its description for screen readers is the trip's name.
- Don't move or rename `public/thailand phiphi.jpg`. It is the current cover of Phuket & Krabi Island Escape.
- Each cover is a photo of that trip's own places. Photos showing a Buddha statue or a deity figure are not used as covers.

## Every trip

| Country | Trip | File name to use | Current cover |
|---|---|---|---|
| Thailand | Bangkok & Pattaya Classic | `bangkok-pattaya-classic.jpg` | `public/images/thailand/pattaya-aerial.webp` (1600 px wide) |
| Thailand | Phuket & Krabi Island Escape | `phuket-krabi-escape.jpg` | `public/thailand phiphi.jpg` (5760 px wide) |
| Thailand | Phuket & Phi Phi Honeymoon | `phuket-phi-phi-honeymoon.jpg` | `public/images/thailand/maya-bay-beach.webp` (1600 px wide) |
| Thailand | Bangkok & Chiang Mai Culture Trail | `bangkok-chiang-mai-culture.jpg` | `public/images/thailand/elephants-chiang-mai.webp` (1600 px wide) |
| Thailand | Thailand Family Fun | `thailand-family-fun.jpg` | `public/images/thailand/pattaya-beach.webp` (1600 px wide) |
| Thailand | Thailand Grand Group Tour | `thailand-grand-group-tour.jpg` | `public/images/thailand/grand-palace-hall.webp` (1600 px wide) |
| Thailand | Koh Samui Luxury Retreat | `koh-samui-luxury-retreat.jpg` | `public/images/thailand/koh-samui-beach.webp` (1600 px wide) |
| Thailand | Bangkok & Pattaya Budget Break | `bangkok-pattaya-budget-4n.jpg` | `public/images/thailand/pattaya-viewpoint.webp` (1600 px wide) |
| Thailand | Songkran Festival: Bangkok & Chiang Mai | `songkran-bangkok-chiang-mai.jpg` | `public/images/thailand/songkran.webp` (1600 px wide) |
| Thailand | Andaman Island Hopper | `andaman-island-hopper.jpg` | `public/images/thailand/phi-phi-ley-cliffs.webp` (1600 px wide) |
| Vietnam | Vietnam: Hanoi, Ha Long Bay & Hoi An | `vietnam-hanoi-halong-hoian.jpg` | `public/images/destinations/vietnam/mosaic-2.webp` (2000 px wide) |
| Dubai | Dubai City & Desert Getaway | `dubai-city-desert-getaway.jpg` | `public/images/destinations/dubai/mosaic-2.webp` (2000 px wide) |
| Bali | Bali: Ubud & Seminyak Escape | `bali-ubud-seminyak-escape.jpg` | `public/images/destinations/bali/mosaic-1.webp` (2000 px wide) |
| Maldives | Maldives Water Villa Retreat | `maldives-water-villa-retreat.jpg` | `public/images/destinations/maldives/mosaic-1.webp` (2000 px wide) |
| Uzbekistan | Silk Road: Tashkent, Samarkand & Bukhara | `silk-road-samarkand-bukhara.jpg` | `public/images/destinations/uzbekistan/mosaic-1.webp` (2000 px wide) |
| Sri Lanka | Sri Lanka: Hill Country & South Coast | `sri-lanka-hill-country-coast.jpg` | `public/images/destinations/sri-lanka/mosaic-1.webp` (2000 px wide) |
| Japan | Japan Cherry Blossom Trail | `japan-cherry-blossom-trail.jpg` | `public/images/destinations/japan/mosaic-2.webp` (2000 px wide) |
| Nepal | Nepal: Kathmandu & Pokhara | `nepal-kathmandu-pokhara.jpg` | `public/images/destinations/nepal/mosaic-2.webp` (2000 px wide) |
| Bhutan | Bhutan: Thimphu, Punakha & Tiger's Nest | `bhutan-happiness-trail.jpg` | `public/images/destinations/bhutan/mosaic-1.webp` (2000 px wide) |
| Kashmir | Kashmir: Srinagar, Gulmarg & Pahalgam | `kashmir-paradise-on-earth.jpg` | `public/images/destinations/kashmir/mosaic-1.webp` (2000 px wide) |
| Kerala | Kerala: Munnar, Thekkady & Backwaters | `kerala-backwaters-hills.jpg` | `public/images/destinations/kerala/mosaic-1.webp` (2000 px wide) |
