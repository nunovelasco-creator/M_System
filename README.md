# M_System

![M_System icon](apps/sys_monitor/icon.png)

Independent BMW iDrive 7 System Monitor adaptation of [hexlay/idrive7-system-monitor](https://github.com/hexlay/idrive7-system-monitor), pinned to [145ca1f72b1e](https://github.com/hexlay/idrive7-system-monitor/commit/145ca1f72b1e3e13ea9b2fb33ab3300700378077). Original version 1.0.9; local candidate 1.0.10. Only app name and owner-approved icon are changed; original application logic and installation ID `sys_monitor` are retained.

**Distribution:** candidate qualification pending. No installable M_System release is claimed. [M_STORE](https://github.com/nunovelasco-creator/M_STORE) is the intended distribution channel.

Read-only CPU, memory, process and temperature monitoring of the head unit. Requires the original renderer and input gate (minimum idrive7-renderd 2.1.7 and mgu-inputgate 1.0.0). Temperature visibility depends on kernel sensor access. No vehicle diagnostics or process control. The original foreground-only behavior is retained.

[Original instructions and screenshots](docs/upstream/README.md) · [Upstream source and build kit](https://github.com/hexlay/idrive7-system-monitor/tree/145ca1f72b1e3e13ea9b2fb33ab3300700378077) · [Integration policy](https://github.com/nunovelasco-creator/M_STORE/blob/main/UPSTREAM_POLICY.md)

GPL-3.0-or-later; original MIT notices retained in LICENSE.MIT. Original credits: hexlay, cauliflowermossgrape and contributors; MGU Store by Robert Nisipeanu. Not affiliated with BMW AG.

The scheduled qualification checks every 12 hours. Changed upstream code is reported as requiring integration review until the automatic merge and release path is qualified. No proprietary SDK is distributed. Physical MGU validation remains outstanding.
