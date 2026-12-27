"""Turn a local copy of the 2005 Statistics Canada HTML tables into survey.json."""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://www150.statcan.gc.ca/n1/pub/56f0004m/2005012/tbl/"
PLACES = dict(zip('CA NL PE NS NB QC ON MB SK AB BC YT NT NU'.split(),
    ['Canada','Newfoundland and Labrador','Prince Edward Island','Nova Scotia',
     'New Brunswick','Quebec','Ontario','Manitoba','Saskatchewan','Alberta',
     'British Columbia','Yukon','Northwest Territories','Nunavut'], strict=True))
AGE = {str(i):f'Ages {i}–{i+9}' for i in range(16,57,10)}
WORLD = dict(BM='Bermuda', CA='Canada', IT='Italy', NO='Norway', CH='Switzerland', US='United States')
WEB = dict(email='Email', browsing='Browsing the web', news='Reading news', health='Looking up health information',
           weather='Checking the weather', government='Finding government information', shopping='Shopping or browsing products',
           banking='Banking online', music='Getting or saving music', jobs='Looking for work', chat='Chat groups and discussions',
           study='Formal education or training', games='Playing games with others')
PC = dict(internet='Using the Internet', writing='Writing or editing text', disc='Reading a CD-ROM or DVD',
          games='Playing computer games', numbers='Accounts, spreadsheets or statistics', art='Design or presentation work',
          calendar='Keeping a calendar', code='Writing computer code')
DEVICES = dict(mobile='Cellphone', calculator='Calculator', fax='Fax', keys='Touchtone transactions', atm='Bank machine')
TIME = dict(short='Less than 10 hours', medium='10 to under 30 hours', long='30 to under 60 hours', longest='60 hours or more')
VIEWS = dict(info='Easier access to information', skills='Skills meet current needs', talk='Easier communication',
             time='Getting more done in less time', learn='Learning other skills', install='Comfort installing software',
             career='Help reaching career goals')
WEB_BASE = 'Internet users aged 16–65'
PC_BASE = 'computer users aged 16–65'


def read(path):
    source = path.read_text(encoding='latin1')
    def clean(t):
        return ' '.join(html.unescape(re.sub('<[^>]+>', ' ', t)).split())
    return [[clean(td) for td in re.findall(r'<t[dh].*?</t[dh]>', tr, re.S | re.I)]
            for tr in re.findall(r'<tr.*?</tr>', source, re.S | re.I)]


def value(s):
    if s == '..':
        return None
    if not re.fullmatch(r'\d{1,3}(?:\.\d)?(?: 1)?', s) or float(s.split()[0]) > 100:
        raise ValueError(f'Unexpected percentage {s}')
    return float(s.split()[0])


def import_tables(directory):
    tables = {i:read(directory / f't{i}') for i in range(1,11)}
    views = {}
    def add(key, n, title, codes, labels, base, keys=None):
        grid = tables[n]
        if n in (6,7):
            rows = list(zip(*(r[1:] for r in grid[2:2+len(codes)]), strict=True))
        elif n in (8,9,10):
            rows = [r[1:-1] for r in grid[3:-1]]
        else:
            rows = [r[1:] for r in grid[2:] if len(r)>1]
        if n == 3 and rows[-1][2] == '8.01':
            # In the PDF (printed page 9) the last digit is a superscript note 1.
            rows[-1][2] = '8.0 1'
        series = {}
        for slug, row in zip(keys or labels, rows, strict=True):
            values = dict(zip(codes, map(value,row), strict=True))
            series[slug] = dict(label=labels[slug], values=values,
                                flags=[c for c, raw in zip(codes,row) if raw.endswith(' 1')])
        views[key] = dict(title=title, table=n, source=f'{BASE}tbl{n}-eng.htm', base=base, groups=codes, series=series)

    add('web',5,'Internet · Canadian regions',PLACES,WEB,WEB_BASE)
    add('age',8,'Internet · age groups',AGE,WEB,'Internet users in each age group in Canada',
        'browsing email music news chat jobs weather shopping health games government banking study'.split())
    add('global',4,'Internet · international',WORLD,WEB,WEB_BASE)
    add('pc',3,'Computers · Canadian regions',PLACES,PC,PC_BASE)
    add('pcage',9,'Computers · age groups',AGE,PC,'computer users in each age group in Canada',
        'internet writing games disc art numbers calendar code'.split())
    add('pcglobal',2,'Computers · international',WORLD,PC,PC_BASE)
    add('devices',6,'Everyday tech · Canadian regions',PLACES,DEVICES,'people aged 16–65')
    add('hours',7,'Computer time · age groups',AGE,TIME,'computer users in each age group in Canada')
    add('opinions',10,'Computer opinions · age groups',AGE,VIEWS,'computer users in each age group in Canada')
    home = {}
    for code, row in zip(PLACES, tables[1][3:17], strict=True):
        if not row[0].startswith(PLACES[code]):
            raise ValueError(row)
        home[code] = dict(computer=list(map(value,row[1:3])), internet=list(map(value,row[4:6])))
    return dict(year=2003, edition='2005', views=views, home=home, homeSource=BASE+'tbl1-eng.htm')


if __name__ == '__main__':
    data = import_tables(Path(sys.argv[1]))
    print(json.dumps(data, ensure_ascii=False, indent=2))
