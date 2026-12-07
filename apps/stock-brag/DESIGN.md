---
name: 개미판
description: Stock-brag SNS for Korean retail investors, played straight as clean white fintech at 토스 craft.
colors:
  ink: "#191f28"
  ink-2: "#4e5968"
  sub: "#6b7684"
  hint: "#66707c"
  fill: "#f2f4f6"
  fill-2: "#e8ebee"
  ground: "#ffffff"
  brand: "#2272eb"
  brand-press: "#1b64da"
  brand-soft: "#e8f3ff"
  brand-soft-press: "#d6e9ff"
  brand-deep: "#1957c2"
  up: "#f04452"
  up-text: "#cf2434"
  danger: "#c81e2f"
  danger-soft: "#fff0f1"
typography:
  headline:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.02em"
  title-sm:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.5
  body-lg:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
  caption:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
  figure:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    fontFeature: "\"tnum\" 1"
rounded:
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  3xl: "24px"
  full: "9999px"
spacing:
  row: "16px"
  gutter-feed: "20px"
  gutter: "24px"
  field-gap: "20px"
  section: "24px"
  head-top: "48px"
  head-bottom: "40px"
components:
  button-primary:
    backgroundColor: "{colors.brand-press}"
    textColor: "{colors.ground}"
    rounded: "{rounded.2xl}"
    height: "56px"
    width: "100%"
  button-primary-hover:
    backgroundColor: "{colors.brand-deep}"
  button-primary-disabled:
    backgroundColor: "{colors.fill-2}"
    textColor: "{colors.hint}"
  button-soft:
    backgroundColor: "{colors.brand-soft}"
    textColor: "{colors.brand-press}"
    rounded: "{rounded.2xl}"
    height: "56px"
    width: "100%"
  button-soft-hover:
    backgroundColor: "{colors.brand-soft-press}"
  button-secondary:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.xl}"
    height: "44px"
    width: "100%"
  button-secondary-hover:
    backgroundColor: "{colors.fill-2}"
  button-text:
    textColor: "{colors.sub}"
    height: "44px"
  field:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.2xl}"
    padding: "0 16px"
    height: "56px"
  field-focus:
    backgroundColor: "{colors.ground}"
  icon-button:
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    size: "40px"
  list-card:
    backgroundColor: "{colors.fill}"
    rounded: "{rounded.2xl}"
    padding: "0 16px"
  banner-info:
    backgroundColor: "{colors.brand-soft}"
    textColor: "{colors.brand-press}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.2xl}"
    padding: "12px 16px"
  banner-danger:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.2xl}"
    padding: "12px 16px"
  avatar:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.hint}"
    rounded: "{rounded.full}"
    size: "96px"
---

# Design System: 개미판

## Overview

**Creative North Star: "The Plain-Spoken Ledger"**

개미판 is the Korean fintech category standard played straight, at the craft level of 토스. Every screen carries one task: a big plain Korean headline top-left, a few grey-filled fields, and one full-width blue button. The ground is white, the type is Pretendard, and nothing is costumed: no market-floor theming, no ant mascots in the chrome, no neon tickers. The playfulness lives in the copy, never in the surface.

Density is low and thumb-first. Controls are 56px tall, radii are generous, and hierarchy comes from size, weight and grey steps rather than lines, boxes or shadows. Fills replace borders; tonal bands replace dividers. Money figures are tabular and carry both colour and shape (▲/▼), with gains and losses given the same weight and the same treatment.

