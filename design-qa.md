# Owl independent website verification

Date: 2026-10-31. Preview: http://localhost:3000/landpage/owl

## Brief and design

- Continue one product at a time, with a distinct visual design, current functionality and mobile support. Existing main-site content/structure remains untouched.
- Original monochrome Owl identity, a large Geist Mono masthead, axonometric engineering illustration and compact four-pixel control radii. Light neutral paper and dark graphite use the same layout and palette logic.
- Design variance 6, motion 2, density 4: editorial engineering composition with limited interaction feedback. Native CSS, existing icon library and theme toggle; no new UI dependency or speculative application screen.
- Hero exposes three linked platform layers. Two keyboard-operable tabs explain dynamic CRUD and SQL API construction. Separate sections cover common services, independent integration credentials, deployment and practical scope.
- Original marks and licensed font are reused. Image generation prompt and saved asset paths are in `assets.md`.

## Current source evidence

- Read-only local source `/Users/jojoshine/Projects/OWL`, clean at commit `dd20ab63ce14e2defbfe43a6b25f18748210a3a7`.
- README and docs center establish current React/Vite/Ant Design frontend, NestJS/Prisma backend, PostgreSQL, MinIO, Redis and MIT license. Current Docker deployment separates the backend image from static frontend hosting and external data/storage services.
- `dynamic/code-generator.service.ts` confirms configuration-driven generation (`filesGenerated: 0`), dynamic page configuration, menu and operation permission setup. The website does not repeat the older claim of generated source/migration files.
- `generic.controller.ts` contains import/export paths; the generic service and dynamic guard support standard CRUD and operation permissions. Complex business/data-scope integration remains the adopting module's responsibility.
- Current API Builder and third-party integration feature docs/controllers distinguish SQL interface keys from signed system credentials. No user-token exchange or shared authorization relationship is advertised.
- Identity, data-security and file controllers corroborate the described common modules. No guaranteed universal row-level filtering, malware scanner or automatic leak prevention is promised.
- `overview/dashboard.service.ts` retains illustrative/random values in some default metrics/trends. The visible FAQ explicitly discloses this and the need to supply real data sources.
- Source repo was not edited, services were not administered and no account or credential was used.

## Browser verification

- `viewports.json` contains 24 initial-state combinations: light/dark × 320/360/390/600/768/820/1024/1280/1440/1920/2560/3840 CSS pixels, each at 900px height. Actual viewport dimensions match. No horizontal document overflow, text beyond the viewport, broken local anchor or unloaded visible image. Hero launch action fits in all 24 initial viewports.
- Five additional checks: dark mobile 390×844; light 320×700 initial state; 320×700 SQL tab; 320×700 expanded FAQ; landscape 844×390 with SQL/FAQ state. All pass the same boundary, anchor and image checks. In short landscape, the primary action reaches approximately 391px and is available by ordinary scrolling.
- Visually inspected desktop first fold/full page, 390px phone, tablet 768×1024, dark desktop/mobile and narrow feature/FAQ state. Mobile layer labels are grouped into coherent lines to avoid isolated trailing characters.
- Feature tabs: clicking SQL updates heading, steps, feature list and documentation link. Keyboard Home, End and ArrowLeft select the appropriate panel; focus moves with selection. Native FAQ summary expands and collapses the source-backed answer.
- Layer links target `#building`, `#foundation`, `#delivery`; all local anchors resolve. Primary launch remains `https://tbtparent.me/owl` in a new tab.
- Catalog rendered DOM verified: 查看作品 → `/landpage/owl` with `_blank`; 查看详情 → `/projects/3` in the same tab; GitHub → original `https://github.com/JojoShine/owl` with `_blank`.
- Final browser error log empty. Initial light theme preserved; temporary viewport override cleared and local preview retained.

## Automated verification

- Added route/entry regression and expanded database-unavailable regression before implementation: both failed because Owl was not ready; focused tests pass after implementation.
- Full test suite: 118 passed, zero failures.
- Final production `next build --webpack`: exit 0 after final markup/styles.
- `git diff --check`: exit 0.
- Existing Next middleware-convention warning is unrelated. No database writes, commits, pushes or deployment.

## Limits and retained work

Physical Android/iOS devices were not tested; this is browser-based implementation QA, not a full accessibility audit. Prior product implementations and reports are retained, including the approved App Portfolio atlas and Qingwen site. The personal-site pixel redesign remains paused.

final result: passed
