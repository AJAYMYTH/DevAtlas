---
title: Choose a technology stack with trade-offs
description: Compare static sites, API backends, databases, caches, and deployment options by requirement.
---

Professional developers do not pick frameworks just because they are trending. They match each layer of a system to real requirements, team skills, and operating complexity.

## Why it matters

Every dependency adds maintenance cost. Picking a static site plus lightweight API routes instead of a full database + auth stack can turn a three-week project into a reliable weekend launch.

## Example: Choosing architecture layers

| Layer | Common options | Choose simpler when... | Add complexity when... |
|---|---|---|---|
| **Frontend** | Astro, React, Vue, Svelte | Mostly reading/content (`Astro` static + small islands) | Rich app-wide real-time state |
| **Backend & API** | Astro API routes, Node.js, FastAPI, Go | A few stateless proxy/validation endpoints | Heavy background jobs or complex domains |
| **Database** | LocalStorage, PostgreSQL, MongoDB | Single-device anonymous practice | Cross-device accounts & shared data |
| **Cache** | In-memory TTL, Redis | Single instance, low traffic | Multi-region global rate limits or queues |
| **Deploy** | Vercel, Docker, AWS | Zero-ops Git preview deploys | Custom OS packages or persistent workers |

For DevAtlas V1, using **static Starlight docs + small React islands + serverless API routes + localStorage** keeps lessons fast, private, and free of database failures.

## Typical mistake

Adding PostgreSQL, Redis, Docker, and authentication *before* validating whether a single learner can finish the core exercise.

## Exercise

You are building a single-page documentation site with one server-side AI endpoint that must hide an API key. Decide whether you need a database right now and write one sentence explaining your trade-off.

## Further reading and next step

See [Astro documentation on rendering modes](https://docs.astro.build/en/guides/on-demand-rendering/).

Next lesson: [Write focused regression tests](/engineering/testing/).
