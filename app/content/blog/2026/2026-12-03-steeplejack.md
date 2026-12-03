---
title: Testing your site with Steeplejack
intro: I've been building a technical audit tool that runs all the security, SEO and performance checks in one place - and, more importantly, tells you how to fix what it finds.
tags:
  - Projects
  - General
---

I've always had a bit of a thing for security, SEO, performance and all the tools that promise to make your site better. Whenever a new one popped up in my feed, I'd immediately throw my website at it and try to chase the best score (I'm aware this says more about me than the tools).

The trouble was, none of them ever quite did what I wanted. They were either built by bigger companies as a shop window for their suite of enterprise tooling, too narrowly focused on one area, or so vague with their feedback that it was hard to know what to actually _do_ with it.

So, as developers are prone to do, I decided to build my own: [Steeplejack](https://steeplejack.app/).

Steeplejack runs a whole host of existing tools, along with several checks of its own, and combines the results into one report. You _could_ run all of these tools individually, but realistically nobody does - and certainly not on a regular basis. Not only does Steeplejack run them for you, it tells you what the problem is and (more importantly) _how to fix it_.

It runs around 50 different checks, ranging from the classic "Do you have a `robots.txt`?" to the more advanced "Could someone send email pretending to be you?"

## What is a steeplejack?

> A steeplejack is a skilled tradesperson who climbs tall buildings and structures—like church steeples, industrial chimneys, towers, and high-rises—to inspect, repair, maintain, build, or demolish them

I picked the name because I like the idea of the tool scaling your website, checking for cracks and helping you patch them up. It's not here to demolish anything, though - promise.

## The technical bit

Steeplejack started life on Netlify as a proof-of-concept. That let me test it against a handful of sites and show it to a few peers, mostly to make sure I wasn't building something nobody wanted. The main app now runs on Laravel, with the scanner living in a custom Docker image on a separate server. Both are provisioned with Ansible, so expanding the fleet should be fairly painless if it ever needs to grow.

There are also a few extra touches you probably wouldn't bother with if you were running the tools manually:

- The scanner's own browser blocks trackers, so most of a scan won't show up in your analytics. Lighthouse still loads them, though, so you can see what they're costing you
- It never disguises itself, and always fetches your site with its [own user agent](https://steeplejack.app/bot)
- On Pro scans, Lighthouse runs a second time on Steeplejack's own server to double-check Google's result for your homepage. If the two disagree it asks again, and if they still can't agree, the report tells you
- When checking for vulnerabilities against the National Vulnerability Database (NVD), it filters out stale records that couldn't apply to your version, so you're not chasing ghosts
- For a Pro report, it uses various data points to pick your top 10 pages to scan

## Stepped access

I wanted to give genuine value without giving away the whole service. I also know how frustrating it is being on the other side, not really knowing what you're signing up for. Because of that, the reports get progressively more detailed:

- Run a scan without signing in and you'll get a few pointers to get you started
- Sign up and the free scan gives you more detail
- Go Pro and you'll unlock more scans, along with checking 10 pages instead of just the homepage
- Verify your domain (via DNS or a text file on your server) and you get access to the extra active (probing) tests

## Built with AI in mind

Each report is generated as a web page, along with AI-ready Markdown, plain text and JSON versions. That means you can feed the results straight into your LLM or agent of choice and let it speed up fixing the boring bits. MCP support is on the roadmap too, so eventually you won't even need to leave your editor.

I'd love for you to [give it a go](https://steeplejack.app/) and [let me know](/contact/) what you think - good, bad or "why on earth does it do that?"
