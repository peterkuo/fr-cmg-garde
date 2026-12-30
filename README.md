# CMG 2026 & Crèche PSU (`fr-cmg-garde`)

Local, zero-tracking, exact euro-cent BigInt calculator for **France 2026 Reformed CMG** (*Complément de libre choix du mode de garde*, post-Sept 2025 reform per CSS Art. D. 531-17 / D. 531-18 & Instruction `DSS/2B/2026/46`), **50% Childcare Tax Credits** (CGI Art. 200 quater B & Art. 199 sexdecies), and **CNAF 2026 Crèche PSU** side-by-side comparison.

## Features
- **Dual 2026 CMG RuleSets**: `fr-cmg-2026-q1` (`2026-01-01`–`2026-03-31`) and `fr-cmg-2026-apr` (`2026-04-01`–`2026-12-31`).
- **Separate Statutory Floors**: CMG monthly resource floor `€821.00` (Apr 2026) / `€815.00` (Q1 2026) vs Crèche PSU floor `€814.62`; shared ceiling `€8,500.00`.
- **Separate `CMG rémunération` + `CMG cotisations`**: Licensed childminder (*assistante maternelle*, 100% social contributions covered up to `€8.09/h`, pro-rated above cap) vs in-home nanny (*garde à domicile*, 50% social contributions capped at `€524/mo` `< 3y`, `€263/mo` `3–5y`, `€0` `6–11y`).
- **Multi-AEEH Tier Shift, Single-Parent Age 6–11 Extension, Jan-1 Age-6 Rule & Shared Custody**: Full support for integer AEEH child count (`−1` effort tier per AEEH child), single-parent CMG extension up to age 12, CGI Art. 200 quater B Jan-1 age-6 check, and Art. 199 sexdecies `+€1,500` / `+€750` caps.
- **Privacy-First**: 100% client-side, strict opt-in local storage (zero writes by default), clean URL sharing without private data unless explicitly opted in, and standalone offline HTML download.

## Documentation
- [LAW-SPEC.md](docs/LAW-SPEC.md) — Verified 2026 statutory specification & official sources.
- [HANDOFF.md](docs/HANDOFF.md) — Current build & verification handoff.
- [KNOWLEDGE.md](docs/KNOWLEDGE.md) — Project decisions & technical notes.
