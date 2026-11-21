---
layout: page.njk
title: "About Mike Street"
description: "Mike Street is CTO at Liquid Light in Brighton, specialising in PHP, JavaScript, CI/CD, DevOps and process-driven web development."
permalink: /about/
eleventyNavigation:
  key: About
  order: 6
---

# About Mike Street

I'm CTO at [Liquid Light](https://www.liquidlight.co.uk/), a web agency on the south coast of England, where I run the development team. I live just outside Brighton with my family, and when I'm not at a keyboard I'm usually on a bike (indoors or out), drinking a decent coffee or beer, waiting for the 3D printer to finish something or working on one of my side-projects.

I am very process-orientated and love to help improve workflows, efficiencies and productivity. CI pipelines, deployments, TYPO3 builds, how a team runs its week: if something can be made easier, better or faster, I'll want to have a go at it. I've been building websites professionally since 2008, and I'm still learning something new most weeks (usually by breaking it first).

I enjoy getting stuck in and, if time allows, I will experiment and investigate to find the right solution. Sometimes things don't stick, but more often than not I'll find a way to make it work. Whether it's adventurous DIY, building website crawlers or running a conference, I will hold my hand up if something doesn't work and dissect the failures—along with the wins.

## What I'm up to at the moment

- [Steeplejack](https://steeplejack.mikestreety.co.uk/): technical audits for websites, covering performance, on-site SEO and the things that quietly break when nobody's looking
- [SubscribeTo](https://subscribeto.mikestreety.co.uk/): a directory for finding your next email newsletter, RSS feed or podcast, all in one place
- [mayfly.live](https://mayfly.live/): live preview environments for DDEV-powered sites. Send anyone a link to exactly what you're seeing, with multiple branches live at once
- [Indoor Racing League](https://irl.mikestreety.co.uk/): a handicapped Zwift racing league for [Hovélo](https://hovelo.co.uk/), the cycling club I started. You're really racing against yourself, so the strong riders don't win every week
- [alehouse.rocks](https://alehouse.rocks/): a searchable record of every beer I've reviewed, and one of the longest-running things I've made

## Working with me

Alongside Liquid Light, I take on a small amount of freelance work. I'm happy to help with:

- **Team processes**: how your developers work, ship and support each other
- **Technical audits**: performance, on-site SEO and digging into bugs nobody can explain, either through [Steeplejack](https://steeplejack.mikestreety.co.uk/) or hands-on
- **Small development jobs**: adding a bit of functionality or making changes to an existing website

If any of that sounds useful, [get in touch](/contact/).

## The longer story

This part is mostly a record of things I've changed along the way. It's partly for you and partly for me, because it's nice to look back and see that it all adds up.

### Bozboz (2008 to 2014)

I started at Bozboz as a work experience student in 2008. That turned into a part-time job, grew into a full-time front-end developer role and eventually led to Senior Frontend Developer. In roughly four and a half years the company grew from 9 people to 35, and the dev team from 3 to 8.

My first big change was getting the team off FTP and onto Git, with our own hosted GitLab instance. Once I'd had a taste of it, I couldn't stop. We moved from plain CSS to Less and then SCSS, and integrated a Gulp build pipeline. I set up internal servers to enable asynchronous work and built a CLI tool for deploying and migrating sites. I also brought in Slack, a time-logging interface, and Trello with a tool which updated status based on commit messages.

I also helped build a new Laravel-based CMS to replace an esoteric one a freelancer had built.

### Liquid Light (2014 to now)

I joined Liquid Light as the sole front-end developer and, once I'd got my feet under the table, I spent a lot of time picking up the jobs around the edges, including starting to implement conventions and processes to aid development. From there I moved to Senior Front-End Developer. In 2020, when the existing directors wanted to take a step back, they asked if I'd take over as CTO.

The role had been very business-focused, and I wanted it to be about the people. I've implemented regular get-togethers for the developers along with increasing 1:1s and introducing show-and-tells. I've made a point of being someone people can come to when something is wrong, rather than a "C-suite" exec who is above everyone.

As a business, we've become far more people-focused too: shorter hours, nine-day fortnights and plenty of smaller changes that put people ahead of profit. The result is a happier, more collaborative team that's always improving how we work. I'm prouder of that than any pipeline.

There's been plenty of technical work as well. The biggest change was moving from a shared internal development server to local development, so several people can work on the same project on different tasks without treading on each other's toes. I have also:

- built an SVG sprite workflow, a SCSS typography framework and an internal Vue web app
- grown a bit of PHP linting into a full CI suite (PHP Coding Standards Fixer, ESLint, Stylelint) and adopted EditorConfig
- moved projects to Composer, with private packages served from our own self-hosted Packagist
- switched configuration to .env files, then moved secrets into a self-hosted Infisical instance, with GitLab CI authenticating over OIDC
- created a zero-downtime deployment workflow with PHP Deployer, with SSH access going through a bastion server
- built lean Docker images and a pipeline that pushes them to our private GitLab registry
- sped up CI with shared caching on self-hosted S3-compatible storage (MinIO, then RustFS)
- set up Renovate to keep dependencies up to date

The way we work day to day has probably changed the most. When I joined, we weren't even using Git. Now every change goes through code review and needs a code owner's approval before it's merged, which matters more than ever now that AI is writing more of the code. None of that happened overnight. I've brought it in a step at a time, so each change has a chance to stick before the next one arrives.

None of it is finished, and that's the bit I enjoy.

## Outside the day job

The "let's see what happens" side of me has led to a few things over the years:

- I wrote a book, [Vue.js 2.x by Example](/projects/vuejs-2x-by-example/), for Packt Publishing
- I organised the [Points](/blog/points/) and [Bytes](/projects/bytes-conf/) mini-conferences for a few years each, with Liquid Light's support, and was featured in .net magazine for it
- I interviewed eight web professionals for [Behind the Source](/projects/behind-the-source/) in 2020, and turned it into a podcast in 2022
- I appeared on series 5 of the [Make Life Work](https://makelifeworkpodcast.com/tag/season-5/) podcast
- I started the [Hovélo](https://hovelo.co.uk/) cycling club around 2014. I've since moved away, but the club's still going and I still ride with them now and then. I've also built a couple of bikes myself
- I made an [RSS reader](/blog/socket-rss-making-rss-your-mindless-scrolling-app/) in the hopes of having a central website to catch up on my feeds
- I started building a data aggregator to pull in everything from Last.fm, Garmin, Strava, Spotify, Untappd, Letterboxd and more, hoping to automate my [stats](/stats) page. The volume of data swiftly outgrew the hosting plan, and more and more services are restricting their APIs

This site has been running in one form or another for years, on WordPress, then CraftCMS, and now 11ty.

<div class="cta-box">
	<div class="container">
		<h2>Want to talk?</h2>
		<p>If you have any questions about anything mentioned on this page or are looking for some consultation in any of the topics, then please <a href="/contact/">Get in touch</a></p>
	</div>
</div>
