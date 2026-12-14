---
title: Changing a Gitlab CI job image based on a previous job
intro: GitLab CI lets an early job work out a value and use it to pick the image for a later job. We use it to run every project's Playwright tests on the image that matches its own version.
tags:
  - GitLab
  - CI/CD
  - Playwright
  - DevOps
---

We wanted to determine the image for a job which runs as part of a pipeline off a value calculated in an earlier job.

We have a shared CI library at Liquid Light which includes jobs for running Playwright tests. This has a pinned image in the CI library but the local versions of Playwright installed in a project could differ. If they didn't match, the CI spent about 45 seconds downloading the relevant browsers before running the job.

The fix was to let each project's pipeline choose its own image. It turns out an earlier job can set the image for a later one, and it only takes a few lines.

## 1. Work out the value in an early job

`install:npm` already runs early and has `node_modules` to hand, so it reads the installed Playwright version and writes it to a dotenv artifact report:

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

If a project doesn't use Playwright, the `if` is skipped and the file just holds the fallback version.

## 2. Build the image name from a variable

The shared config sets a fallback and builds the image name from it, so no version is hardcoded in the image:

```yaml
variables:
  # Fallback only: install:npm replaces it with the project's own @playwright/test version
  PLAYWRIGHT_VERSION: 1.65.1
  IMAGE_PLAYWRIGHT: mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble
```

## 3. Use it in a later job

The test job uses that image and `needs` the install job:

```yaml
.test:playwright:
  stage: test
  image: $IMAGE_PLAYWRIGHT
  script:
    # Does nothing when the image matches the project's version, downloads the browsers when it doesn't
    - npx playwright install
    - npx playwright test $PLAYWRIGHT_FLAGS
  needs:
    # Don't run before NPM is installed
    - install:npm
```

## Why it works

Variables from a dotenv report are passed on to later jobs and take precedence over variables defined in the YAML. So in the test job, the project's real `PLAYWRIGHT_VERSION` replaces the fallback, and because `IMAGE_PLAYWRIGHT` is expanded per job, the new version ends up in the image tag.

The `npx playwright install` line is a safety net. If the versions ever drift, the job downloads the browsers and still passes, just slower.

## Gotcha: the job has to get the artifacts

The dotenv only reaches jobs that download artifacts from `install:npm`. Listing it under `needs:` does that by default, and so does having no `needs:` at all (you get artifacts from every earlier stage). But this doesn't:

```yaml
needs:
  - job: install:npm
    artifacts: false
```

A job like that silently falls back to the default image. Fine for our lint jobs, but not for anything running Playwright.

## Not just for Playwright

The same pattern works for anything with version-tagged images: read the Node version from `.nvmrc` or the PHP version from `composer.json`, write it to a dotenv report, and build the later job's image from it. For us, it means upgrading Playwright in a project moves it to the right image without touching the shared config, and we could delete a whole job and a browser cache along the way.

If you've done this differently, I'd [love to hear about it](/contact).
