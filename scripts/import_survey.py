"""Rebuild the fixed historical edition from a reviewed Statistics Canada archive."""
import csv
import hashlib
import io
import json
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
TABLE = '13100193'
SHA256 = 'fde770f18b9c319c1336d633a9a6f5f603e4c4e4b4f0ed37201a30ca350c5ab7'
SOURCE = ROOT / 'archive' / '2026-12-24' / (TABLE+'-eng.zip')
OUTPUT = ROOT / 'web' / 'tapes-vs-games' / 'survey.json'


def build(data):
    if hashlib.sha256(data).hexdigest() != SHA256:
        raise ValueError('Review changed source before replacing the pinned release')
    with ZipFile(io.BytesIO(data)) as archive:
        lines = archive.read(TABLE+'.csv').decode('utf-8-sig')
    return extract(csv.DictReader(io.StringIO(lines)))


def extract(rows):
    bands = ['Not at all','Less than 1 hour','1 to 3 hours','4 to 6 hours','7 to 9 hours','10 hours or more']
    activities = ['Watch VCR movies', 'Play computer games']
    data = {}
    for n,r in enumerate(rows,2):
        group = (r['GEO'],r['REF_DATE'],r['Sex'],r['Age group'])
        slot = activities.index(r['Activity'])*len(bands)+bands.index(r['Time spent'])
        values = data.setdefault(group,[None]*12)
        if (values[slot] is not None or r['UOM']!='Percent' or r['SCALAR_FACTOR'].strip()!='units'
                or r['STATUS'] or not 0<=int(r['VALUE'])<=100):
            raise ValueError('Review units, flags or duplicate observation')
        values[slot]=[int(r['VALUE']),r['VECTOR'],n]
    if len(data)!=378 or any([i for i,x in enumerate(v) if x is None] != (list(range(6)) if k[0]=='Lithuania' else []) for k,v in data.items()):
        raise ValueError('Incomplete survey group')
    return {'bands':bands,'groups':[[*k,v] for k,v in sorted(data.items())]}


if __name__=='__main__':
    OUTPUT.write_text(json.dumps(build(SOURCE.read_bytes()), separators=(',',':'))+'\n')