**Key Characteristics:**
- White ground, ink text, one blue action colour.
- Grey fills (#f2f4f6 family) instead of borders for fields, cards and secondary buttons.
- 16px radius on every primary surface; full circles for avatars.
- Pretendard throughout, bold tight headlines, tabular numerals for money.
- Korean market colour convention: red up, blue down, always paired with ▲/▼.
- Flat at rest; the only depth is a white gradient scrim under the bottom CTA and a blurred sticky header.

## Colors

A cool grey neutral scale on white, one confident blue, and one market red that only ever means "up".

### Primary
- **Toss-Standard Blue** (brand): the hue of the single action colour, used where contrast with white text is not at stake: the focus ring, the text caret, icon strokes on Sky Wash tiles. Behind white labels and as text it steps down to Pressed Blue.
- **Pressed Blue** (brand-press): the primary-button fill (white label holds 5.4:1), and every piece of blue text: inline links, soft-button labels, info banners, loss figures (하락).
- **Deep Blue** (brand-deep): primary-button hover.
- **Sky Wash** (brand-soft): soft-button and info-banner ground, icon tiles, text selection.
- **Sky Wash Pressed** (brand-soft-press): soft-button hover.

### Secondary
- **Market Red** (up): the gain colour for fills and graphic marks (bars, chart strokes, badges).
- **Market Red, Text** (up-text): gain figures set as text (상승 %, 원). Darker than Market Red so small numerals hold contrast on white.

### Neutral
- **Ink** (ink): headlines, body, input text, the camera badge fill.
- **Slate** (ink-2): field labels, secondary-button text.
- **Fog** (sub): subcopy, helper text, text buttons, metadata lines.
- **Mist** (hint): placeholders, input prefixes, counters, empty-avatar glyphs, captions, disabled button text.
- **Cloud Fill** (fill): input fields, list cards, secondary buttons, avatar wells, the 12px section band on Home.
- **Cloud Fill Deep** (fill-2): hover for Cloud Fill surfaces, disabled primary button, hairline row separators inside a fill card.
- **Paper** (ground): the page.
- **Alert Red** (danger): field error ring and message, error banner text, counter near its limit. Never used for losses.
- **Alert Blush** (danger-soft): error banner ground (Alert Red text on it holds 5.2:1).

### Named Rules
**The One Blue Rule.** Blue is the only action colour. A second accent for buttons or links does not exist.

**The Press-For-Text Rule.** Blue that carries or sits behind text uses Pressed Blue: blue text, and the fill under a white label. Brand (#2272eb) is for rings, carets and icon strokes.

**The Equal Stage Rule.** Gains and losses use the same size, weight and position. Gain text is Market Red, Text; loss text is Pressed Blue; both always carry ▲ or ▼ and an explicit + or − sign. Never mute, grey out or hide a figure by its sign.

**The Danger Is Not Down Rule.** Alert Red marks errors only. A loss is blue, never Alert Red.

## Typography

**Display Font:** Pretendard Variable (with Pretendard, -apple-system, Apple SD Gothic Neo, system-ui)
**Body Font:** Pretendard Variable (same stack)

**Character:** One family doing everything, the way Korean fintech does: bold and slightly tightened for headlines, plain regular for reading, semibold for anything you tap or any figure you compare.

### Hierarchy
- **Headline** (700, 26px, 1.35, -0.02em): the one screen headline, top-left, usually two lines broken by hand. Enters with the rise motion.
- **Title** (700, 20px, -0.02em): profile name on Home; the 22px variant is used once for a centred confirmation headline.
- **Title Small** (700, 17px): section headings; also the 17px semibold primary-button label.
- **Body Large** (400, 17px, 1.625): input and textarea text. 17px keeps iOS from zooming on focus.
- **Body** (400, 15px, 1.625): headline subcopy, text links, list primary lines (semibold).
- **Body Small** (400, 14px): banners, bio, secondary descriptions.
- **Label** (500, 13px): field labels in Slate; helper and error lines in 400.
- **Caption** (400, 12px): counters and "예시 데이터" footnotes in Mist.
- **Figure** (600, tabular): money and percentages; the `num` utility turns on tabular numerals wherever digits must align.

The wordmark is set in text: 개미판, 800 weight, 19px, -0.03em.

### Named Rules
**The Tabular Money Rule.** Every price, quantity, return and counter uses tabular numerals. Proportional digits in a figure column are a bug.

**The Keep-All Rule.** Korean text breaks on words (`word-break: keep-all`), and headline line breaks are placed by hand so no phrase is split.

## Layout

A single phone column. Content sits in a centred column capped at 480px with a 24px side gutter on task screens (login, signup, profile setup) and 20px on the Home feed shell. The top padding respects the safe area with a 16px floor.

Task screens follow one rhythm: 48px above the headline, 40px below it (32px on profile setup, where the avatar follows), 20px between fields (24px on profile setup), and the primary button 8px below the last field with a 48px text link under it. When the action belongs at the bottom, it sits in a sticky bottom CTA that clears the home indicator (safe-area inset, 20px floor).

Home stacks full-width sections with 24px vertical padding, separated by a 12px Cloud Fill band rather than a rule. List rows inside a fill card use 16px vertical padding.

### Named Rules
**The One Task Rule.** A screen has one headline and one primary button. Secondary actions are text links or soft buttons beneath it.

## Elevation & Depth

Flat. No drop shadows on cards, buttons or fields. Depth is tonal: Cloud Fill on Paper, Paper on Cloud Fill when a field is focused. Two structural exceptions exist and both are functional: the bottom CTA sits on a white-to-transparent gradient scrim (solid from 70%) so scrolling content fades under it, and the Home header is sticky Paper at 90% with a medium backdrop blur. Box-shadow is used only as an inset ring: the 2px focus/error ring on fields and the 1px Cloud Fill Deep hairline between list rows.

### Named Rules
**The No-Border Rule.** Filled surfaces carry no border. Separation comes from fill tone, spacing or an inset hairline.

## Shapes

Soft, consistent rounding. Primary surfaces (buttons, fields, textareas, list cards, banners) take 16px. Smaller tap targets (44px secondary buttons, 40px icon buttons) take 12px. A 64px icon tile takes 24px. Avatars and the camera badge are full circles; the badge is ringed with 4px of white to lift it off the avatar without a shadow. Icons are 2px-stroke line SVGs with round caps and joins, 22px by default.

## Components

### Buttons
Big, flat, and pressable.
- **Shape:** 16px radius, 56px tall, full width.
- **Primary:** Pressed Blue fill, white 17px semibold label. Hover fills Deep Blue; press scales to 0.98 over 150ms.
- **Disabled:** Cloud Fill Deep with Mist text, no press scale.
- **Loading:** label goes transparent, a 20px spinner centres in place, so width never jumps.
- **Soft:** Sky Wash fill with Pressed Blue text, hover Sky Wash Pressed, for the secondary path on a confirmation screen.
- **Secondary:** 44px, 12px radius, Cloud Fill with Slate semibold 15px text; hover Cloud Fill Deep.
- **Text:** 44–48px tall, Fog 15px; hover Ink. An inline action inside it is semibold Pressed Blue.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Cloud Fill on Paper.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** none; rows inside are split by a 1px inset Cloud Fill Deep hairline.
- **Internal Padding:** 16px horizontal, 16px per row.

### Inputs / Fields
- **Style:** 56px Cloud Fill well, 16px radius, 16px horizontal padding, no border, 17px Ink text, Mist placeholder. Label above in 13px medium Slate with 8px gap; helper below in 13px Fog.
- **Prefix / Trailing:** a Mist prefix (such as @) and an optional trailing 40px icon button (password reveal).
- **Focus:** the well turns Paper and gains a 2px inset Toss-Standard Blue ring; caret is blue.
- **Error:** 2px inset Alert Red ring that holds through focus; message in Alert Red, announced as an alert.
- **Textarea:** same well and focus, 16px padding, 1.625 line height, character counter top-right in tabular Mist, turning Alert Red within 10 of the limit.

### Navigation
- **Header (Home):** 56px sticky bar, Paper at 90% with backdrop blur, text wordmark left, a Fog text action right (hover Cloud Fill pill).
- **Back:** a 40px icon button, 12px radius, nudged -8px to align the chevron to the gutter; hover Cloud Fill.

### Banner
Inline status inside the form, 16px radius, 12×16px padding, 14px text. Error banners are Alert Blush with Alert Red text; info banners are Sky Wash with Pressed Blue text.

### Avatar Picker
A 96px circle well in Cloud Fill with a 40px Mist person glyph, centred above the fields. A 32px Ink camera badge with a 4px white ring sits bottom-right. Press scales to 0.97; while uploading a 40% black veil with a white spinner covers it. The 64px variant shows the avatar on Home.

### Holding Row (signature)
Stock name in 15px semibold Ink over a 13px tabular Fog line (수량 · 평단). Right-aligned, the return in 15px semibold and the P&L in 13px, both tabular, coloured and marked per the Equal Stage Rule.

### Motion
State changes run 150ms. The screen headline enters with a 0.6s rise (8px upward) on an expo-out curve; reduced-motion removes it.

## Do's and Don'ts

### Do:
- **Do** keep one headline and one full-width 56px primary button per task screen.
- **Do** use Cloud Fill wells with no border for every input, and the 2px inset blue ring for focus.
- **Do** set every money figure in tabular numerals with ▲/▼ and an explicit +/− sign.
- **Do** use Pressed Blue for blue text and for the fill behind white labels, and Market Red, Text for gain text.
- **Do** separate Home sections with the 12px Cloud Fill band, not rules.
- **Do** put bottom-anchored actions in the gradient-scrim bottom CTA with safe-area padding.

### Don't:
- **Don't** add drop shadows to cards, buttons or fields; the only scrim is the bottom CTA.
- **Don't** draw borders around filled surfaces.
- **Don't** use Alert Red for losses, or grey out a loss.
- **Don't** introduce a second action colour or a second typeface.
- **Don't** theme the chrome (trading-floor costume, tickers, mascots); this is the category standard played straight.
