---
title: Matching the Playwright Docker image to each project's version in GitLab CI
intro: Our shared GitLab CI config pinned one Playwright image for every project, so nearly every run was downloading browsers it should already have had. This is how we got each project onto the image that matches its own Playwright version.
tags:
  - GitLab
  - CI/CD
  - Playwright
  - DevOps
---

For a long time, nearly every Playwright job in our pipelines started by spending around 45 seconds downloading browsers. The Docker image we ran it on already had browsers installed, just not ones Playwright was willing to use, because the image was for a different version of Playwright to the one the project had installed.

This post is about how we fixed that. It's a fairly niche one, but the trick behind it (working out a value in one job and using it to pick the image for a later job) is handy well beyond Playwright.

## The setup

At Liquid Light we have a shared GitLab CI library, `devops/gitlab-ci`, that every project pulls in:

```yaml
include:
  - project: devops/gitlab-ci
    file: v3/core.yml
```

It means we can fix something once and every project picks it up on its next pipeline. Which is lovely, right up until the shared config assumes every project is the same.

Playwright is one of those cases. Each project installs `@playwright/test` as its own npm dependency, so each one can be (and usually is) on a different version. The shared pipeline, meanwhile, runs the Playwright jobs on the `mcr.microsoft.com/playwright` Docker image, which comes with the browsers already installed for one specific Playwright version.

## The problem

The shared config pinned a single image. It was `v1.52.0-noble`, and that hardly ever matched what a project actually had installed.

When the versions don't line up, Playwright can't use the browsers baked into the image, so it downloads all four of them again. Every run, on every project.

We'd worked around it with an `install:playwright` job and a browser cache keyed on the version. It helped a bit, but it was more moving parts to look after, and it never fixed the mismatch itself. We were caching our way around the problem rather than getting rid of it.

## The fix

Rather than pick one version for everyone, the pipeline now asks each project which version it's on and uses the image that matches.

The `install:npm` job runs in an early stage and already has `node_modules` to hand. After installing, it reads the version of Playwright that actually got installed and writes it to a dotenv file, which is uploaded as an artifact report:

```yaml
.install:npm:
  script:
    - npm install $NPM_INSTALL_FLAGS
    # Pass the project's Playwright version to later jobs, so they run on the image with the matching browsers already installed
    - |
      if [ -f node_modules/@playwright/test/package.json ]; then
        PLAYWRIGHT_VERSION=$(node -p "require('./node_modules/@playwright/test/package.json').version")
      fi
      echo "PLAYWRIGHT_VERSION=${PLAYWRIGHT_VERSION}" > playwright.env
  artifacts:
    reports:
      dotenv: playwright.env
```

It reads from `node_modules` rather than the project's own `package.json`, as that usually holds a range like `^1.55.0` and the image tag needs the exact version.

The shared variables set a fallback version and build the image name from it:

```yaml
variables:
  # Fallback only: install:npm replaces it with the project's own @playwright/test version
  PLAYWRIGHT_VERSION: 1.65.1
  IMAGE_PLAYWRIGHT: mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble
```

And the test job uses that image and `needs` the install job:

```yaml
.test:playwright:
  stage: test
  image: $IMAGE_PLAYWRIGHT
  script:
    # Does nothing when the image matches the project's version, downloads the browsers when it doesn't
    - npx playwright install
    - npx playwright test $PLAYWRIGHT_FLAGS

.test:playwright:ci:
  extends: .test:playwright
  needs:
    - install:npm
    - build:assets
```

## Why it works

This is the bit I found interesting, as it leans on two bits of GitLab behaviour I hadn't really thought about before.

First, variables from a dotenv report get passed on to downstream jobs, and they take precedence over variables defined in the YAML. So by the time the test job starts, the project's real version from `playwright.env` has replaced the fallback `PLAYWRIGHT_VERSION` from the shared config.

Second, `IMAGE_PLAYWRIGHT` doesn't hardcode a version, it references `${PLAYWRIGHT_VERSION}`. That's expanded for each job, so the overridden value is what ends up in the image tag. Every project gets its own image without anyone touching the shared config.

The `npx playwright install` line is a safety net. When the image matches, it does nothing. If the versions ever drift, it downloads the browsers and the job still passes, just slower. A mismatch costs you time rather than a red pipeline.

And if a project doesn't have `@playwright/test` at all, the `if` is skipped and the `echo` writes out the fallback version that's already set from the shared variables. Nothing breaks.

## Gotchas

**The dotenv only reaches jobs that get artifacts from `install:npm`.** Listing it under `needs:` does that by default, but our lint jobs skip artifacts to save a bit of time:

```yaml
needs:
  - job: install:npm
    artifacts: false
```

A job set up like that never sees `playwright.env`, so the variable never arrives and it silently runs on the fallback image. Not a problem for linting, but worth knowing if you copy that pattern onto anything that runs Playwright.

**Jobs with no `needs:` still get it.** Our smoke test in the `monitor` stage doesn't have `needs:` at all, and a job like that gets artifacts from every job in earlier stages by default. So it picks up the dotenv too, without any extra config.

**It was a breaking change for us.** v3 of the shared config removed `install:playwright` and its browser cache, so any project that still defined its own `install:playwright` job had to delete it. Not a big job, but one to mention in the upgrade notes.

## The results

- No more browser downloads on every run, which saves roughly 45 seconds per Playwright job
- One fewer job in the pipeline, and no browser cache to manage
- Upgrading Playwright in a project automatically moves it onto the right image, with no changes to the shared CI

That last one is the bit I'm happiest with. Nobody has to remember to bump a version in a different repository any more.

## Not just for Playwright

The general pattern is: work out a value in an early job, pass it on with a dotenv report, and use it to pick a later job's image. That works for anything with version-tagged images. You could read the Node version from `.nvmrc`, or the PHP version from `composer.json`, and run your later jobs on the matching image without hardcoding anything in the shared config.

I suspect there are a few more places in our pipelines this could tidy up, so I'll probably be going looking for them. If you've solved this a different way, or can spot a hole in this approach that I've missed, I'd love to hear about it. Drop a comment below or give me a shout on Mastodon.
