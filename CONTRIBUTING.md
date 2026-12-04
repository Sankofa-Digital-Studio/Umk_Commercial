# Contributing to Umkhuseli

Thank you for helping improve Umkhuseli. This is a safety-sensitive codebase: a seemingly small UI, logging, storage, or notification change can increase risk for a person whose device is being monitored.

## Before You Begin

- Read the [README](README.md), [Code of Conduct](CODE_OF_CONDUCT.md), [Security Policy](SECURITY.md), [Commercial Release Evidence](docs/COMMERCIAL_RELEASE_EVIDENCE.md), and [Documentation Hub](docs/README.md).
- Search the [issue tracker](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues) and [project board](https://github.com/orgs/Sankofa-Digital-Studio/projects/7) before proposing new work.
- Never post real survivor data, credentials, precise locations, phone numbers, evidence, or unredacted screenshots. Use synthetic test data only.
- Report vulnerabilities privately through [GitHub Security Advisories](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/security/advisories/new).

## Development Setup

### Web PWA

Requirements: Node.js **22.19.0 or newer** and npm.

```bash
cd web
npm ci
npm test
npm run build
```

### Native Android

Requirements: JDK 21, Android Studio, and Android SDK 36.

```bash
# macOS / Linux
./gradlew testDebugUnitTest
./gradlew assembleDebug

# Windows
./gradlew.bat testDebugUnitTest
./gradlew.bat assembleDebug
```

Local service credentials belong in `.env` (never committed); start from [`.env.example`](.env.example).

## Branching & Change Workflow

| Branch | Role |
|---|---|
| `main` | Protected default release line; tag releases from verified `main` commits |
| `dev` | Active integration branch synced with `main` |
| `uat` | User Acceptance Testing candidate branch |
| `<type>/<short-slug>` | Short-lived feature, fix, hardening, or documentation branch |

### Submitting a Change

1. Open or reference a GitHub issue defining the problem, linked gate/epic, and acceptance criteria.
2. Create a focused branch from `main` (e.g., `fix/offline-outbox-retry`, `docs/release-notes`, `hardening/vault-fail-closed`).
3. Keep changes small enough to review and verify independently.
4. Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `build:`, `refactor:`).
5. Add or update automated tests for behavior changes and run the relevant web and/or Android verification commands.
6. Open a pull request using [`.github/pull_request_template.md`](.github/pull_request_template.md), link the issue (`Closes #…` or `Tracks #…`), and attach redacted verification evidence.

## Versioning & Release Process

Umkhuseli follows [Semantic Versioning 2.0.0](https://semver.org/) (`MAJOR.MINOR.PATCH`) and [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/):

- **Single version across platforms**: Keep `web/package.json` (`version`), `app/build.gradle.kts` (`versionName` and monotonically increasing `versionCode`), `metadata.json`, and `CHANGELOG.md` synchronized for every release.
- **Annotated Git tags**: Tag verified commits on `main` as `vX.Y.Z` (e.g., `v2.6.2`).
- **GitHub Releases**: Publish release notes on GitHub using `.github/release.yml` categories, including exact commit SHAs, CI run links, APK SHA-256 digests when binaries ship, and explicit verification/hold status.
- **Release script**: Maintainers can inspect or run `web/scripts/release-and-push.mjs` (`npm run release` / `release:minor` / `release:major` from `web/`), ensuring CI and release-gate evidence are recorded in [`docs/COMMERCIAL_RELEASE_EVIDENCE.md`](docs/COMMERCIAL_RELEASE_EVIDENCE.md) before promoting a commercial field release.

## Safety Review Checklist

Changes affecting protected flows should explicitly address:

- facade isolation, launcher icon neutrality, PWA manifest neutrality, and rapid-exit behavior;
- plaintext logs, screenshots, notifications, recent-app previews, and browser history;
- encryption boundaries, fail-closed key handling, Supabase RLS, retention, deletion, and backup behavior;
- denied permissions, offline mode, Android Doze, timeouts, retries, and partial provider failures;
- consent and data minimisation;
- accessibility and low-end-device behavior;
- whether copy could overstate emergency, medical, legal, or compliance guarantees.

## Code and Documentation Standards

- Follow [`docs/SANKOFA_CODING_PRACTICES.md`](docs/SANKOFA_CODING_PRACTICES.md) and prefer clear, testable modules over hidden coupling.
- Keep secrets out of source control and use `.env.example` for documented placeholders only.
- Treat external integrations as unavailable until configuration and failure paths are verified.
- Label simulations, prototypes, and roadmap capabilities accurately.
- Link legal or public-service claims to current primary South African sources.
- Update `README.md`, `CHANGELOG.md`, and relevant `docs/` files whenever behavior, prerequisites, versions, or limitations change.

## Pull-Request Acceptance

A change is ready for review when CI passes, the linked acceptance criteria are evidenced against an exact commit, safety-sensitive failure paths are covered, and the documentation describes verified behavior without unsupported claims.
