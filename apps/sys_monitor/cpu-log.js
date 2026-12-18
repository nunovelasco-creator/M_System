'use strict';

const fs = require('fs');
const path = require('path');
const { parseCpu, parseStat, cpuShare, AppNames } = require('./procs');
const FILE = 'cpu-log.jsonl';
const INTERVAL = 1000;
const DURATION = 300000;
const LIMIT = 8 * 1024 * 1024;
const nowMs = () => { const t = process.hrtime(); return t[0] * 1000 + t[1] / 1e6; };
const rounded = (n) => Math.round(n * 1000) / 1000;

function cpuFields(text) {
    return text.split('\n').filter((s) => /^cpu\d*\s/.test(s)).map((s) => s.trim().split(/\s+/));
}

class CpuReader {
    constructor(root, names) {
        this.root = root || '/proc';
        this.prev = null;
        this.names = names ? new AppNames(names) : null;
        this.namesAt = -Infinity;
    }
    read(at, foreground) {
        const raw = fs.readFileSync(path.join(this.root, 'stat'), 'utf8');
        const cpu = parseCpu(raw);
        if (!cpu) throw new Error('CPU counters are unavailable');
        const fields = cpuFields(raw);
        if (this.names && at - this.namesAt >= 30000) {
            this.namesAt = at;
            this.names.refresh();
        }
        const before = this.prev, tasks = new Map(), processes = [];
        const delta = before ? cpu.total - before.cpu.total : 0;
        let denied = 0, vanished = 0, other = 0, sum = 0;
        const pids = fs.readdirSync(this.root).filter((s) => /^\d+$/.test(s)).map(Number);
        for (const pid of pids) {
            let line;
            try { line = fs.readFileSync(path.join(this.root, String(pid), 'stat'), 'utf8'); }
            catch (e) {
                if (e.code === 'EACCES' || e.code === 'EPERM') denied++;
                else if (e.code === 'ENOENT' || e.code === 'ESRCH') vanished++;
                else other++;
                continue;
            }
            const st = parseStat(line), left = line.indexOf('('), right = line.lastIndexOf(')');
            if (!st || st.start == null || left < 0 || right <= left) { other++; continue; }
            const prior = before && before.tasks.get(pid);
            const tick = prior && prior.start === st.start ? st.ticks - prior.ticks : -1;
            const pct = delta > 0 && tick >= 0 ? 100 * tick / delta : null;
            if (pct != null) sum += pct;
            const comm = line.slice(left + 1, right);
            const same = prior && prior.start === st.start;
            st.uid = same ? prior.uid : null;
            // For interpreters, a UID can resolve an iDrive app without logging arguments.
            if (this.names && st.uid == null && /^(node|nodejs|python[0-9.]*)$/.test(comm)) {
                try {
                    const status = fs.readFileSync(path.join(this.root, String(pid), 'status'), 'utf8');
                    const uid = /^Uid:\s+(\d+)/m.exec(status);
                    if (uid) st.uid = Number(uid[1]);
                } catch (e) { /* task ended or its status is not readable */ }
            }
            const app = this.names && st.uid != null ? this.names.get(st.uid) : null;
            tasks.set(pid, st);
            processes.push([pid, comm, pct == null ? null : rounded(pct), app ? app.name : null]);
        }
        this.prev = { at, cpu, fields, tasks };
        const share = delta > 0 ? cpuShare(before.cpu, cpu) : null;
        const parts = share ? Object.keys(share).reduce((out, k) => { out[k] = rounded(share[k]); return out; }, {}) : null;
        if (parts) {
            // Fields 5-8 of /proc/stat (offset by the CPU label).
            ['iowait', 'irq', 'softirq', 'steal'].forEach((key, i) => {
                parts[key] = rounded(100 * Math.max(0, (Number(fields[0][i + 5]) || 0) - (Number(before.fields[0][i + 5]) || 0)) / delta);
            });
            parts.attributed = rounded(sum);
            parts.busyMinusAttributed = rounded(share.busy - sum);
        }
        return {
            type: 'sample', elapsedMs: Math.round(at), intervalMs: before ? Math.round(at - before.at) : null,
            foreground: !!foreground, cpu: parts,
            cores: fields.slice(1).map((f, index) => {
                const prevIndex = before ? before.fields.findIndex((p) => p[0] === f[0]) - 1 : -1;
                const c = prevIndex >= 0 ? cpuShare(before.cpu.cores[prevIndex], cpu.cores[index]) : null;
                return [f[0], c ? rounded(c.busy) : null];
            }),
            listed: pids.length, denied, vanished, other, processes,
        };
    }
}

