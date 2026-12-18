'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { CpuReader, CpuLog, saveLog, FILE } = require('../apps/sys_monitor/cpu-log');

async function run() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sys-monitor-cpu-'));
    const stat = (p, comm, ticks, start) => {
        const f = Array(30).fill(0);
        f[0] = 'S'; f[11] = ticks; f[19] = start;
        fs.writeFileSync(path.join(dir, String(p), 'stat'), p + ' (' + comm + ') ' + f.join(' ') + '\n');
    };
    const cpu = (a, b) => fs.writeFileSync(path.join(dir, 'stat'),
        'cpu ' + a + ' 0 0 ' + b + ' 0 0 0 0\ncpu0 ' + a + ' 0 0 ' + b + ' 0 0 0 0\n');
    try {
        for (let p = 1; p <= 21; p++) {
            fs.mkdirSync(path.join(dir, String(p)));
            stat(p, p === 1 ? 'weird (name)' : 'process', 10, 1);
        }
        fs.mkdirSync(path.join(dir, '22'));
        cpu(100, 100);
        const reader = new CpuReader(dir);
        assert.strictEqual(reader.read(0, true).cpu, null);
        cpu(170, 130);
        stat(1, 'weird (name)', 20, 1);
        stat(2, 'reused', 40000, 2);
        const second = reader.read(1200, false);
        assert.deepStrictEqual(second.processes.find((p) => p[0] === 1), [1, 'weird (name)', 10, null]);
        assert.deepStrictEqual(second.processes.find((p) => p[0] === 2), [2, 'reused', null, null]);
        assert.strictEqual(second.processes.length, 21);
        assert.strictEqual(second.listed, 22);
        assert.strictEqual(second.vanished, 1);
        assert.strictEqual(second.cpu.busy, 70);
        assert.strictEqual(second.cpu.attributed, 10);
        assert.strictEqual(second.cpu.busyMinusAttributed, 60);
        assert.deepStrictEqual(second.cores, [['cpu0', 70]]);
        assert.strictEqual(second.intervalMs, 1200);

        let now = 0, pending, log;
        log = new CpuLog({ dir, now: () => now, duration: 2000, read: () => new CpuReader(dir),
            defer: (fn, delay) => { pending = { fn, delay }; return 1; }, cancel: () => {},
            save: (d, records, last) => saveLog(d, records, last) });
        log.foreground = true;
        log.start();
        assert.strictEqual(pending.delay, 1000);
        log.foreground = false; // Returning to the BMW menu must not cancel collection.
        now = 1400; pending.fn();
        assert.strictEqual(pending.delay, 600);
        assert.strictEqual(log.latest.foreground, false);
        assert.strictEqual(log.latest.processes.length, 21);
        now = 2000; pending.fn();
        for (let tries = 0; log.state === 'saving' && tries < 100; tries++) {
            await new Promise((resolve) => setTimeout(resolve, 10));
        }
        assert.strictEqual(log.state, 'saved');
        const file = path.join(dir, FILE);
        const rows = fs.readFileSync(file, 'utf8').trim().split('\n').map((s) => JSON.parse(s));
        assert.deepStrictEqual(rows.map((r) => r.type), ['header', 'sample', 'sample', 'sample', 'end']);
        assert.deepStrictEqual(rows.slice(1, 4).map((r) => r.foreground), [true, false, false]);
        assert.strictEqual(rows[4].reason, 'time limit');
        assert.strictEqual(fs.statSync(file).mode & 0o777, 0o600);

        let saves = 0;
        const retry = new CpuLog({ dir, defer: () => 1, cancel: () => {},
            read: () => new CpuReader(dir), save: () => ++saves === 1 ? Promise.reject(new Error('disk')) : Promise.resolve() });
        retry.start();
        assert.strictEqual(await retry.stop(), false);
        assert.strictEqual(retry.state, 'save failed');
        assert.strictEqual(await retry.stop(), true);
        assert.strictEqual(retry.state, 'saved');
        console.log('CPU log: complete process list, CPU accounting, background capture, save and retry passed');
    } finally {
        const remove = (root) => {
            for (const n of fs.readdirSync(root)) {
                const f = path.join(root, n);
                if (fs.lstatSync(f).isDirectory()) remove(f); else fs.unlinkSync(f);
            }
            fs.rmdirSync(root);
        };
        remove(dir);
    }
}
run().catch((e) => { console.error(e); process.exitCode = 1; });
