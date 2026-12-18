import hashlib, json, shutil, subprocess, sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
up=Path(sys.argv[1]).resolve()
state=json.loads((root/'upstream-sync-state.json').read_text())
assert subprocess.check_output(['git','-C',str(up),'rev-parse','HEAD'],text=True).strip()==state['commit']
app=root/'apps/sys_monitor'
original=up/'apps/sys_monitor'
for src in original.glob('*.js'):
    if src.name != 'main.js':
        assert (app/src.name).read_bytes()==src.read_bytes(), src.name
assert {p.name for p in app.glob('*.js')}=={p.name for p in original.glob('*.js')} | {'cpu-log.js'}
# Retain the upstream process-control, network, and file-write guard.
# Allow only the logger's three app-private, fixed-name persistence operations.
test=up/'kit/tools/test_sys_monitor.js'
guard=test.read_text()
needle="files.forEach((f) => FORBIDDEN.forEach"
idx=guard.index(needle)
guard=guard[:idx]+guard[idx:].replace("test(code(f))","test(guardedCode(f))",1)
guard=guard.replace(needle, '''const guardedCode = (f) => {
        let s = code(f);
        if (f === 'cpu-log.js') {
            assert(s.includes("const FILE = 'cpu-log.jsonl';"));
            assert(s.includes('const target = path.join(dir, FILE);'));
            assert(s.includes("const tmp = target + '.' + process.pid + '.' + Date.now() + '.tmp';"));
            const approved = ["fs.writeFile(tmp, data, { mode: 0o600, flag: 'wx' },",
                'fs.rename(tmp, target,', 'fs.unlink(tmp,'];
            approved.forEach((operation) => {
                assert.strictEqual(s.split(operation).length, 2, operation);
                s = s.replace(operation, 'appPrivateSave(');
            });
        }
        return s;
    };
    '''+needle,1)
guard=guard.replace('procs|sample))','procs|sample|cpu-log))').replace("['main.js', 'procs.js', 'sample.js']", "['cpu-log.js', 'main.js', 'procs.js', 'sample.js']")
test.write_text(guard)
layout=up/'kit/tools/test_sys_monitor_layout.js'
layout_src=layout.read_text().replace('a.tab(2)', 'a.tab(3)').replace('a.tab(1)', 'a.tab(2)')
needle="    await a.tab(2); a.look('processor');"
assert layout_src.count(needle)==1
layout.write_text(layout_src.replace(needle, "    await a.tab(1); a.look('CPU Log');\n"+needle))

spec=json.loads((app/'app.json').read_text())
expected=json.loads((original/'app.json').read_text())
assert expected['version']==state['upstreamVersion']
expected['title']='M_System'
expected['screens'][0]['title']='M_System'
expected['version']=state['version']
assert spec==expected and spec['id']=='sys_monitor'
assert hashlib.sha256((app/'icon.png').read_bytes()).hexdigest()==state['iconSha256']
for f in ('LICENSE','LICENSE.MIT','mgu-repo.json'):
    assert (root/f).read_bytes()==(up/f).read_bytes(), f
shutil.copytree(app, original, dirs_exist_ok=True)
# The upstream builder requires a proprietary SDK, which must not be redistributed.
# Skip only its two copy operations and remove the empty SDK directory.
builder=up/'kit/tools/build.py'
s=builder.read_text()
old="    shutil.copy(os.path.join(SDK, 'index.js'), os.path.join(src, 'node_modules', 'oap-sdk', 'index.js'))\n    shutil.copy(os.path.join(SDK, 'package.json'), os.path.join(src, 'node_modules', 'oap-sdk', 'package.json'))"
assert s.count(old)==1, 'Builder changed; manual review required'
builder.write_text(s.replace(old,"    shutil.rmtree(os.path.join(src, 'node_modules'))"))