// One write per completed session, to a fixed file in this app's data directory.
// Open and rename an exclusive mode-0600 temporary file; do not follow a pre-existing temp symlink.
function saveLog(dir, records, last) {
    const target = path.join(dir, FILE);
    const tmp = target + '.' + process.pid + '.' + Date.now() + '.tmp';
    const data = records.join('\n') + '\n' + JSON.stringify(last) + '\n';
    return new Promise((resolve, reject) => {
        fs.writeFile(tmp, data, { mode: 0o600, flag: 'wx' }, (writeErr) => {
            if (writeErr) return reject(writeErr);
            fs.rename(tmp, target, (renameErr) => {
                if (!renameErr) return resolve();
                fs.unlink(tmp, () => reject(renameErr));
            });
        });
    });
}

class CpuLog {
    constructor(options) {
        this.dir = options.dir;
        this.read = options.read || (() => new CpuReader());
        this.now = options.now || nowMs;
        this.clock = options.clock || Date.now;
        this.defer = options.defer || setTimeout;
        this.cancel = options.cancel || clearTimeout;
        this.save = options.save || saveLog;
        this.duration = options.duration || DURATION;
        this.limit = options.limit || LIMIT;
        this.changed = options.changed || (() => {});
        this.foreground = false;
        this.state = 'ready';
        this.count = 0;
        this.latest = null;
    }
    start() {
        if (this.state === 'recording' || this.state === 'saving' || this.state === 'save failed') return;
        this.reader = this.read();
        this.started = this.now();
        this.lines = [JSON.stringify({ type: 'header', schema: 1, startedAt: new Date(this.clock()).toISOString(),
            intervalMs: INTERVAL, processColumns: ['pid', 'comm', 'pctOfAllCores', 'app'], nullMeans: 'no comparable reading' })];
        this.bytes = Buffer.byteLength(this.lines[0]) + 1;
        this.count = 0;
        this.latest = null;
        this.state = 'recording';
        this.tick();
    }
    tick() {
        if (this.state !== 'recording') return;
        const elapsed = this.now() - this.started;
        let row;
        try { row = this.reader.read(elapsed, this.foreground); }
        catch (e) {
            row = { type: 'unavailable', elapsedMs: Math.round(elapsed), error: String(e.code || 'read-failed') };
            // Do not attribute work across gaps to a one-second interval.
            this.reader = this.read();
        }
        const line = JSON.stringify(row);
        const size = Buffer.byteLength(line) + 1;
        if (this.bytes + size + 512 > this.limit) { this.stop('size limit'); return; }
        this.lines.push(line);
        this.bytes += size;
        this.count++;
        this.latest = row;
        if (elapsed >= this.duration) { this.stop('time limit'); return; }
        // Never replay missed timer ticks: keep the actual duration of each interval in the log.
        const next = Math.min(this.duration, (Math.floor(elapsed / INTERVAL) + 1) * INTERVAL);
        this.timer = this.defer(() => this.tick(), Math.max(1, next - (this.now() - this.started)));
        this.changed();
    }
    stop(reason) {
        if (this.state !== 'recording' && this.state !== 'save failed') return Promise.resolve(false);
        if (this.state === 'recording') {
            this.cancel(this.timer);
            this.end = { type: 'end', reason: reason || 'manual', samples: this.count, elapsedMs: Math.round(this.now() - this.started) };
            this.reader = null;
        }
        this.state = 'saving';
        this.changed();
        return this.save(this.dir, this.lines, this.end).then(() => {
            this.state = 'saved';
            this.lines = null;
            this.changed();
            return true;
        }, () => {
            this.state = 'save failed';
            this.changed();
            return false;
        });
    }
}
module.exports = { CpuReader, CpuLog, saveLog, FILE };
