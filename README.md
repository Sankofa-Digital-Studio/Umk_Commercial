# Umkhuseli — The Protector

<div align="center">

**A discreet, low-data safety and evidence-support platform designed for South African conditions.**

[![CI](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/actions/workflows/ci.yml/badge.svg)](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/Sankofa-Digital-Studio/Umk_Commercial?display_name=tag)](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/releases/latest)
[![License](https://img.shields.io/github/license/Sankofa-Digital-Studio/Umk_Commercial)](LICENSE)
[![Project board](https://img.shields.io/badge/roadmap-GitHub%20Project-0969da)](https://github.com/orgs/Sankofa-Digital-Studio/projects/7)
[![Security Policy](https://img.shields.io/badge/security-policy-2ea44f)](SECURITY.md)

[Live web preview](https://umk-commercial.vercel.app) ·
[Documentation Hub](docs/README.md) ·
[Releases](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/releases) ·
[Milestones](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/milestones) ·
[Roadmap](https://github.com/orgs/Sankofa-Digital-Studio/projects/7) ·
[Report a bug](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/new?template=bug_report.yml)

</div>

> [!CAUTION]
> **Umkhuseli is not a replacement for police, medical care, legal advice, or a guaranteed emergency-dispatch service.** In immediate danger in South Africa, call SAPS on **10111** or mobile emergency services on **112**. The national GBV Command Centre can be reached on **0800 428 428** (or `*120*7867#` for "Please Call Me"). Availability and network delivery can vary; verify critical contacts independently.

## Why This Project Exists

Safety applications can create additional risk when a controlling person monitors a survivor's device. Umkhuseli explores a dual-persona approach: everyday South African utility interfaces provide discreet access to safety planning, encrypted local incident records, trusted-contact workflows, and offline support information.

The project combines a React/TypeScript progressive web app (`web/`) with a native Android application (`app/`). It prioritises low-connectivity operation, explicit consent, local data protection, and fast return to a neutral interface.

## Product Status (`v2.6.2` Commercial Hardening)

Umkhuseli is an actively developed MVP and commercial pilot codebase currently in **M1 Commercial Hardening** (`v2.6.2`). The repository contains working application code, automated CI test suites (262 web Vitest tests across 35 suites and 12 Android JVM/Robolectric test suites), deployment configuration, research artifacts, and roadmap items.

> [!IMPORTANT]
> **Commercial release disposition is currently `Hold`** pending physical-device UAT (`#77`–`#81`, `#50`), hardware-keystore fail-closed verification (`#47`), current South African protection-order legal reconciliation (`#46`), and installed Android/iOS offline PWA acceptance (`#45`). See [`docs/COMMERCIAL_RELEASE_EVIDENCE.md`](docs/COMMERCIAL_RELEASE_EVIDENCE.md) for exact commit-level evidence.

| Area | Current repository status |
|---|---|
| Web PWA (`v2.6.2`) | Deployable React/Vite 7 PWA with 262 automated Vitest tests, 4 same-origin decoy facades (`?face=1`–`4`), authenticated offline outbox, and public preview |
| Native Android (`v2.6.2`, `versionCode 6`) | Kotlin/Jetpack Compose source (API 24–36) with Doze-resilient Room SOS breadcrumb persistence, boot recovery, and JVM/Robolectric tests |
| Survivor Onboarding | Live 3-step Supabase-backed setup (anonymous auth + per-user RLS; zero seeded survivor/ICE rows) — see [`docs/SURVIVOR_ONBOARDING_AND_FACE_ROUTING.md`](docs/SURVIVOR_ONBOARDING_AND_FACE_ROUTING.md) |
| Local Evidence Records | AES-256-GCM encrypted local storage and SHA-256 hash-chaining code with PDF export tooling; fail-closed hardware-keystore verification tracked in `#47` |
| Emergency Workflows | Device intents, configurable server-side adapters, authenticated offline queues, and simulations; real delivery depends on configured providers, permissions, coverage, and operational validation |
| Court Preparation | Structured incident-document export; generated files are preparation aids, not official court forms, legal advice, or proof of admissibility (reconciliation tracked in `#46`) |
| Institutional Integrations | Discovery and pilot work tracked under Milestones `M2`–`M4` on the [delivery roadmap](https://github.com/orgs/Sankofa-Digital-Studio/projects/7) |

## Core Capabilities

| Capability | Purpose | Source |
|---|---|---|
| Dual-persona facades (`?face=1`–`4`) | PowerCalc SA, Coco Bongo Beats, Daily Verse SA / GraceShare, and Ipkiss Launcher provide discreet entry points with same-origin routing (`8421`–`8424`) | [`web/src/components`](web/src/components), [`app/src/main/java/com/example/ui`](app/src/main/java/com/example/ui) |
| Evidence-support vault | Protects locally stored incident records and supports integrity checks and PDF export | [`web/src/services/encryptedVaultDb.ts`](web/src/services/encryptedVaultDb.ts), [`app/src/main/java/com/example/service/VaultEncryptionHelper.kt`](app/src/main/java/com/example/service/VaultEncryptionHelper.kt) |
| Safety planning & onboarding | Guided 3-step survivor setup, ICE guardian management (up to 5), checklists, and rapid-exit interactions | [`web/src/components/SafeHavenDashboard.tsx`](web/src/components/SafeHavenDashboard.tsx), [`docs/SURVIVOR_ONBOARDING_AND_FACE_ROUTING.md`](docs/SURVIVOR_ONBOARDING_AND_FACE_ROUTING.md) |
| Support-centre discovery | Offline-first South African safety resources and Thuthuzela Care Centre directory with interactive clinical guidance | [`web/src/data/saSafetyData.ts`](web/src/data/saSafetyData.ts), [`app/src/main/java/com/example/data/repository/ThuthuzelaRepository.kt`](app/src/main/java/com/example/data/repository/ThuthuzelaRepository.kt) |
| Low-connectivity & Doze resilience | Authenticated offline outbox (`offlineOutbox.ts`), Room SQLite SOS breadcrumbs, 5% battery halt, and boot recovery | [`web/src/services/offlineOutbox.ts`](web/src/services/offlineOutbox.ts), [`app/src/main/java/com/example/service`](app/src/main/java/com/example/service) |
| Quality & supply-chain controls | Android + Web CI matrix, Dependabot updates, Secret Scanning, and Push Protection | [`.github/workflows/ci.yml`](.github/workflows/ci.yml), [`.github/dependabot.yml`](.github/dependabot.yml) |

## Architecture

```mermaid
flowchart LR
    U["Everyday facade (?face=1..4)"] -->|explicit unlock| H[Safe Haven]
    H --> P[Onboarding & safety planning]
    H --> V[Encrypted local records]
    H --> R[Offline support resources]
    H --> E[Emergency workflow]
    V --> X[User-controlled export]
    E --> O[Authenticated offline queue]
    E --> A[Configured provider adapters]
    H -->|rapid exit| U
```

The web and Android clients share product goals but use platform-appropriate implementations. Cloud services (Supabase Auth/Postgres with per-user RLS) are optional integration points rather than a substitute for local safety controls.

## Quick Start

### Web PWA

Requirements: Node.js **22.19.0 or newer** and npm.

```bash
cd web
npm ci
npm test
npm run build
npm run dev
```

The development server prints its local URL, normally `http://localhost:5173`.

> [!NOTE]
> For live survivor onboarding and guardian persistence in Supabase, configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (or legacy `VITE_SUPABASE_ANON_KEY`) and enable **Allow anonymous sign-ins** in Supabase Authentication. Writes intentionally fail closed without an authenticated session.

### Native Android

Requirements: JDK 21, Android Studio, and Android SDK 36.

```bash
# macOS/Linux
./gradlew testDebugUnitTest
./gradlew assembleDebug

# Windows
./gradlew.bat testDebugUnitTest
./gradlew.bat assembleDebug
```

Local service credentials belong in `.env`; start from [`.env.example`](.env.example) and never commit real keys.

## Repository Map

```text
app/                 Native Android application (Kotlin, Jetpack Compose, Room, StrongBox/TEE)
web/                 React/TypeScript progressive web app (Vite 7, Vitest 4, PWA)
supabase/            PostgreSQL schema, RLS policies, and optional Edge Functions
docs/                Active commercial evidence, architecture, onboarding, UAT, and MVP specs
public/              Published FNB AOTY 2026 MVP documentation and presentation artifacts
.github/             CI workflows, issue forms, PR template, release config, CODEOWNERS, Dependabot
```

## Versioning & Releases

Umkhuseli follows [Semantic Versioning 2.0.0](https://semver.org/) and [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/):

- **`v2.5.0` (`FNB_AOTY_2026_MVP`)**: Frozen hackathon evaluation baseline.
- **`v2.6.0` – `v2.6.2`**: Active commercial continuation and M1 hardening line in `Sankofa-Digital-Studio/Umk_Commercial`.
- Platform versions are kept in lockstep across [`web/package.json`](web/package.json), [`app/build.gradle.kts`](app/build.gradle.kts), [`metadata.json`](metadata.json), and [`CHANGELOG.md`](CHANGELOG.md).

See [`CHANGELOG.md`](CHANGELOG.md), [`RELEASE_LOG.md`](RELEASE_LOG.md), and [GitHub Releases](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/releases) for full release history and artifact provenance.

## Safety, Privacy, and Legal Boundaries

- Do not use real survivor information in issues, screenshots, logs, demos, or test fixtures.
- Do not rely on camouflage as the only safety control. Device history, notifications, backups, accessibility services, and network records can still reveal activity.
- Emergency delivery is conditional on permissions, device state, provider configuration, network availability, and operational agreements.
- Cryptographic integrity can support an evidence trail; it does not by itself establish admissibility, authenticity, or legal sufficiency.
- South African forms and procedures change. Confirm the current process with the [Department of Justice and Constitutional Development](https://www.justice.gov.za/forms/form_dva.htm) or a qualified legal professional before filing.
- Support-centre details should be checked against the [National Prosecuting Authority's current TCC directory](https://www.npa.gov.za/thuthuzela-care-centres).

See [`SECURITY.md`](SECURITY.md) for private vulnerability reporting and [`SUPPORT.md`](SUPPORT.md) for product and crisis-support boundaries.

## Delivery, Documentation & Governance

- [Documentation Hub](docs/README.md) — unified index of active commercial docs and archived MVP specifications
- [Commercial Release Evidence](docs/COMMERCIAL_RELEASE_EVIDENCE.md) — commit-level audit trail, CI runs, and release-gate status
- [GitHub Project Board](https://github.com/orgs/Sankofa-Digital-Studio/projects/7) — authoritative live delivery tracking
- [GitHub Milestones](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/milestones) & [`MILESTONES.md`](MILESTONES.md) — `M1`–`M4` commercial gates and release history
- [Issue Tracker](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues) & [`ISSUES.md`](ISSUES.md) — active epics, legacy blockers, UAT findings, and triage rules
- [Issue #41](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/41) — v2.6.0+ commercial delivery plan and workflow rules
- [`CHANGELOG.md`](CHANGELOG.md) — Keep a Changelog release history
- [`RELEASE_LOG.md`](RELEASE_LOG.md) — detailed release lineage and governance demarcation

## Contributing & Community Standards

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) before opening a change. Safety-sensitive behavior requires a linked issue, threat-model notes, tests, and evidence that neutral facades cannot expose protected state.

Security weaknesses must **not** be filed as public issues. Use [GitHub private vulnerability reporting](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/security/advisories/new).

## License and Trademarks

The source code is available under the [Apache License 2.0](LICENSE). The license governs use of the code in this repository. Product names, logos, and trademarks are not granted by the Apache License.

## Maintainer

Built and maintained by **Sankofa Digital Studio** in Johannesburg, South Africa. Commercial and partnership enquiries: `thosontula@gmail.com`.
