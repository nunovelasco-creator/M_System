# M_System

<!-- M-PROJECT-UPDATE:BEGIN -->
<img src="apps/sys_monitor/icon.png" alt="M_System launcher icon" width="144" />

## Latest project update — 2026-12-18

Version 1.0.13 adds bounded CPU capture for the diagnostic CPU Log tab. M_STORE references the original qualified 1.0.13 archive in both tracked channels. The approved icon is retained; the later upstream qualification failure is separate from the already published package.

[Approved HD icon master](https://github.com/nunovelasco-creator/M_STORE/blob/main/branding/hd-352/M_System.png) · [Source history](https://github.com/nunovelasco-creator/M_System/commits/main) · [Releases](https://github.com/nunovelasco-creator/M_System/releases)
<!-- M-PROJECT-UPDATE:END -->


<!-- M-DISTRIBUTION:BEGIN -->
## M_STORE distribution

**Status checked on 2026-12-18:** **M_System 1.0.13** is present in the central catalog (installation ID `sys_monitor`). Available — physical validation pending. The central package version may differ from the source release; catalog inclusion does not itself establish physical validation.

[Current catalog](https://github.com/nunovelasco-creator/M_STORE/blob/main/catalog.json) · [Sync status](https://github.com/nunovelasco-creator/M_STORE/blob/main/status.json) · [Integration policy](https://github.com/nunovelasco-creator/M_STORE/blob/main/UPSTREAM_POLICY.md)

The live catalog takes precedence over this dated snapshot.
<!-- M-DISTRIBUTION:END -->

<!-- M-UPSTREAM-DOCS:BEGIN -->
## M_System — adaptation of the original project

**Upstream:** [hexlay/idrive7-system-monitor](https://github.com/hexlay/idrive7-system-monitor) · [recorded candidate baseline 145ca1f72b1e](https://github.com/hexlay/idrive7-system-monitor/commit/145ca1f72b1e3e13ea9b2fb33ab3300700378077)

**M-specific changes:** Custom name and icon; original layout, logic and functions preserved.

**Installing the M edition:** [M_STORE](https://github.com/nunovelasco-creator/M_STORE#current-status). Do not install the original edition with the same ID at the same time.

### Original description and screenshots

> Original screenshots and instructions describe the upstream project; they do not establish identical M layouts or physical validation.

- See the original README for full descriptions, installation instructions and screenshots.

[Full original documentation and instructions](docs/upstream/README.md) · [Original license](docs/upstream/LICENSE.original)

<!-- M-UPSTREAM-DOCS:END -->

<!-- M-DOCS:BEGIN -->
## Current status

> Automatically generated from source, releases and catalog. This does not imply physical MGU validation. The descriptive sections below preserve project history.

- **Latest change on main:** [d6155fe2](https://github.com/nunovelasco-creator/M_System/commit/d6155fe22a37e76f4a3fe4afdbfe1bc7714b6c9b) — 2026-12-18
- **Code and history:** [Commits](https://github.com/nunovelasco-creator/M_System/commits/main) · [Releases](https://github.com/nunovelasco-creator/M_System/releases) · [Tests / Actions](https://github.com/nunovelasco-creator/M_System/actions)
- **Recorded upstream baseline:** [145ca1f7](https://github.com/hexlay/idrive7-system-monitor/commit/145ca1f72b1e3e13ea9b2fb33ab3300700378077)

### Source versions

| Component | Version | Source |
|---|---|---|
| M&#95;System | 1.0.13 | [Manifest](https://github.com/nunovelasco-creator/M_System/blob/main/apps/sys_monitor/app.json) |

### Recent releases

- [v1.0.13](https://github.com/nunovelasco-creator/M_System/releases/tag/v1.0.13) — 2026-12-18
- [v1.0.12](https://github.com/nunovelasco-creator/M_System/releases/tag/v1.0.12) — 2026-12-17
- [v1.0.11](https://github.com/nunovelasco-creator/M_System/releases/tag/v1.0.11) — 2026-12-17
- [Installation catalog](https://github.com/nunovelasco-creator/M_System/releases/tag/catalog)
- [See versions actually available in M_STORE](https://github.com/nunovelasco-creator/M_STORE#current-status)

### Recent changes

- [d6155fe2](https://github.com/nunovelasco-creator/M_System/commit/d6155fe22a37e76f4a3fe4afdbfe1bc7714b6c9b) · 2026-12-18 — docs: refresh project status and show approved app artwork
- [0b048c96](https://github.com/nunovelasco-creator/M_System/commit/0b048c96ae56d87e47405ca06e8682fdd96b57f5) · 2026-12-18 — Add bounded CPU capture for the M&#95;System diagnostic tab
- [bb90c1e2](https://github.com/nunovelasco-creator/M_System/commit/bb90c1e21be9af48632f40275b2c754ca026ae62) · 2026-12-17 — Qualify approved HD icon as new immutable 1.0.12 package
- [6808d77c](https://github.com/nunovelasco-creator/M_System/commit/6808d77c76298fec94d8fb8e560fd6fd2b29a262) · 2026-12-17 — Integrate approved M&#95;STORE HD 352px launcher icon
- [3773cc73](https://github.com/nunovelasco-creator/M_System/commit/3773cc73c8678b94c2b154f1c3762ef287fb6fbf) · 2026-12-17 — Publish immutable experimental System Monitor release after existing qualification gates
- [2572b83c](https://github.com/nunovelasco-creator/M_System/commit/2572b83c371665433e45a089b704f84308752593) · 2026-12-17 — Apply approved premium launcher icon &#40;1.0.11&#41;
- [f6039d8c](https://github.com/nunovelasco-creator/M_System/commit/f6039d8c4ca2d785184fe6faf30aebc4116ca231) · 2026-12-17 — docs: mirror original application documentation
- [ceff553b](https://github.com/nunovelasco-creator/M_System/commit/ceff553be32888d0e39efd310be8f0239c04e3fb) · 2026-12-17 — Integrate pinned System Monitor source, approved M&#95;System branding and gated candidate tests

<!-- M-DOCS:END -->

Independent BMW iDrive 7 System Monitor adaptation of [hexlay/idrive7-system-monitor](https://github.com/hexlay/idrive7-system-monitor), pinned to [145ca1f72b1e](https://github.com/hexlay/idrive7-system-monitor/commit/145ca1f72b1e3e13ea9b2fb33ab3300700378077). Original version 1.0.9; local candidate 1.0.10. Only app name and owner-approved icon are changed; original application logic and installation ID `sys_monitor` are retained.

**Distribution:** See the current catalog status above; 1.0.13 is the published CPU Log edition. [M_STORE](https://github.com/nunovelasco-creator/M_STORE) is the intended distribution channel.

Read-only CPU, memory, process and temperature monitoring of the head unit. Requires the original renderer and input gate (minimum idrive7-renderd 2.1.7 and mgu-inputgate 1.0.0). Temperature visibility depends on kernel sensor access. No vehicle diagnostics or process control. The original foreground-only behavior is retained.

[Original instructions and screenshots](docs/upstream/README.md) · [Upstream source and build kit](https://github.com/hexlay/idrive7-system-monitor/tree/145ca1f72b1e3e13ea9b2fb33ab3300700378077) · [Integration policy](https://github.com/nunovelasco-creator/M_STORE/blob/main/UPSTREAM_POLICY.md)

GPL-3.0-or-later; original MIT notices retained in LICENSE.MIT. Original credits: hexlay, cauliflowermossgrape and contributors; MGU Store by Robert Nisipeanu. Not affiliated with BMW AG.

The scheduled qualification checks every 12 hours. Changed upstream code is reported as requiring integration review until the automatic merge and release path is qualified. No proprietary SDK is distributed. Physical MGU validation remains outstanding.

## CPU Log (candidate 1.0.13)

The **CPU Log** tab sits between **Overview** and **Processor**. Start recording
while parked, return to the BMW menu, and stop after parking. Capture also stops
automatically after five minutes or at its 8 MiB limit. One local report,
`cpu-log.jsonl`, replaces the previous saved capture in the app's data directory.

Each sample includes aggregate CPU, per-core busy time, and every readable
process (PID, Linux task name, and percentage of total capacity across all
cores). It also includes denied or vanished entries, and the difference between
busy CPU and measured process CPU. That difference is not itself a process:
kernel accounting, interrupts, unavailable or short-lived processes and
sampling skew can contribute. A null value means no comparable reading.
Foreground/background records the app screen state, not vehicle movement.
There is no location, command line, network upload, or process control.
