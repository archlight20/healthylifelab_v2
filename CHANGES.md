# studio-ostra-v3: numbered changes

v3 is a copy of v2 with the client's second round of feedback applied as changes #15–#20. v2 and studio-ostra are untouched, so the two versions can be compared.
To see each number on the page, open the site with `?changes` at the end of the address
(for example `http://localhost:5177/?changes`). A yellow `#n` badge then marks each change.

To keep or drop a change, give its number. "Where" names the part of `src/App.tsx` (or other file) to remove or revert.

| # | Change | Client point | Where |
|---|---|---|---|
| 1 | **Lab film at the top.** A looping film of a sample being collected, tubes on the bench and the report replaces the "Healthy tests at home" hero. Phones get a portrait cut and desktops a wide one (334 KB and 387 KB). It has a pause button and doesn't autoplay when the phone asks for reduced motion. The hero has a test search box and quick chips (Thyroid, Sugar, Lipid, HbA1c, Vitamin D, CBC, Dengue). | "Inside our lab" video on top | `Hero`, `public/media/v2/hero-*` |
| 2 | **Offers on top.** A red strip above the menu shows "Free home collection on bills above ₹500". Straight after the hero comes a "Health packages and offers" row: free collection plus the 10 packages from the rate list, each with Add and a "What's included?" WhatsApp link. | Offers on top | `Header` (red strip), `Offers` |
| 3 | **Main tests first.** "Most booked tests" lists Lipid, Fasting sugar, PP sugar, HbA1c, Thyroid, CBC, LFT, KFT and 8 more. Each card has the rate-list price, what the test checks, a fasting note and Add. | Lipid, sugar, thyroid, HbA1c on top | `Popular`, `src/featured.ts` |
| 4 | **Scroll story of the sample.** As you scroll, this section stays put: 1 collected at home, 2 travels chilled, 3 the lab runs it, 4 report on WhatsApp. A blood tube fills as you go, and it ends with "See the tests we run". With reduced motion it is a plain list. | Storytelling: blood drawn, travels, lab, report, then which tests | `Journey` |
| 5 | **Services carousel.** A swipe carousel with arrows and dots: home collection, pathology lab, ECG, reports on WhatsApp, visit the centre. | "Four services, one centre" as a carousel | `Services` |
| 6 | **Better test search.** "Search all 3,028 tests" has concern chips (Diabetes, Thyroid, Heart, Liver, Kidney, and others). Results list the common tests first, and a running total sits beside the list on desktop. The 3,028-test list loads only when you come near it, so the page opens faster. | "3028 tests, one price each" needs a better UI | `Finder`, `Summary`, `src/tests.ts` |
| 7 | **Rewritten text.** The copy is plain and price-led, with no "Four X, one Y"-style headings. It adds a "Before your test" block (fasting, medicines, PP sugar, prescription). | Text felt AI-generated | all copy, `Prepare` |
| 8 | **Lab look.** Deep hospital green, mint and white, on a faint graph-paper ground, with blood-red used only for the offers. | Hospital / path lab background theme | `src/index.css` (theme, `bg-grid`) |
| 9 | **Logo refresh.** The cross-and-leaf mark draws itself on load and the leaf sways on hover. The new wordmark reads "healthylife" in bold with "lab" in a lighter weight. | Logo more creative | `src/Brand.tsx` |
| 10 | **Speed.** WebP photos in two sizes, short compressed films, the test list loaded on demand, and the old footer video removed. Total media is 1.5 MB, down from about 3 MB. | Make the site fast | `public/media/v2`, `src/tests.ts` |
| 11 | **Mobile first.** A fixed bar on phones has Call, WhatsApp, and your tests with the running total. Fields are large, text is 16px (phones don't zoom in), and every button is at least 44px. Checked at 320, 390 and 1440 with no sideways scroll. | Mobile friendly, mobile focus | `PhoneBar`, `Book` |
| 12 | **Type.** Outfit for headings and Inter for text. | Options more attractive | `index.html` fonts, `font-display` |
| 13 | **Menu.** The menu is transparent over the film, turns solid when you scroll, and shows a test-tube icon with your test count. On phones it opens a full-screen menu. | Options more attractive | `Header` |
| 14 | **30% off on every price.** Each price now shows a struck-through MRP and a "30% off" label (₹399 ~~₹570~~ 30% off). The MRP is the list rate ÷ 0.7, so 30% off it gives back the exact rate-list price and the patient still pays the list rate. The cart and the WhatsApp message show "You save ₹…", and the red strip and first offer card say "30% off every test". The same pricing is also in `studio-ostra`. | "Show it like ₹5499 ~~₹18330~~", 30% off all tests | `Price`, `mrp()` in `src/tests.ts` |

Kept from studio-ostra: the booking form logic (home or centre, slots, validation, WhatsApp, email or copy), the footer contacts and the conditions of reporting.

## Round 2 (v3): the client's second feedback

The client said v2 was too dark, asked for neutral colours and a Healthians-like layout, and asked for the business to be shown as all-India with Yavatmal as the corporate office.
I used healthians.com only for structure: the category bar, a location in the header, the support numbers and search near the top. No wording, images or branding were copied. There is no login or signup.

| # | Change | Client point | Where |
|---|---|---|---|
| 15 | **Neutral palette.** Cream background (#F7F3E9), white cards, the client's two teals (#03849A buttons and bars, #10A2A8 accents), dark teal-grey text, and orange only for the 30% off. This replaces v2's dark green. | "Too dark", "neutral colours", their palette image | `src/index.css` |
| 16 | **Two-row header like Healthians, without login.** The orange offer strip, then a white row with the logo, a "Collecting in [state]" picker (all 28 states, remembered on the phone), both support numbers, the test count and WhatsApp. Below that, a teal category bar: Full body checkup, Diabetes, Thyroid, Heart, Liver, Kidney, Vitamins, Fever, Pregnancy, Allergy and Cancer. On desktop, hovering a category opens the top tests with prices and Add buttons. Tapping one, on phone or desktop, opens the test list filtered to it. | "Dashboard should look like this" (their header screenshot) | `Header`, `CategoryBar` |
| 17 | **Light hero.** Cream background with no dark overlay. The lab film sits in a frame shaped like a sample tube on desktop and a wide rounded card on phones. Below the search are four short promises: collection from 6 am, 28 states, report on WhatsApp, 30% off. | "Too dark", "attractive" | `Hero` |
| 18 | **All-India with a Yavatmal corporate office.** The headline is "Blood tests at home, in 28 states". The copy mentions the partner lab network, and the services card and footer say "Corporate office, Yavatmal". The page title and description are updated. | "Collection all over India, 28 states", "present Yavatmal as the corporate office" | `Hero`, `Services`, `Footer`, `index.html` |
| 19 | **Light sample story and teal footer.** The scroll story (#4) is now on a light mint background with teal steps, and the footer is solid teal instead of near-black. | "Too dark" | `Journey`, `Footer` |
| 20 | **City and state in the booking form.** Home bookings ask for the city and state (prefilled from the header picker), and both go into the WhatsApp message. The centre option reads "At our Yavatmal office". | Collection all over India | `Book` |

Still to come from the client: **the package list** ("I'll make the packages and send them").
To confirm: the **28 states claim** and which partner lab collects outside Yavatmal; whether **home slots, the ₹99 fee and free collection above ₹500** apply everywhere; and whether a **toll-free support number** exists (the header shows the two mobile numbers).

## Facts to confirm with the client before going live

- **What each package includes.** The site only shows rate-list prices and asks on WhatsApp.
- **The 30% off MRP (#14).** The MRPs are worked out from the rate list (list rate ÷ 0.7); they are not real MRPs. Under Indian consumer-protection rules, a struck-through price should be one the lab can stand behind, so the client should confirm these MRPs are prices they actually charge or publish.
- **₹99 home-collection fee under ₹500.** This comes from the earlier site, so confirm it.
- **"Special tests may go to an NABL-accredited partner lab."** This is taken from the conditions of reporting.
- **ECG at the centre** and the home slots (6–11 am).
- **The film and photos are generated stand-ins.** The client's own "inside our lab" video can replace `public/media/v2/hero-wide.mp4` (16:9) and `hero-tall.mp4` (9:16) under the same names.

## Run it

```
npm --prefix studio-ostra-v3 install
npm --prefix studio-ostra-v3 run dev -- --port 5177
```
