"""Check geography, denominators, and missing values in the household handoff."""
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from household_bridge import shared_data


class HomeAccessTests(unittest.TestCase):
    def setUp(self):
        self.households = json.loads((ROOT.parent.parent / 'web/11100216.json').read_text())
        self.survey = json.loads((ROOT / 'web/data/survey.json').read_text())

    def test_all_home_observations(self):
        paired = shared_data(self.households, self.survey)['areas']
        self.assertEqual(set(paired), set(self.survey['home']))
        count = 0
        for code, area in paired.items():
            self.assertEqual(self.households['geo'][area['g']], area['name'])
            for access in ('computer', 'internet'):
                for i, year in enumerate(('2000', '2003')):
                    people = self.survey['home'][code][access][i]
                    if people is None:
                        self.assertNotIn(year, area[access])
                        continue
                    row = area[access][year]
                    source = self.households['series'][area['g']+'.1.'+row['item']]
                    self.assertEqual(row['people'], people)
                    self.assertEqual([row['households'], row['record']], source[3][year][:2])
                    self.assertEqual(row['vector'], source[0])
                    count += 1
        self.assertEqual(count, 50)

    def test_no_replacement_for_withheld_observations(self):
        self.households['series']['4.1.24'][3]['2003'][0] = 'F'
        area = shared_data(self.households, self.survey)['areas']['NS']
        self.assertNotIn('2003', area['internet'])
        self.assertIn('2000', area['internet'])

    def test_reject_ambiguous_regions(self):
        self.households['geo']['99'] = 'Nova Scotia'
        with self.assertRaisesRegex(ValueError, 'ambiguous'):
            shared_data(self.households, self.survey)
