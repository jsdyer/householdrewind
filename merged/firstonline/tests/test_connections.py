"""Coverage and transcription checks against the printed 2008 study, pp. 13–18."""
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from import_connections import BASE, extract

DATA = json.loads((ROOT / 'web/data/connections.json').read_text())


class HouseholdChecks(unittest.TestCase):
    def test_units_and_coverage(self):
        groups = set(DATA['groups'])
        self.assertEqual(DATA['years'], ['2001','2002','2003'])
        for pair in DATA['pairs']:
            self.assertTrue({pair['left'], pair['right']} < groups)
            self.assertNotEqual(pair['left'], pair['right'])
        for item in [DATA['mix'], *DATA['series'].values()]:
            table = item['table']
            self.assertEqual(item['source'], BASE + f't{25+table:03}-eng.htm')
            self.assertEqual(list(item['byYear']), DATA['years'])
            for row in item['byYear'].values():
                self.assertEqual(set(row), groups - {'all'} if table == 3 else groups)
                self.assertTrue(all(0 <= v <= 100 for v in row.values()))
                if table == 3:
                    self.assertAlmostEqual(sum(row.values()), 100, delta=.2)
                else:
                    low, high = min(row[k] for k in groups - {'all'}), max(row[k] for k in groups - {'all'})
                    self.assertTrue(low <= row['all'] <= high)

    def test_pdf_reference_values(self):
        series = DATA['series']
        self.assertEqual(DATA['mix']['byYear']['2001']['LL'], 38.7)
        self.assertEqual(DATA['mix']['byYear']['2003']['LL'], 26.2)
        self.assertEqual(series['buy']['byYear']['2003']['LH'], 37.6)
        self.assertEqual(series['buy']['byYear']['2003']['HL'], 32.6)
        self.assertEqual(series['leisure']['byYear']['2003']['LH'], 79.8)
        self.assertEqual(series['email']['byYear']['2001']['all'], 95.4)
        self.assertEqual(series['search']['byYear']['2002']['HH'], 70.4)
        self.assertEqual(series['neither']['byYear']['2003']['LL'], 50.1)
        self.assertIn('No online', series['neither']['label'])

    def test_import_rejects_bad_headers_units_and_footnotes(self):
        rows = [['','2001','2002','2003'],['','percent'],
                ['High speed',''],['High intensity','25.0','25.0','25.0'],
                ['Low intensity','25.0','25.0','25.0'],
                ['Low speed',''],['High intensity','25.0','25.0','25.0'],
                ['Low intensity','25.0','25.0','25.0']]
        table = 'matrix' + ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in row) + '</tr>' for row in rows)
        with TemporaryDirectory() as tmp:
            path = Path(tmp) / 'sample.htm'
            path.write_text(table)
            self.assertEqual(extract(path, 3, 'matrix')['2001']['HH'], 25)
            for old, new in [('2003','2004'),('percent','millions'),('25.0','25.0*'),
                             ('25.0','—'),('High speed','Low speed'),('25.0','26.0')]:
                path.write_text(table.replace(old,new,1))
                with self.assertRaises(ValueError):
                    extract(path, 3, 'matrix')
