# Desktop screen fit, part 1: after

Measured in Edge (headless) on the dev server, the same way as [before.md](before.md). "Room" is the window height under the 68px site header (for the first screen it is the whole window).

## 1536 x 730 (the HP laptop window), before vs after with B

Root font: before 17.6px (the 110% rule fired on every window 1440 or wider), after 16px (110% now only on windows 1440+ wide and 880+ high). --fit at 730 high: B = 0.84.

### Home page

| Section | Height ÷ window, before | after (B) | Heading, before | after (B) |
|---|---|---|---|---|
| Discover Asia, Crafted Around You (hero) | 1 | 1 | 46.8px | 39.3px |
| Where travellers are heading | 0.94 | 0.80 | 47px | 39.5px |
| Offers For You | 1.21 | 1.14 | 42px | 35.3px |
| Handpicked Asia Deals | 1.05 | 0.89 | 46px | 38.6px |
| Holiday packages travellers love | 1.95 | 1.64 | 40px | 33.6px |
| Travel by theme (Trips for festival lovers) | 0.91 | 0.91 | 16.5px | 16.5px |
| Tours, tickets & experiences | 0.96 | 0.84 | 35.2px | 26.9px |
| Travel with people who know Asia | 0.62 | 0.57 | 46.2px | 35.3px |
| Free itinerary from a local expert | 0.68 | 0.66 | 17.6px | 16px |
| Guides from our destination experts | 0.90 | 0.73 | 35.2px | 32px |
| Download the app | 0.83 | 0.82 | 38px | 31.9px |

| One-screen check | Before | After (B) |
|---|---|---|
| Hero | fits (348px of 730) | fits (326px of 730) |
| Where travellers are heading | fits, 10px spare (584 of 662) | fits, 96px spare (497 of 662) |
| Travel by theme | fits exactly (662 of 662) | fits exactly (662 of 662) |
| Holiday packages travellers love | fits (555 of 662) | fits (457 of 662) |

### /destinations/dubai

| Section | Height ÷ window, before | after (B) | Heading, before | after (B) |
|---|---|---|---|---|
| Cover: Dubai tours & trips 2026–27 | 0.85 | 0.82 | 17.6px | 16px |
| Choose your journey | 1.32 | 1.29 | 44px | 33.6px |
| One city, three worlds | 0.45 | 0.43 | 44px | 33.6px |
| Dubai's best-loved places | 0.67 | 0.63 | 44px | 33.6px |
| Best time to visit Dubai | 0.83 | 0.81 | 44px | 33.6px |
| Frequently asked questions | 0.92 | 0.90 | 44px | 33.6px |

| One-screen check | Before | After (B) |
|---|---|---|
| Country cover + facts strip | **cut by 18px** (bottom at 748 in a 730 window) | fits, 10px spare (bottom at 720) |
| Get your free quote card | **too tall**: 800px card, 590px room | fits: 570px card in 590px room; the form scrolls inside the card and the Continue button stays visible |

Screenshots: [home-1536x730-off-A-B-C.jpg](home-1536x730-off-A-B-C.jpg), [dubai-1536x730-off-A-B-C.jpg](dubai-1536x730-off-A-B-C.jpg).

## After, strength A

### Home page at 1536x730 (root font 16px, --fit 0.90)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 42.0888px |
| Where travellers are heading | 0.82 | 42.3px |
| Offers For You | 1.16 | 37.8px |
| Handpicked Asia Deals | 0.95 | 41.4px |
| Holiday packages travellers love | 1.71 | 36px |
| Trips for festival lovers | 0.91 | 16.5px |
| Tours, tickets & experiences | 0.85 | 28.8px |
| Travel with people who know Asia | 0.58 | 37.8px |
| Free itinerary from a local expert | 0.67 | 16px |
| Guides from our destination experts | 0.76 | 32px |
| payment-slider_section__ZCRS8 | 0.17 | – |
| DownloadAsiaTripKart App | 0.82 | 34.2px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 42.0888px | fits (needs 333px, room 730px) |
| Where travellers are heading | 42.3px | fits (needs 506px, room 662px) |
| Travel by theme | 16.5px | fits (needs 662px, room 662px) |
| Holiday packages travellers love | 36px | fits (needs 480px, room 662px) |

