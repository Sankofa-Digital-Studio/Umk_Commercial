# Umkhuseli: The Protector — Commercial Delivery Board & Roadmap

> **Authoritative Live Board**: [GitHub Project #7 — Umk Commercial Delivery Roadmap](https://github.com/orgs/Sankofa-Digital-Studio/projects/7)  
> **Delivery Plan & Workflow Rules**: [Issue #41](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/41)  
> **Current Version**: `v2.6.2` (`M1 — v2.6.x Commercial hardening` | Disposition: `Hold` pending UAT & legacy gates)

This file summarizes the delivery board structure and links to the live GitHub Project. Do not treat static markdown tables as a substitute for the live board on GitHub.

---

## 1. Workflow Columns & Entry/Exit Rules (from Issue `#41`)

| Column | Entry / Exit Rule |
|---|---|
| **Backlog** | Captured with scope, provisional priority (`P0`–`P2`), and Fibonacci effort (`3`, `5`, `8`). |
| **Ready** | Acceptance criteria clear, dependencies resolved, owner and estimate confirmed. |
| **In progress** | Assigned owner has started implementation; working branch/PR linked. |
| **In review** | PR open with automated CI checks green and commit-level verification evidence attached. |
| **QA / UAT** | Code review approved; physical-device, offline, permission-denied, and failure scenarios under validation. |
| **Blocked** | Blocking issue or external partner decision linked with explicit next action. |
| **Done** | Acceptance criteria verified, evidence recorded, code merged or discovery decision accepted. |

---

## 2. Current Delivery Snapshot (`v2.6.2`)

```mermaid
flowchart TB
    subgraph DONE["Delivered Baseline (v2.5.0 – v2.6.2)"]
        D1["v2.5.0: Frozen FNB AOTY 5-Feature MVP"]
        D2["v2.6.0: 4 Chameleon Facades (#1–#7)"]
        D3["v2.6.1: TCC Interactive Clinical Modal"]
        D4["v2.6.2: Android Doze SOS (#44), Live Onboarding (#69), Web Hardening (#75, #76)"]
    end

    subgraph M1["Active — M1: Commercial Hardening & UAT"]
        G1["#51 Legacy Gate (#45–#50)"]
        G2["#8 Commercial Assurance (#18–#21, #42)"]
        G3["UAT Candidate & Provenance (#77–#81)"]
    end

    subgraph NEXT["Gated Commercial Horizons (M2 – M4)"]
        H1["M2: Enterprise C2 (#9), Safe Journey (#10), Audio Sentry (#11), Carrier USSD (#12)"]
        H2["M3: OPRF Pairing (#13), Responders (#14), P2P Relay (#15), Forum (#16)"]
        H3["M4: DOJ&CD Court E-Filing (#17)"]
    end

    DONE --> M1
    M1 -->|"Closes #51 & M1 gates"| NEXT
```

---

## 3. Multi-Platform Deployment & Disguise Matrix (`v2.6.2`)

| Platform | Deployment Mode | Facade Identity | Notes |
|---|---|---|---|
| **Web PWA (Vercel)** | `https://ishekomberera.vercel.app/?face=1` | *PowerCalc SA* | Municipal prepaid electricity & tariff calculator; zero app-store install trace |
| **Web PWA (Vercel)** | `https://ishekomberera.vercel.app/?face=2` | *Coco Bongo Beats* | South African music player decoy (`8422`) |
| **Web PWA (Vercel)** | `https://ishekomberera.vercel.app/?face=3` | *Daily Verse SA / GraceShare* | Multilingual devotional decoy (`8423`) |
| **Web PWA (Vercel)** | `https://ishekomberera.vercel.app/?face=4` | *Ipkiss Launcher* | Minimalist Android-style launcher & dialpad (`8424`, `*#8426#`, `*#9999#`) |
| **Native Android APK** | Release (`PowerCalc SA`) & Isolated UAT Simulation | *PowerCalc SA* / Launcher | Kotlin/Compose API 24–36; single release launcher entry tracked in `#79`; simulation package tracked in `#77` |

---

## 4. Historical Hackathon Mentor Feedback Alignment (Preserved Reference)

The commercial hardening principles in `M1` continue to enforce five foundational safety guardrails originally surfaced during FNB AOTY 2026 mentor review:

1. **Focused Core Reliability**: Harden core camouflage, vault, SOS, court preparation, and offline TCC flows before enabling enterprise pilots (`#51` gates `M2`–`M4`).
2. **Discreet Entry vs Overt Panic Apps**: Avoid branded GBV icons/manifests on monitored devices (`#79`, `bf5d47b`).
3. **Honest Anti-Surveillance Boundaries**: Never claim hidden UI erases OS/network forensic traces; document incognito Web PWA trade-offs clearly (`README.md`, `SECURITY.md`).
4. **Honest Evidentiary Boundaries**: SHA-256 hash chaining supports corroboration under ECTA Section 15 but does not guarantee judicial admissibility (`#46`).
5. **Honest Emergency Status**: Never display unverified delivery or active-beacon claims without verified state (`#76`, `#80`).

For detailed historical Sprint 1–6 metrics from the `v2.5.0` hackathon submission, see [`docs/KANBAN_BOARD_FINAL_MVP.md`](docs/KANBAN_BOARD_FINAL_MVP.md).
