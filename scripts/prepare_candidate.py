import hashlib, json, shutil, subprocess, sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
up=Path(sys.argv[1]).resolve()
state=json.loads((root/'upstream-sync-state.json').read_text())
assert subprocess.check_output(['git','-C',str(up),'rev-parse','HEAD'],text=True).strip()==state['commit']
app=root/'apps/sys_monitor'
original=up/'apps/sys_monitor'
for src in original.glob('*.js'):
    assert (app/src.name).read_bytes()==src.read_bytes(), src.name
assert {p.name for p in app.glob('*.js')}=={p.name for p in original.glob('*.js')}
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
