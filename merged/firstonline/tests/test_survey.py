import json
import pathlib
import sys
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from import_survey import BASE, value

DATA = json.loads((ROOT/'web/data/survey.json').read_text())
VIEWS = DATA['views']


class SurveyChecks(unittest.TestCase):
    def test_sources_and_units(self):
        self.assertEqual({v['table'] for v in VIEWS.values()}, set(range(2,11)))
        self.assertEqual(DATA['homeSource'], BASE+'tbl1-eng.htm')
        self.assertEqual(set(DATA['home']),set(VIEWS['web']['groups']))
        for v in VIEWS.values():
            self.assertEqual(v['source'], BASE+f"tbl{v['table']}-eng.htm")
            for item in v['series'].values():
                self.assertEqual(set(item['values']),set(v['groups']))
                self.assertTrue(set(item['flags']).issubset(v['groups']))
                self.assertTrue(all(0 <= x <= 100 for x in item['values'].values()))
        for k,row in DATA['home'].items():
            for a,b in row.values():
                self.assertEqual(a is None,k in ('NU','NT','YT'))
                self.assertTrue(0<=b<=100)

    def test_aggregate_repeats_across_tables(self):
        for a,b in [('web','global'),('pc','pcglobal')]:
            for key,item in VIEWS[a]['series'].items():
                self.assertEqual(item['values']['CA'],VIEWS[b]['series'][key]['values']['CA'])
        for key in VIEWS['hours']['groups']:
            self.assertAlmostEqual(sum(s['values'][key] for s in VIEWS['hours']['series'].values()),100,delta=.2)

    def test_pdf_superscript_and_html_notes(self):
        self.assertEqual(VIEWS['pc']['series']['code']['values']['PE'],8)
        self.assertEqual(VIEWS['pc']['series']['code']['flags'],['PE','SK'])
        self.assertEqual(VIEWS['web']['series']['games']['flags'],['SK','NU'])
        self.assertEqual(value('7.4 1'),7.4)
        self.assertIsNone(value('..'))
        for malformed in ['..0','101','-1','8.01','null','']:
            with self.assertRaises(ValueError):
                value(malformed)

    def test_age_series_mapping(self):
        self.assertEqual(VIEWS['age']['series']['music']['values']['16'],73.5)
        self.assertEqual(VIEWS['age']['series']['music']['values']['56'],13)
        self.assertEqual(VIEWS['pcage']['series']['disc']['values']['46'],54.3)
        self.assertEqual(VIEWS['pcage']['series']['games']['values']['26'],52.7)
        self.assertEqual(VIEWS['devices']['series']['fax']['values']['YT'],62.9)
        self.assertEqual(VIEWS['opinions']['series']['install']['values']['46'],36.6)
