# Commercial release evidence

This record supports [#18](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/18) and the [legacy gate #51](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/51). Audited main was `ea7026d4c38a5c47eb9dbcb725dbe3cfed1c17fb`. Archived closure records describe the releases. Candidate acceptance requires current evidence tied to the exact commit and environment.

## Release boundaries

| Release | Source | Evidence and limits |
| --- | --- | --- |
| v2.5.0 hackathon baseline | [Tag v2.5.0](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/tree/v2.5.0), commit `080a2136c228c903ca3d5fe5188eed774d83a237` | The MVP tag points to the same commit. |
| v2.6.0 commercial baseline | [Tag v2.6.0](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/tree/v2.6.0), commit `e6410b750b01ba50f3f65a884cd85a03faf0afe3` | The push-run query returned no run for the exact tag commit. |
| v2.6.1 guidance update | [Tag v2.6.1](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/tree/v2.6.1), commit `c2c87d980925d187d0a14aeb839dfbcda18bb811` | The push-run query returned no run for the exact tag commit. Accessibility, offline guidance and qualified review remain in [#20](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/20). |
| v2.6.2 SOS and APK records | [SOS commit](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/commit/fafb39681c4708582ca75c30dc953b361591fb56), [APK commit](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/commit/bf5d47b2aba287572d6aac284e261bc2a4222b1f) | [GitHub CI passed for the SOS commit](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/actions/runs/41312839432). The committed v2.6.2 APK SHA-256 is `8f7ee53f9669136ad8d493836bc771162ccfdc4c7a3293c6679714cd6ed6f83b`. Device behavior, signing provenance and hosted rollout were unverified in this audit. |
| Audited main | [Baseline source](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/tree/ea7026d4c38a5c47eb9dbcb725dbe3cfed1c17fb) | [GitHub CI passed](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/actions/runs/41775827962). The independent local web baseline passed 258 tests in 35 files and built successfully. |

Former main `01672ca68ca0eae63a941d1b495a0b3dc257c7d6` is an ancestor of the audited commercial commit, which contains 33 additional commits. GitHub reported the commercial repository as public. Hosted deployment acceptance was outside the evidence verified here.

## Historical issue reconciliation

| Closed issue | Implementation and test trace | Pending acceptance |
| --- | --- | --- |
| #1, commercial facade epic | v2.6.0 tag and facade commit `f5e01c5` | Platform and device coverage in #19 and #50 |
| #2, Coco Bongo | `03ff523`, `cocoBongoMusicFacade.test.tsx` | Device interaction and offline playback |
| #3, GraceShare | `f5e01c5`, `dailyDevotionalFacade.test.tsx` on audited main | Device accessibility and offline content |
| #4, Ipkiss | `82294f9`, `androidLauncherFacade.test.tsx` | Installation, interaction and OEM behavior |
| #5, covert sensors | `f5e01c5`, facade and disguise tests | Measured rapid exit and residual state in #19 and #50 |
| #6, cryptographic core | `f5e01c5` and native vault helper on audited main | Fail-closed behavior, legacy handling and independent review in #47 |
| #7, automated facade coverage | Facade and disguise suites in the 258-test baseline run | Physical acceptance in #50 |

## Interrupted candidate verification

Candidate results below were observed in the original working checkout. They supply diagnostic evidence. The release-evidence branch carries documentation only, so these checks must be repeated against a published implementation commit.

| Issue | Observed result | Outstanding verification |
| --- | --- | --- |
| #47, vault | Defensive implementation and tests were committed in the local checkout. Gradle startup failed to resolve the distribution host. | Rebuild the candidate, run Android tests, verify keystore behavior and existing records on physical hardware, and obtain independent review. |
| #42, dependencies | Audit moved from 21 findings to four moderate build-tool findings, with zero findings in the production dependency audit. A clean install, 258 web tests and the build passed after remediation. | Recover or reproduce the dependency changes and lockfile, rerun CI, and record ownership and review for remaining build-tool findings. |
| #18, evidence | This document records the source, release boundaries and historical claims. | Formal acceptance still depends on #46. |
| #45, offline PWA | Candidate web build passed. An earlier candidate run passed 262 web tests. Headless Chromium verified cold-offline behavior, service-worker installation and offline shell reload before the smoke run stopped in the deliberately failed navigation case. | Rerun the full browser smoke, including failed worker update and reconnect. Verify installed Android Chrome and iOS Safari workflows and hosted delivery acknowledgement with synthetic data. |

Commercial release disposition remains **Hold**. Applicable outstanding gates include #46, #47, #45 and #50. Use #21 to tie candidate artifacts and rollback evidence to the release decision.

## Resumed verification

The workspace was rebuilt from the same main baseline. The web-only candidate has Git tree `22a542ea15b7ae24bc1389d0b9e9b8185f260a45`. The 262 tests in 35 files and the production build passed. The production dependency audit reported zero findings. The full audit reported four moderate build-tool findings, with zero high or critical findings. The original Chromium evidence covered initial registration and offline shell reload. The owner accepted that run for this pass and deferred remaining browser cases.

### Three-pass review after item 4

1. **Implementation.** The outbox authenticates entries, retains failed or unacknowledged entries and passes a stable identifier to the dispatcher. Expired SOS entries are not dispatched. The dashboard distinguishes server registration from a reported dispatch attempt, and avoids implying recipient delivery or an SMS fallback without evidence.
2. **Verification.** Automated web coverage and build passed on the rebuilt candidate. Failed-update recovery and reconnect browser cases, physical Android and iOS PWA behavior, and hosted delivery remain unverified. Native Gradle could not resolve its distribution host in the local executor.
3. **Dependencies.** The browser decision allows code review to proceed. Commercial release stays on hold for required native, device, hosting and legal evidence. Automatic review blocked publication of the native implementation files because the full files include sensitive embedded contact, authentication and test-fixture material. The web candidate does not depend on those files. [Draft PR #76](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/pull/76) is the published web candidate at `e04b9c848762e659a07001c6385e3dd68b402c05`, tree `36e60d3651e9a8a0b83d866b85cffc493fad7adc`. The published tree uses synthetic outbox fixtures. Its local web tests and build passed.

Before marking #45 complete, run installed Android Chrome and iOS Safari with synthetic inputs. Record the device, software, candidate commit, test time and a redacted result for warm offline reload, interrupted update and reconnection. When testing hosted delivery, record the synthetic item identifier and the corresponding durable acknowledgement without capturing personal information.

## Merged hardening & UAT follow-up (2026-12-04)

- **Merged PR #75** (`9b973fa`) published this commercial release evidence baseline on `main`.
- **Merged PR #76** (`d445e08`, covering `878d792` and `e04b9c8`) merged the web dependency remediation (`#42`) and offline-outbox/SOS-status hardening (`#45`) onto `main` (and synced `dev` and `uat`).
  - [GitHub Actions CI Matrix run `47250897326`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/actions/runs/47250897326) passed on `main` (Android unit tests/debug APK + Web 262 Vitest tests across 35 suites and production bundle).
  - Live `npm audit --omit=dev` in `web/` reports **0 vulnerabilities**; full `npm audit` reports **4 moderate** dev/build-tool findings (0 high, 0 critical).
- **UAT & Provenance Tracking Issues Opened**:
  - [#77](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/77) — Validate an isolated simulation candidate across Android and iPhone (tracks `#21`, `#45`, `#50`)
  - [#78](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/78) — Align emergency-contact guidance and shorten typed SOS access
  - [#79](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/79) — Show one PowerCalc Android launcher entry (tracks `#19`)
  - [#80](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/80) — Replace unverified emergency status and clarify simulation (tracks `#45`, `#50`)
  - [#81](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/81) — Record candidate release evidence and adviser APK provenance (tracks `#18`, `#21`, PR `#75`)
- **Release Reconciliation**: `RELEASE_LOG.md`, `CHANGELOG.md`, `metadata.json`, `ISSUES.md`, `MILESTONES.md`, `PROJECT_BOARD.md`, and `README.md` are synchronized to `v2.6.2` and accurately reflect the public repository (`Sankofa-Digital-Studio/Umk_Commercial`) and Apache-2.0 source license. Commercial field rollout disposition remains **Hold** until applicable M1/UAT gates (`#45`, `#46`, `#47`, `#50`, `#77`–`#80`) close with verified evidence.