### /destinations/dubai at 1536x730 (root font 16px, --fit 0.90)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.82 | 16px |
| container-av | 0.12 | – |
| section-nav_bar__NU4K2 | 0.07 | – |
| Choose your journey | 1.29 | 36px |
| One city, three worlds | 0.44 | 36px |
| Dubai’s best-loved places | 0.65 | 36px |
| Best time to visit Dubai | 0.82 | 36px |
| container-av listing_helpWrap__VE2Ml | 0.68 | – |
| Frequently asked questions | 0.9 | 36px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 240px, room 730px) |
| Get your free quote card | 24px | fits: card 570px, room 590px |

### Home page at 1440x790 (root font 16px, --fit 0.94)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 41.212px |
| Where travellers are heading | 0.79 | 44.18px |
| Offers For You | 1.08 | 39.48px |
| Handpicked Asia Deals | 0.87 | 43.24px |
| Holiday packages travellers love | 1.63 | 37.6px |
| Trips for festival lovers | 0.91 | 16.5px |
| Tours, tickets & experiences | 0.8 | 30.08px |
| Travel with people who know Asia | 0.55 | 39.48px |
| Free itinerary from a local expert | 0.62 | 16px |
| Guides from our destination experts | 0.73 | 32px |
| payment-slider_section__ZCRS8 | 0.15 | – |
| DownloadAsiaTripKart App | 0.76 | 35.72px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 41.212px | fits (needs 331px, room 790px) |
| Where travellers are heading | 44.18px | fits (needs 523px, room 722px) |
| Travel by theme | 16.5px | fits (needs 722px, room 722px) |
| Holiday packages travellers love | 37.6px | fits (needs 496px, room 722px) |

### /destinations/dubai at 1440x790 (root font 16px, --fit 0.94)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.83 | 16px |
| container-av | 0.11 | – |
| section-nav_bar__NU4K2 | 0.07 | – |
| Choose your journey | 1.2 | 37.6px |
| One city, three worlds | 0.41 | 37.6px |
| Dubai’s best-loved places | 0.6 | 37.6px |
| Best time to visit Dubai | 0.77 | 37.6px |
| container-av listing_helpWrap__VE2Ml | 0.63 | – |
| Frequently asked questions | 0.83 | 37.6px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 244px, room 790px) |
| Get your free quote card | 24px | fits: card 630px, room 650px |

### Home page at 1366x650 (root font 16px, --fit 0.87)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 36.1829px |
| Where travellers are heading | 0.91 | 39.2179px |
| Offers For You | 1.29 | 36.54px |
| Handpicked Asia Deals | 0.97 | 40.02px |
| Holiday packages travellers love | 1.88 | 34.8px |
| Trips for festival lovers | 0.9 | 16.5px |
| Tours, tickets & experiences | 0.95 | 27.84px |
| Travel with people who know Asia | 0.65 | 36.54px |
| Free itinerary from a local expert | 0.74 | 16px |
| Guides from our destination experts | 0.84 | 32px |
| payment-slider_section__ZCRS8 | 0.19 | – |
| DownloadAsiaTripKart App | 0.92 | 33.06px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 36.1829px | fits (needs 319px, room 650px) |
| Where travellers are heading | 39.2179px | fits (needs 498px, room 582px) |
| Travel by theme | 16.5px | fits (needs 582px, room 582px) |
| Holiday packages travellers love | 34.8px | fits (needs 469px, room 582px) |

### /destinations/dubai at 1366x650 (root font 16px, --fit 0.87)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.8 | 16px |
| container-av | 0.13 | – |
| section-nav_bar__NU4K2 | 0.08 | – |
| Choose your journey | 1.45 | 34.8px |
| One city, three worlds | 0.48 | 34.8px |
| Dubai’s best-loved places | 0.71 | 34.8px |
| Best time to visit Dubai | 0.91 | 34.8px |
| container-av listing_helpWrap__VE2Ml | 0.75 | – |
| Frequently asked questions | 1.01 | 34.8px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 236px, room 650px) |
| Get your free quote card | 24px | fits: card 490px, room 510px |

