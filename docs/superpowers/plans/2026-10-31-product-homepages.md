# Product Homepages Implementation Plan

**Goal:** Give catalog products dedicated, shareable introduction pages grounded in current project documentation; PasswordManager is excluded because it already has a website.

**Architecture:** Add independent `/landpage/<slug>` pages using separately designed page components and stylesheets with source-backed product content. Keep existing `/projects/<id>` records and application URLs intact. Start with FlowCraft and verify each product before moving to the next. Withdraw the unfinished personal-home pixel skin without touching its data.

**Tech Stack:** Existing Next.js 16, React, Prisma, CSS, node:test.

**Spec:** User direction in this chat: pause the personal-home redesign, make product homepages according to actual capabilities, exclude PasswordManager, work through remaining products one by one.

## Constraints
- No invented functionality, download links, customers, usage metrics, or license claims.
- Planning/building/retired products must be labeled accurately; no stale launch buttons for retired products.
- No screenshot gallery. Explain product positioning, construction scope, module relationships, implementation and current boundaries.
- Keep existing content editable and original record URLs available.
- Validate mobile, tablet, desktop and ultrawide layouts; screenshots are required alongside logic tests.

## Tasks
1. [x] Content contract: tests for slug mapping, PasswordManager exclusion, archived/planned CTA suppression, and URL safety; implement minimal helpers and profiles.
2. [x] FlowCraft: build an independent product construction page with clear sections and real app/repository links. Verify responsive layouts and themes in browser.
3. [ ] Remaining products: apply source-backed content for each one, label unavailable/retired products correctly, and verify routes individually.
4. [x] Connect ready product pages through a new-tab “查看作品” action; preserve “查看详情” and GitHub. Keep original project URLs available; PasswordManager explores its existing website. Add ready pages to sitemap.
5. [x] Run relevant tests/build and browser viewport matrix. Leave local preview available; do not deploy.

**Current scope (user update):** FlowCraft, custom_wechat_app, custom_app, app-portfolio, Qingwen and Owl are implemented. DataMesh is the final website requested for this round. ant-eyes and AroundMe are deferred; Common RAG and TaskHub remain archived and are excluded. Do not automatically continue to those products.

**FlowCraft refinement:** Document and drawing centers verified against the newer implementation worktree and added as a distinct construction group, with save/history, relationships and editor technology. No screenshot gallery.

**Next product completed:** custom_wechat_app at `/landpage/custom-wechat-app`; actual identity/native/WebView/files/payment/engineering scope, existing miniapp QR, unchanged detail and GitHub links. Remaining products continue individually.

**custom_app completed:** `/landpage/custom-app` describes the Flutter foundation and three peer platforms; uses the real CA logo and existing Android test QR. Details and GitHub remain unchanged. Platform and vendor limitations reflect the current source documents.

**Independent visual design requirement:** Each product must have its own visual concept, typography, color palette, layout, interaction and narrative. Share factual data and small primitives only. FlowCraft, custom_wechat_app and custom_app have been redesigned individually; the generic landing renderer has been removed. Detailed design and QA evidence: `output/product-homepages/redesign-20261031/verification.md`.

**FlowCraft availability repair:** A database connection-pool timeout caused the product page to fail. Product landing content and verified public links now come from checked-in profiles without a catalog database query. Regression test reproduces unavailable database behavior. Main catalog administration is unchanged.

**app-portfolio completed:** `/landpage/app-portfolio` follows the approved second concept, a vermilion-and-ivory city atlas with separate desktop/mobile illustrations, category filters and expandable construction details. Current source registers seven applications, superseding the older README count of four. Mock/real API and simulated-business boundaries are explicit. Original details/GitHub links retained. See `output/product-homepages/app-portfolio-atlas/verification.md`.

**Qingwen completed:** `/landpage/qingwen` uses the actual product's mint/teal brand, original icon and licensed Geist font. Its functional question examples explain single choice, rating and conditional visibility without submitting or persisting answers. Content follows the current local source: question types, publishing, collection limits, statistics, CSV export, accounts and Docker deployment. Original catalog workspace/detail/GitHub destinations remain intact; 查看作品 opens the independent landing. See `output/product-homepages/qingwen/verification.md` for source evidence, interactions and responsive checks.

**Owl completed:** `/landpage/owl` has a separately designed monochrome engineering identity with the original owl mark, a generated axonometric platform illustration and a large monospace masthead. The content distinguishes configuration-driven CRUD, SQL API keys and third-party signed integration according to current implementation. Desktop/mobile layouts, keyboard-operable feature tabs, scope disclosures and 29 viewport/state combinations were checked. Original detail/management/GitHub destinations remain intact. See `output/product-homepages/owl/verification.md`.

**DataMesh in progress:** Source and rendered site content confirm four independent platforms, unified identity and sidecar AI data Q&A, with status in progress and no app URL. The public repository is empty, so do not invent implemented connectors, deployment instructions, a license or completed capabilities. The first blue diagram layout was rejected as too similar to preceding sites. Redesign its composition, navigation and content presentation around a distinct data-transit-map visual identity before final verification.
