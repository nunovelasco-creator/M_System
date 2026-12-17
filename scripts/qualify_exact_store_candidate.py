"""Verify the exact M_System candidate package and reuse only existing pinned Store runtimes."""
import hashlib,json,tarfile,sys,urllib.request
from pathlib import Path,PurePosixPath
C=Path('candidate')
p=C/'sys_monitor@1.0.10.tgz'
e=json.loads((C/'evidence.json').read_text())
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert e['version']=='1.0.10' and e['upstream']=='145ca1f72b1e3e13ea9b2fb33ab3300700378077'
assert sha(p)==e['packageSha256'] and sha(C/'sys_monitor.png')==e['iconSha256']
required=json.loads(Path('mgu-repo.json').read_text())['apps']['requires']
assert required=={'idrive7-renderd':'2.1.7','mgu-inputgate':'1.0.0'}
runtimes={'idrive7-renderd':('2.1.19','df45c615bd171bb11c6645219da8ab4d279f0a325f1b97f271dc31a59cd80aa6',94253),
'mgu-inputgate':('1.2.2','9a0d04a90740ee5b57a8082920c26c6a3be99b2f593db5fd8b391f4d192dcc89',8667),
'mgu-deploy':('0.8.47','94cce696a2a5fc1971d9e420e44bc67cd91e04c36db7adc34391dbf2d53cfd82',230598)}
for cid,(v,digest,size) in runtimes.items():
    u=f'https://github.com/nunovelasco-creator/M_STORE/releases/download/packages-a9cce355599264337d0b/{cid}%40{v}.tgz'
    with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'M_System qualification'}),timeout=45) as r:
        data=r.read(size+1)
    assert len(data)==size and hashlib.sha256(data).hexdigest()==digest,cid
root=Path(sys.argv[1]).resolve()
files=[]
with tarfile.open(p) as t:
    assert not any('oap-sdk' in n for n in t.getnames())
    m=json.load(t.extractfile('package/package.json'))
    assert (m['name'],m['version'],m['license'])==('sys_monitor','1.0.10','GPL-3.0-or-later')
    assert t.extractfile('package/rhmiData/variantGroups/Common/images/sys_monitor_icon.png').read()==(C/'sys_monitor.png').read_bytes()
    for member in t:
        n=PurePosixPath(member.name)
        if n.parts[:2]!=('package','javascript') or n.suffix!='.js': continue
        assert member.isfile() and '..' not in n.parts
        rel=n.parts[2:]
        dest=root.joinpath('kit','runtime',*rel[1:]) if rel[0]=='kit' else root.joinpath('apps','sys_monitor',*(['main.js'] if rel==('app.js',) else rel))
        assert dest.resolve().is_relative_to(root) and not dest.is_symlink()
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_bytes(t.extractfile(member).read())
        files.append(str(dest.relative_to(root)))
    assert 'apps/sys_monitor/main.js' in files and any(n.startswith('kit/runtime/') for n in files)
Path('exact-system-evidence.json').write_text(json.dumps({'candidate_run':50059939419,'candidate_source_sha':'ceff553be32888d0e39efd310be8f0239c04e3fb','package_sha256':sha(p),'version':'1.0.10','declared_requirements':required,'runtime_versions_and_hashes':runtimes,'packaged_js_files':files,'native_runtime_execution':'not tested','physical_MGU_validation':'pending','publishable':False},indent=2)+'\n')
print('Exact candidate bytes and existing Store runtime bytes verified.')