### Home page at 1280x600 (root font 16px, --fit 0.86)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 33.5152px |
| Where travellers are heading | 0.97 | 36.3264px |
| Offers For You | 1.39 | 36.12px |
| Handpicked Asia Deals | 1 | 39.56px |
| Holiday packages travellers love | 2.03 | 34.4px |
| Trips for festival lovers | 0.89 | 16.5px |
| Tours, tickets & experiences | 1.03 | 27.52px |
| Travel with people who know Asia | 0.7 | 36.12px |
| Free itinerary from a local expert | 0.8 | 16px |
| Guides from our destination experts | 0.9 | 32px |
| payment-slider_section__ZCRS8 | 0.2 | – |
| DownloadAsiaTripKart App | 0.99 | 32.68px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 33.5152px | fits (needs 313px, room 600px) |
| Where travellers are heading | 36.3264px | fits (needs 495px, room 532px) |
| Travel by theme | 16.5px | fits (needs 532px, room 532px) |
| Holiday packages travellers love | 34.4px | fits (needs 465px, room 532px) |

### /destinations/dubai at 1280x600 (root font 16px, --fit 0.86)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.78 | 16px |
| container-av | 0.14 | – |
| section-nav_bar__NU4K2 | 0.09 | – |
| Choose your journey | 1.56 | 34.4px |
| One city, three worlds | 0.51 | 34.4px |
| Dubai’s best-loved places | 0.76 | 34.4px |
| Best time to visit Dubai | 0.98 | 34.4px |
| container-av listing_helpWrap__VE2Ml | 0.81 | – |
| Frequently asked questions | 1.08 | 34.4px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 234px, room 600px) |
| Get your free quote card | 24px | fits: card 440px, room 460px |

## After, strength B

### Home page at 1536x730 (root font 16px, --fit 0.84)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 39.2829px |
| Where travellers are heading | 0.8 | 39.48px |
| Offers For You | 1.14 | 35.28px |
| Handpicked Asia Deals | 0.89 | 38.64px |
| Holiday packages travellers love | 1.64 | 33.6px |
| Trips for festival lovers | 0.91 | 16.5px |
| Tours, tickets & experiences | 0.84 | 26.88px |
| Travel with people who know Asia | 0.57 | 35.28px |
| Free itinerary from a local expert | 0.66 | 16px |
| Guides from our destination experts | 0.73 | 32px |
| payment-slider_section__ZCRS8 | 0.17 | – |
| DownloadAsiaTripKart App | 0.82 | 31.92px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 39.2829px | fits (needs 326px, room 730px) |
| Where travellers are heading | 39.48px | fits (needs 497px, room 662px) |
| Travel by theme | 16.5px | fits (needs 662px, room 662px) |
| Holiday packages travellers love | 33.6px | fits (needs 457px, room 662px) |

### /destinations/dubai at 1536x730 (root font 16px, --fit 0.84)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.82 | 16px |
| container-av | 0.11 | – |
| section-nav_bar__NU4K2 | 0.07 | – |
| Choose your journey | 1.29 | 33.6px |
| One city, three worlds | 0.43 | 33.6px |
| Dubai’s best-loved places | 0.63 | 33.6px |
| Best time to visit Dubai | 0.81 | 33.6px |
| container-av listing_helpWrap__VE2Ml | 0.68 | – |
| Frequently asked questions | 0.9 | 33.6px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 233px, room 730px) |
| Get your free quote card | 24px | fits: card 570px, room 590px |

### Home page at 1440x790 (root font 16px, --fit 0.88)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 38.5814px |
| Where travellers are heading | 0.75 | 41.36px |
| Offers For You | 1.06 | 36.96px |
| Handpicked Asia Deals | 0.83 | 40.48px |
| Holiday packages travellers love | 1.56 | 35.2px |
| Trips for festival lovers | 0.91 | 16.5px |
| Tours, tickets & experiences | 0.78 | 28.16px |
| Travel with people who know Asia | 0.53 | 36.96px |
| Free itinerary from a local expert | 0.61 | 16px |
| Guides from our destination experts | 0.7 | 32px |
| payment-slider_section__ZCRS8 | 0.15 | – |
| DownloadAsiaTripKart App | 0.76 | 33.44px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 38.5814px | fits (needs 325px, room 790px) |
| Where travellers are heading | 41.36px | fits (needs 501px, room 722px) |
| Travel by theme | 16.5px | fits (needs 722px, room 722px) |
| Holiday packages travellers love | 35.2px | fits (needs 473px, room 722px) |

