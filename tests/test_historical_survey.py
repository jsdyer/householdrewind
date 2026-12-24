import csv
from io import StringIO
import json
from pathlib import Path
import sys
import unittest
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
import import_survey as src


class HistoricalSurvey(unittest.TestCase):
    def test_reproduction(self):
        data = src.SOURCE.read_bytes()
        result = src.build(data)
        self.assertEqual(json.loads(src.OUTPUT.read_text()), result)
        with self.assertRaises(ValueError):
            src.build(data[:-10])
        with ZipFile(src.SOURCE) as z:
            rows = list(csv.DictReader(StringIO(z.read(src.TABLE+'.csv').decode('utf-8-sig'))))
        with self.assertRaises(ValueError):
            src.extract(rows[:10])
        with self.assertRaises(ValueError):
            src.extract(rows+rows)
        expected = [(value[:2]) for value in data_points(result)]
        self.assertEqual(expected, [v[:2] for v in data_points(src.extract(reversed(rows)))])

    def test_survey_bands(self):
        r = src.build(src.SOURCE.read_bytes())
        points = {tuple(g[:4]):g[4] for g in r['groups']}
        male13 = points['Canada','1998','Males','13 years']
        self.assertEqual((male13[5][0],male13[11][0]),(3,14))
        self.assertEqual(points['Lithuania','1994','Females','15 years'][:6],[None]*6)


def data_points(result):
    for row in result['groups']:
        yield from (v for v in row[4] if v is not None)
