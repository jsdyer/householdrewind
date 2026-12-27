"""Extract the 2001–03 Household Internet Use Survey tables from the 2008 study."""
import json
import re
import sys
from pathlib import Path

from import_survey import read

BASE = 'https://www150.statcan.gc.ca/n1/pub/88f0006x/2008003/'
YEARS = ['2001', '2002', '2003']
GROUPS = {'HH': 'Broadband · high use', 'HL': 'Broadband · low use',
          'LH': 'Dial-up · high use', 'LL': 'Dial-up · low use', 'all': 'All types'}
PAIRS = [
    dict(label='Both high use', left='LH', right='HH'),
    dict(label='Both low use', left='LL', right='HL'),
    dict(label='Both dial-up', left='LH', right='LL'),
    dict(label='Both broadband', left='HH', right='HL')
]
# Source table, local key, display label and a unique fragment from the caption.
TABLES = [
    (3, 'mix', 'Share of online households', 'Speed-intensity matrix'),
    (5, 'buy', 'Made an online purchase', 'made an online purchase'),
    (6, 'neither', 'No online job search or education', 'did not use the Internet for job seeking'),
    (7, 'search', 'Searched for 4+ types of information', 'searched for four or more types'),
    (8, 'leisure', 'Online leisure or entertainment', 'at least one leisure or entertainment'),
    (10, 'email', 'Email', 'used email in a typical month')
]


def extract(path, table, caption):
    rows = read(path)
    expected = ['', '', 'High speed', 'High intensity', 'Low intensity',
                'Low speed', 'High intensity', 'Low intensity']
    if table != 3:
        expected.append('All types')
    if (caption not in path.read_text(encoding='latin1') or
            [row[0] for row in rows] != expected or
            rows[:2] != [['', *YEARS], ['', 'percent']]):
        raise ValueError(f'Check the title, years, units and row order of {path}')
    labels = list(GROUPS)[:-1] if table == 3 else list(GROUPS)
    values = {year: {} for year in YEARS}
    for group, row in zip(labels, [*rows[3:5], *rows[6:]], strict=True):
        for year, cell in zip(YEARS, row[1:], strict=True):
            if not re.fullmatch(r'\d{1,3}\.\d', cell) or float(cell) > 100:
                raise ValueError(f'Check value or footnote {cell!r} in {path}')
            values[year][group] = float(cell)
    if table == 3 and any(abs(sum(v.values()) - 100) > 0.2 for v in values.values()):
        raise ValueError('Household shares should total approximately 100%')
    return values


def import_connections(directory):
    data = {'groups': GROUPS, 'years': YEARS, 'pairs': PAIRS, 'series': {}}
    for table, key, label, caption in TABLES:
        filename = f't{25+table:03}-eng.htm'
        row = dict(table=table, source=BASE+filename, label=label,
                   byYear=extract(directory / filename, table, caption))
        if table == 3:
            data['mix'] = row
        else:
            data['series'][key] = row
    return data


if __name__ == '__main__':
    print(json.dumps(import_connections(Path(sys.argv[1])), ensure_ascii=False, indent=2))