### /destinations/dubai at 1440x790 (root font 16px, --fit 0.88)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.83 | 16px |
| container-av | 0.11 | – |
| section-nav_bar__NU4K2 | 0.07 | – |
| Choose your journey | 1.19 | 35.2px |
| One city, three worlds | 0.4 | 35.2px |
| Dubai’s best-loved places | 0.59 | 35.2px |
| Best time to visit Dubai | 0.76 | 35.2px |
| container-av listing_helpWrap__VE2Ml | 0.63 | – |
| Frequently asked questions | 0.83 | 35.2px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 237px, room 790px) |
| Get your free quote card | 24px | fits: card 630px, room 650px |

### Home page at 1366x650 (root font 16px, --fit 0.79)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 32.8557px |
| Where travellers are heading | 0.88 | 35.6116px |
| Offers For You | 1.26 | 33.18px |
| Handpicked Asia Deals | 0.89 | 36.34px |
| Holiday packages travellers love | 1.78 | 31.6px |
| Trips for festival lovers | 0.9 | 16.5px |
| Tours, tickets & experiences | 0.93 | 25.28px |
| Travel with people who know Asia | 0.62 | 33.18px |
| Free itinerary from a local expert | 0.73 | 16px |
| Guides from our destination experts | 0.79 | 32px |
| payment-slider_section__ZCRS8 | 0.19 | – |
| DownloadAsiaTripKart App | 0.92 | 30.02px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 32.8557px | fits (needs 311px, room 650px) |
| Where travellers are heading | 35.6116px | fits (needs 490px, room 582px) |
| Travel by theme | 16.5px | fits (needs 582px, room 582px) |
| Holiday packages travellers love | 31.6px | fits (needs 438px, room 582px) |

### /destinations/dubai at 1366x650 (root font 16px, --fit 0.79)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.81 | 16px |
| container-av | 0.12 | – |
| section-nav_bar__NU4K2 | 0.08 | – |
| Choose your journey | 1.44 | 31.6px |
| One city, three worlds | 0.47 | 31.6px |
| Dubai’s best-loved places | 0.7 | 31.6px |
| Best time to visit Dubai | 0.9 | 31.6px |
| container-av listing_helpWrap__VE2Ml | 0.75 | – |
| Frequently asked questions | 1 | 31.6px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 227px, room 650px) |
| Get your free quote card | 24px | fits: card 490px, room 510px |

### Home page at 1280x600 (root font 16px, --fit 0.78)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 30.3975px |
| Where travellers are heading | 0.95 | 32.9472px |
| Offers For You | 1.36 | 32.76px |
| Handpicked Asia Deals | 0.92 | 35.88px |
| Holiday packages travellers love | 1.92 | 31.2px |
| Trips for festival lovers | 0.89 | 16.5px |
| Tours, tickets & experiences | 1 | 24.96px |
| Travel with people who know Asia | 0.67 | 32.76px |
| Free itinerary from a local expert | 0.79 | 16px |
| Guides from our destination experts | 0.85 | 32px |
| payment-slider_section__ZCRS8 | 0.2 | – |
| DownloadAsiaTripKart App | 0.98 | 29.64px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 30.3975px | fits (needs 305px, room 600px) |
| Where travellers are heading | 32.9472px | fits (needs 486px, room 532px) |
| Travel by theme | 16.5px | fits (needs 532px, room 532px) |
| Holiday packages travellers love | 31.2px | fits (needs 434px, room 532px) |

### /destinations/dubai at 1280x600 (root font 16px, --fit 0.78)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.79 | 16px |
| container-av | 0.13 | – |
| section-nav_bar__NU4K2 | 0.09 | – |
| Choose your journey | 1.55 | 31.2px |
| One city, three worlds | 0.5 | 31.2px |
| Dubai’s best-loved places | 0.74 | 31.2px |
| Best time to visit Dubai | 0.96 | 31.2px |
| container-av listing_helpWrap__VE2Ml | 0.81 | – |
| Frequently asked questions | 1.08 | 31.2px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 225px, room 600px) |
| Get your free quote card | 24px | fits: card 440px, room 460px |

## After, strength C

### Home page at 1536x730 (root font 16px, --fit 0.78)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 36.477px |
| Where travellers are heading | 0.78 | 36.66px |
| Offers For You | 1.12 | 32.76px |
| Handpicked Asia Deals | 0.84 | 35.88px |
| Holiday packages travellers love | 1.57 | 31.2px |
| Trips for festival lovers | 0.91 | 16.5px |
| Tours, tickets & experiences | 0.82 | 24.96px |
| Travel with people who know Asia | 0.55 | 32.76px |
| Free itinerary from a local expert | 0.65 | 16px |
| Guides from our destination experts | 0.7 | 32px |
| payment-slider_section__ZCRS8 | 0.17 | – |
| DownloadAsiaTripKart App | 0.81 | 29.64px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 36.477px | fits (needs 320px, room 730px) |
| Where travellers are heading | 36.66px | fits (needs 491px, room 662px) |
| Travel by theme | 16.5px | fits (needs 662px, room 662px) |
| Holiday packages travellers love | 31.2px | fits (needs 434px, room 662px) |

