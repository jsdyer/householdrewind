"""Convert two complete pinned SHS releases without changing the published estimates."""
import argparse
import csv
from hashlib import sha256
import io
import json
from pathlib import Path
import re
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCES = json.loads((ROOT / 'sources.json').read_text())
STATS = ['Percent of households reporting', 'Estimated number of households reporting']


def parse(rows, spec):
    geo, items, series, seen, years = {}, {}, {}, set(), set()
    for row_number, row in enumerate(rows, 2):
        year, vector = int(row['REF_DATE']), row['VECTOR']
        g, stat, item = row['COORDINATE'].split('.')
        label = row[spec['title']]
        if stat not in ('1','2') or STATS[int(stat)-1] != row['Statistics']:
            raise ValueError('Unknown statistic')
        if geo.setdefault(g,row['GEO']) != row['GEO'] or items.setdefault(item,label) != label:
            raise ValueError('Dimension changed')
        units, scale, digits = row['UOM'], row['SCALAR_FACTOR'].strip(), int(row['DECIMALS'])
        if ((stat == '1' and (units,scale,digits) != ('Percent','units',1))
                or (stat == '2' and (units!='Number' or scale not in ('units','thousands')))):
            raise ValueError('Unexpected unit')
        k = row['COORDINATE']
        meta = [vector, scale, digits]
        s = series.setdefault(k, [*meta, {}])
        if s[:3] != meta or not re.fullmatch('v[0-9]+',vector):
            raise ValueError('Vector or unit changed')
        if (vector,year) in seen or year in s[3]:
            raise ValueError('Duplicate estimate')
        seen.add((vector,year))
        years.add(year)
        status, value, end = row['STATUS'], row['VALUE'], row['TERMINATED']
        if status not in ('','F','..') or row['SYMBOL'] or end not in ('','t') or bool(status)==bool(value):
            raise ValueError('Unexpected status')
        if value and (not re.fullmatch(r'[0-9]+(?:\.[0-9]+)?',value) or
                      (stat=='1' and float(value)>100)):
            raise ValueError('Invalid estimate')
        s[3][year] = [value or status, row_number] + ([end] if end else [])
    if sorted(years) != spec['years'] or len(seen) != spec['rows']:
        raise ValueError('Incomplete release')
    if len({s[0] for s in series.values()}) != len(series):
        raise ValueError('Vector appears at two coordinates')
    return {**spec,'geo':geo,'items':items,'series':series}


def archive(code, blob):
    spec = SOURCES[code]
    if sha256(blob).hexdigest()!=spec['sha256']:
        raise ValueError('Source changed. Review the release, notes, symbols and totals first.')
    with zipfile.ZipFile(io.BytesIO(blob)) as z, z.open(code+'.csv') as f:
        return parse(csv.DictReader(io.TextIOWrapper(f,encoding='utf-8-sig',newline='')),spec)


def capture(paths):
    if paths and len(paths)!=len(SOURCES):
        raise ValueError('Supply both ZIPs in manifest order or neither')
    outputs = {}
    for idx,(code,spec) in enumerate(SOURCES.items()):
        if paths:
            blob = Path(paths[idx]).read_bytes()
        else:
            request = urllib.request.Request(spec['url'], headers={
                'User-Agent': 'CoolCode Household Rewind (https://coolcode.ca/householdrewind/)'})
            with urllib.request.urlopen(request,timeout=90) as response:
                blob = response.read(15_000_000)
        result = archive(code,blob)
        print(code,len(result['geo']),len(result['items']),len(result['series']),result['rows'])
        outputs[code] = json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n'
    for code,text in outputs.items():
        path = ROOT / 'web' / (code+'.json')
        tmp = path.with_suffix('.tmp')
        tmp.write_text(text,encoding='utf-8')
        tmp.replace(path)


if __name__=='__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('zips',nargs='*')
    capture(ap.parse_args().zips)
