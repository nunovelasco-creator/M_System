import hashlib, json, shutil, sys, tarfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
up=Path(sys.argv[1]).resolve()
spec=json.loads((root/'apps/sys_monitor/app.json').read_text())
v=spec['version']
pkg=up/'dist'/f'sys_monitor@{v}.tgz'
icon=root/'apps/sys_monitor/icon.png'
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
with tarfile.open(pkg,'r:gz') as t:
    names=t.getnames()
    assert not any('oap-sdk' in n for n in names)
    assert t.extractfile('package/LICENSE').read()==(root/'LICENSE').read_bytes()
    assert t.extractfile('package/LICENSE.MIT').read()==(root/'LICENSE.MIT').read_bytes()
    m=json.load(t.extractfile('package/package.json'))
    assert (m['name'],m['version'],m['license'])==('sys_monitor',v,'GPL-3.0-or-later')
    runtime=json.load(t.extractfile('package/javascript/kit/app-spec.json'))
    assert runtime['title']=='M_System' and runtime['screens'][0]['title']=='M_System'
    assert t.extractfile('package/rhmiData/variantGroups/Common/images/sys_monitor_icon.png').read()==icon.read_bytes()
    for src in (root/'apps/sys_monitor').glob('*.js'):
        name='app.js' if src.name=='main.js' else src.name
        assert t.extractfile('package/javascript/'+name).read()==src.read_bytes(), name
out=root/'qualification'
out.mkdir(exist_ok=True)
shutil.copyfile(pkg,out/pkg.name)
shutil.copyfile(icon,out/'sys_monitor.png')
(out/'evidence.json').write_text(json.dumps({'version':v,'upstream':json.loads((root/'upstream-sync-state.json').read_text())['commit'],'packageSha256':sha(pkg),'iconSha256':sha(icon),'physicalMGUValidated':False,'publicationApproved':False},indent=2))
