import json,os
from pathlib import Path
PROJECT=Path(__file__).resolve().parents[1]
def originals_root():
    configured=os.environ.get('TSYMBALOV_ORIGINALS_ROOT')
    if not configured:
        configured=json.loads((PROJECT/'archive-config.json').read_text(encoding='utf-8-sig'))['originalsRoot']
    result=Path(configured)
    if not result.is_dir():raise RuntimeError(f'Original photo archive unavailable: {result}. Do not run historical processing scripts.')
    return result
def project_path(value):
    p=Path(value)
    return originals_root().joinpath(*p.parts[1:]) if p.parts and p.parts[0]=='originals' else PROJECT/p
def logical_path(p):
    try:return 'originals/'+p.relative_to(originals_root()).as_posix()
    except ValueError:return p.relative_to(PROJECT).as_posix()
