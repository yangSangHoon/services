# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript + Tailwind CSS, Supabase (Auth, Postgres, Storage) called directly from the browser via @supabase/supabase-js, react-router HashRouter, Idea Lab monorepo app `apps/stock-brag`, deployed to GitHub Pages at /services/stock-brag/ (user moved it from a standalone repo, 2026-12-07). No backend server; all security through Supabase RLS. Prices come from a weekday GitHub Actions job (공공데이터포털 금융위원회_주식시세정보, previous close) upserting into the `stocks` table; the app only reads the DB. User-pinned, not to be changed. Shares the Idea Lab Supabase project (user decision 2026-12-07, avoids free-tier pausing): tables/buckets prefixed `stock_brag_` / `stock-brag-`, auth users shared, session storageKey separated.

## Users

2030 Korean retail investors ("개미") who trade KOSPI/KOSDAQ stocks on their phones. They come here to show off a trade — a big win or a painful loss — and to laugh about it with other 개미. Mostly on mobile, in short sessions (after market close, commute, lunch).

## Product Purpose

A social network for bragging about domestic stock trades. Users enter their own buys/sells (quantity, price, date); the app computes holdings, moving-average cost and return against the previous close, and lets them post about it with images. Feed, follow, like, comment. Success = people come back to post and react, not to analyse.

## Positioning

A playground, not a brokerage or analytics tool: self-reported trades (not verified), wins and losses shared with equal weight, community banter first. Brand name chosen by Claude (user delegated): **개미판** — "the 개미's board/playground".

## Capabilities and Constraints

- Self-entered trades; buy/sell/average price are never verified.
- Current price = previous trading day's close (`price_date` shown), never live.
- Domestic stocks only (KOSPI/KOSDAQ, 6-digit codes).
- Korean market convention: red = up/profit, blue = down/loss.
- All reads public; writes only on one's own data.
- Phase 1: email signup/login + profile setup. Feed, trades, posts come later.

## Brand Commitments

- Losses are shown as openly as gains (user confirmed): no hiding or muting red/blue figures by sign.
- Tone: playful 2030 community voice, Korean.
- Visual standard (user chose, 2026-12-07): the category standard played straight — clean white fintech UI at the craft level of 토스 / 토스증권. No themed costume.

## Evidence on Hand

None yet. No real users, posts, or testimonials; demo content must be labelled as examples, never presented as real activity.

## Product Principles

1. Posting a trade should feel like a quick brag, not paperwork.
2. Gains and losses get equal stage.
3. Numbers are honest about their source (self-reported, previous close).
4. Mobile thumb first.
