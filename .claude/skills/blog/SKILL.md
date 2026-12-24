---
name: blog
description: Research, plan and write search-ready MOTX.in blog posts from a topic. Finds the keywords and spoken questions people use, studies the pages that already rank, writes original posts that answer them, checks them and loads them into Sanity as drafts. Use when the user gives blog topics, or asks for blogs, articles, keyword research, voice-search questions or content for Google, ChatGPT or other AI search.
---

# MOTX blog writer

Input: a topic, such as "taxi from Vasai" or "best monsoon food". Output: researched drafts in Sanity, ready for a person to approve.

Goal: the most useful page for one real search. No one can promise first place, so never tell the user a post will rank first.

## 1. Get the facts only the user has

Ask once, in one message, for whatever is missing: service area, vehicles and seats, real fares or a price range, hours, photos, first-hand tips, and who will be named as author. If they want you to continue without these, do so, leave the facts out and list what is missing at the end. **Never invent** fares, reviews, ratings, fleet size, years in business, opening hours or "24x7" claims.

## 2. Find what people type and say

```bash
node .claude/skills/blog/scripts/keywords.mjs "topic one" "topic two"
node .claude/skills/blog/scripts/keywords.mjs "मुंबई टैक्सी" --hi
```

It groups real Google autocomplete phrases into questions, near-me, price, booking and topic. Autocomplete shows that a phrase is used, not how often. If Google Search Console data is available, prefer it: pages at positions 5-20 are the quickest wins. Discard results about other places or meanings (for example "Thanet" for Thane).

## 3. Study what already ranks

Search the web for the 3-5 best phrases. For each, open the top few results and note: page type (guide, booking page, app, map), questions answered, facts given, and **what is missing**. Use them to find gaps. Never copy or closely reword them.

If the results are mostly a map or booking apps, say so: a blog alone will not win that search, and the Google Business Profile matters more.

## 4. Plan before writing

- One page for one intent. "Taxi in Vasai", "cab in Vasai" and "Vasai taxi service" are the **same** page.
- Check existing paths in Sanity and `content/` first. Improve an old page instead of making a rival to it.
- Do not make copies with only the town name changed. Google treats these as doorway pages or scaled content abuse. If a page has no fact, route or advice of its own, drop it.
- Show the user a table: path, main phrase, spoken question, what makes it different. For more than 10 posts, wait for approval of the plan unless they already asked for the full batch.

## 5. Write

1. **Search title** (60 characters or fewer): main phrase near the front. **Description**: 70-160 characters.
2. **Answer first**: 40-80 words that answer the search and make sense when read aloud on their own. AI tools and voice assistants quote this.
3. **Headings**: use the real questions where natural.
4. **Body**: usually 500-1,200 words. Length must come from facts, examples, tables, steps and local detail, not padding.
5. **Two to five FAQs** in spoken language: "How much is a taxi from Vasai to the airport?" The first sentence is the answer.
6. **Links**: 2-4 to related MOTX pages, and sources for facts that can change (tolls, timings, rules).
7. **Images**: real photos where possible, at least 1600px wide, with alt text saying what is shown.
8. **Next step**: the site adds Call and WhatsApp buttons to every page. Do not type phone numbers in the text.

Style: plain Indian English, short sentences, specific local detail. No filler openings, no keyword stuffing, no fake urgency. For Hindi, write naturally at the same path instead of translating word for word.

Check every changing fact (distance, toll, law, timing, opening day) against a current source, and write the date when it matters.

## 6. Check

- Would a local person learn something? Would it still be useful with no booking button?
- Is each fact sourced, supplied by the user, or removed?
- Could two pages in the batch swap town names without anyone noticing? If so, rewrite or merge.

## 7. Load as drafts

Follow the shape in `studio/schema/story.ts`; `scripts/taxi.mjs` is a worked example that builds an import file and checks lengths and duplicates. Use IDs starting `drafts.` so nothing goes live, and check that an ID is unused before importing.

```bash
cd studio
npx sanity documents validate --file ../FILE.ndjson -y
npx sanity dataset import ../FILE.ndjson -d production --missing
```

A hub page must exist for each new section. **Publish only when the user approves.** Publish in small batches (about 5-10 a week for a new site), then use Search Console to decide what comes next.

## 8. Report

Say what was written, which phrases it targets, what still needs the user's facts, and which posts to publish first.