### /destinations/dubai at 1536x730 (root font 16px, --fit 0.78)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.83 | 16px |
| container-av | 0.11 | – |
| section-nav_bar__NU4K2 | 0.07 | – |
| Choose your journey | 1.29 | 31.2px |
| One city, three worlds | 0.42 | 31.2px |
| Dubai’s best-loved places | 0.62 | 31.2px |
| Best time to visit Dubai | 0.8 | 31.2px |
| container-av listing_helpWrap__VE2Ml | 0.68 | – |
| Frequently asked questions | 0.89 | 31.2px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 226px, room 730px) |
| Get your free quote card | 24px | fits: card 570px, room 590px |

### Home page at 1440x790 (root font 16px, --fit 0.85)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 37.2661px |
| Where travellers are heading | 0.74 | 39.95px |
| Offers For You | 1.05 | 35.7px |
| Handpicked Asia Deals | 0.8 | 39.1px |
| Holiday packages travellers love | 1.53 | 34px |
| Trips for festival lovers | 0.91 | 16.5px |
| Tours, tickets & experiences | 0.78 | 27.2px |
| Travel with people who know Asia | 0.53 | 35.7px |
| Free itinerary from a local expert | 0.61 | 16px |
| Guides from our destination experts | 0.68 | 32px |
| payment-slider_section__ZCRS8 | 0.15 | – |
| DownloadAsiaTripKart App | 0.76 | 32.3px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 37.2661px | fits (needs 322px, room 790px) |
| Where travellers are heading | 39.95px | fits (needs 498px, room 722px) |
| Travel by theme | 16.5px | fits (needs 722px, room 722px) |
| Holiday packages travellers love | 34px | fits (needs 461px, room 722px) |

### /destinations/dubai at 1440x790 (root font 16px, --fit 0.85)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.83 | 16px |
| container-av | 0.11 | – |
| section-nav_bar__NU4K2 | 0.07 | – |
| Choose your journey | 1.19 | 34px |
| One city, three worlds | 0.4 | 34px |
| Dubai’s best-loved places | 0.59 | 34px |
| Best time to visit Dubai | 0.75 | 34px |
| container-av listing_helpWrap__VE2Ml | 0.63 | – |
| Frequently asked questions | 0.83 | 34px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 234px, room 790px) |
| Get your free quote card | 24px | fits: card 630px, room 650px |

### Home page at 1366x650 (root font 16px, --fit 0.73)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 30.3603px |
| Where travellers are heading | 0.86 | 32.9069px |
| Offers For You | 1.24 | 30.66px |
| Handpicked Asia Deals | 0.83 | 33.58px |
| Holiday packages travellers love | 1.7 | 29.2px |
| Trips for festival lovers | 0.9 | 16.5px |
| Tours, tickets & experiences | 0.91 | 23.36px |
| Travel with people who know Asia | 0.61 | 30.66px |
| Free itinerary from a local expert | 0.72 | 16px |
| Guides from our destination experts | 0.75 | 32px |
| payment-slider_section__ZCRS8 | 0.19 | – |
| DownloadAsiaTripKart App | 0.91 | 27.74px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 30.3603px | fits (needs 305px, room 650px) |
| Where travellers are heading | 32.9069px | fits (needs 484px, room 582px) |
| Travel by theme | 16.5px | fits (needs 582px, room 582px) |
| Holiday packages travellers love | 29.2px | fits (needs 414px, room 582px) |

### /destinations/dubai at 1366x650 (root font 16px, --fit 0.73)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.81 | 16px |
| container-av | 0.12 | – |
| section-nav_bar__NU4K2 | 0.08 | – |
| Choose your journey | 1.44 | 29.2px |
| One city, three worlds | 0.46 | 29.2px |
| Dubai’s best-loved places | 0.68 | 29.2px |
| Best time to visit Dubai | 0.88 | 29.2px |
| container-av listing_helpWrap__VE2Ml | 0.75 | – |
| Frequently asked questions | 1 | 29.2px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 220px, room 650px) |
| Get your free quote card | 24px | fits: card 490px, room 510px |

