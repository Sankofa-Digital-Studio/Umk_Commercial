# Security Policy

Umkhuseli handles safety-sensitive workflows and may process highly sensitive personal information. Responsible, private disclosure is essential.

## Supported Versions

Security fixes are prioritised for the active `2.6.x` commercial hardening line and the current `main` branch. The frozen `v2.5.0` hackathon baseline and earlier tags are archived historical records and do not receive security patches.

| Version | Status | Supported |
|---|---|:---:|
| `2.6.2` (latest release) | Active commercial hardening | Yes |
| `main` branch | Active development | Yes |
| `2.6.0` – `2.6.1` | Superseded commercial tags | Upgrade to `2.6.2` |
| `2.5.0` (`FNB_AOTY_2026_MVP`) | Frozen hackathon baseline | No |
| `< 2.5.0` | Historical archive | No |

## Repository Security Controls

The repository enables GitHub automated supply-chain and secret protections:

- **Dependabot** weekly npm (`/web`) and Gradle (`/`) updates plus monthly GitHub Actions updates ([`.github/dependabot.yml`](.github/dependabot.yml))
- **Dependabot Security Updates** enabled
- **GitHub Secret Scanning** and **Push Protection** enabled
- **Branch Protection Rulesets** preventing deletion and non-fast-forward overwrites on `main`
- **CI Verification Matrix** running Android unit tests/builds and Web Vitest/production builds on `main`, `dev`, and `uat` ([`.github/workflows/ci.yml`](.github/workflows/ci.yml))

## Report a Vulnerability Privately

Use [GitHub private vulnerability reporting](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/security/advisories/new). **Do not open a public issue or pull request for a security vulnerability.**

If you cannot access GitHub Security Advisories, contact the maintainer directly at `thosontula@gmail.com` with subject `[SECURITY] Umkhuseli Vulnerability Report`.

Include only the minimum information needed to reproduce the problem:

- affected version, tag, commit SHA, platform, and component;
- impact and realistic threat scenario (including physical-device-access adversary context);
- reproducible steps or a minimal proof of concept using synthetic data only;
- suggested mitigation, if known;
- whether exploitation could expose identity, location, contacts, evidence, credentials, or the protected Safe Haven interface.

Do not include real survivor data or attempt testing against a person, account, device, or emergency service without explicit authorisation.

## Response Process

Maintainers aim to acknowledge complete reports within **72 hours** (and as soon as practical for critical safety-exposure issues), assess severity and exploitability, coordinate remediation, and agree on responsible disclosure timing.

Safety-critical issues that could reveal protected state, bypass consent or RLS, expose evidence, or trigger unintended emergency communications receive immediate P0 priority.

## Scope Highlights

Relevant classes of weakness include:

- facade, launcher, manifest, or rapid-exit information leakage;
- plaintext sensitive data in storage, logs, notifications, recents previews, backups, or analytics;
- authentication, authorisation, Supabase RLS, or tenant-isolation failures;
- cryptographic misuse, fail-open vault behavior, or insecure key lifecycle;
- location, contact, or evidence disclosure;
- forged, replayed, or unintended SOS requests;
- unsafe WebView, deep-link, intent, file-export, or dependency behavior.

This policy does not authorise social engineering, denial of service, physical testing against non-consenting parties, access to third-party data, or disruption of emergency and public services.
