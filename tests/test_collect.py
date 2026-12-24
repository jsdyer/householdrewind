from pathlib import Path
import sys
import unittest
import json
sys.path.insert(0,str(Path(__file__).resolve().parents[1] / 'scripts'))
from collect import ROOT, SOURCES, STATS, parse, archive

def sample(year, status='', value='20.1'):
    return dict(REF_DATE=str(year), VECTOR='v100', COORDINATE='1.1.3',
                Statistics=STATS[0], GEO='Example', Test='Item',
                SCALAR_FACTOR='units', UOM='Percent', DECIMALS='1', VALUE=value,
                STATUS=status, TERMINATED='', SYMBOL='')

class Collector(unittest.TestCase):
    spec={'title':'Test', 'years':[2000,2001], 'rows':2}

    def test_archives_match_reviewed_manifest(self):
        for code,spec in SOURCES.items():
            r=json.loads((ROOT/'web'/(code+'.json')).read_text())
            for key in spec:
                self.assertEqual(spec[key], r[key])
            self.assertEqual(sum(len(x[3]) for x in r['series'].values()),spec['rows'])

    def test_original_statcan_archives_reproduce_both_tables(self):
        for code in SOURCES:
            path = ROOT / 'archive' / '2026-12-24' / (code+'-eng.zip')
            expected = json.loads((ROOT / 'web' / (code+'.json')).read_text())
            self.assertEqual(json.loads(json.dumps(archive(code,path.read_bytes()))), expected)

    def test_reordered_records_keep_original_locations(self):
        data=parse([sample(2001,'F',''),sample(2000)],self.spec)
        self.assertEqual(data['series']['1.1.3'][3],{2000:['20.1',3],2001:['F',2]})

    def test_reject_changed_hash_and_bad_rows(self):
        with self.assertRaises(ValueError):
            archive('11100216',b'incomplete archive')
        for r in [[],[sample(2000)],[sample(2000)]*2,[sample(2000),sample(2001,'z','')],
                  [sample(2000),sample(2001,'F')],[sample(2000),sample(2001,'','192.4')],
                  [sample(2000),sample(2001)|{'GEO':'Other'}]]:
            with self.assertRaises(ValueError):
                parse(r,self.spec)