### Home page at 1280x600 (root font 16px, --fit 0.72)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Discover Asia, Crafted Around You | 1 | 28.0592px |
| Where travellers are heading | 0.93 | 30.4128px |
| Offers For You | 1.34 | 30.24px |
| Handpicked Asia Deals | 0.86 | 33.12px |
| Holiday packages travellers love | 1.83 | 28.8px |
| Trips for festival lovers | 0.89 | 16.5px |
| Tours, tickets & experiences | 0.98 | 23.04px |
| Travel with people who know Asia | 0.66 | 30.24px |
| Free itinerary from a local expert | 0.78 | 16px |
| Guides from our destination experts | 0.81 | 32px |
| payment-slider_section__ZCRS8 | 0.2 | – |
| DownloadAsiaTripKart App | 0.98 | 27.36px |

| One-screen check | Heading size | Result |
|---|---|---|
| Hero (first screen) | 28.0592px | fits (needs 299px, room 600px) |
| Where travellers are heading | 30.4128px | fits (needs 480px, room 532px) |
| Travel by theme | 16.5px | fits (needs 532px, room 532px) |
| Holiday packages travellers love | 28.8px | fits (needs 410px, room 532px) |

### /destinations/dubai at 1280x600 (root font 16px, --fit 0.72)

| Section | Height ÷ window | Heading size |
|---|---|---|
| Dubai tours & trips 2026–27 | 0.8 | 16px |
| container-av | 0.13 | – |
| section-nav_bar__NU4K2 | 0.09 | – |
| Choose your journey | 1.55 | 28.8px |
| One city, three worlds | 0.49 | 28.8px |
| Dubai’s best-loved places | 0.73 | 28.8px |
| Best time to visit Dubai | 0.95 | 28.8px |
| container-av listing_helpWrap__VE2Ml | 0.81 | – |
| Frequently asked questions | 1.07 | 28.8px |

| One-screen check | Heading size | Result |
|---|---|---|
| Country cover + facts strip | 16px | fits (needs 218px, room 600px) |
| Get your free quote card | 24px | fits: card 440px, room 460px |


## Strength C chosen (9 Dec 2026), and every desktop size

C is now the site's own ladder (`:root` in `app/globals.css`) and the dev chip's default: 0.96 just under 880px high, 0.78 at 730, 0.72 from 639 down.

Checked with C on 28 desktop windows, home page and Dubai page each: 1024x500, 1093x490, 1024x600, 1100x620, 1135x600, 1024x768, 1152x648, 1280x600, 1280x720, 1280x800, 1280x950, 1366x650, 1366x768, 1440x560, 1440x790, 1440x900, 1536x730, 1536x864, 1600x770, 1600x900, 1680x950, 1905x945, 1920x880, 1920x1080, 2048x1000, 2560x1080, 2560x1300, 2560x1440 (plus 1199x700, 1199x779, 1024x800, 1199x850 for the narrow range).

- **Every window 600px high or more passes the one-screen rule** on both pages, with no horizontal scroll and no clipped text.
- **Fixed for this:**
  - **Arches, 1024–1199px wide:** the cards are never taller than the window allows. Under 780px high, four share the row instead of three, so the gaps stay normal (24–55px) instead of 100–170px.
  - **Dubai cover on every desktop height:** the facts strip is always fully on screen. It was cut by 18px at 1905x945, 1920x880, 1920x945, 2048x1000 and 2560x1080, and that was already the case before part 1. Below 1136px wide the strip's labels take two lines, so the cover leaves room for that.
  - **Quote card on every desktop height:** it never runs past the window. It was 40–60px too tall at 1440x900, 1600x900 and 1920x880. Its form scrolls inside, and the button stays visible.
- **Nothing else changes.** The layout dumps of C against Off (today's sizes) are identical on the home page at every tall size and on phones and tablets (390x844, 768x1024). The Dubai page changes only at the sizes listed above, where something was cut or ran off the screen.
- **Under 600px high** (for example 1093x490, a 1366x768 laptop at 125%): everything scales down cleanly, but the home hero (built-in minimum height of 560px) and "Where travellers are heading" (one row of arches at their 200px minimum, which the price line needs) take a little more than one screen. Fitting those would mean dropping parts of the sections, which is a redesign.
