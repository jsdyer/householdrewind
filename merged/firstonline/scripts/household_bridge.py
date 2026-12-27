"""Derive the small intersection of the two historical home-access surveys."""
import json


def shared_data(rewind, survey):
    if rewind["items"]["24"] != "Households having Internet use from home" or (
            rewind["items"]["23"] != "Households having a home computer"):
        raise ValueError("Review the home technology survey coordinates")
    areas = {}
    for key, name in survey["views"]["web"]["groups"].items():
        matches = [g for g, place in rewind["geo"].items() if name == place]
        if len(matches) != 1:
            raise ValueError(f"Missing or ambiguous household survey area {name}")
        geo, = matches
        region = {"g": geo, "name": name}
        for measure, item in (("computer", "23"), ("internet", "24")):
            vector, _, _, records = rewind["series"][geo + ".1." + item]
            region[measure] = {}
            for year, value in zip(("2000", "2003"), survey["home"][key][measure], strict=True):
                row = records.get(year)
                if value is None or not row or row[0] in ("", "..", "F"):
                    continue
                region[measure][year] = dict(households=row[0], people=value, item=item,
                                             vector=vector, record=row[1])
        areas[key] = region
    return dict(areas=areas, table=survey["homeSource"], source=rewind["url"])


def publish_bridge(root, stage):
    # Test fixtures and standalone copies of First Online can omit the parent.
    household = root.parent.parent / "web/11100216.json"
    data = {"areas": {}}
    if household.is_file():
        data = shared_data(json.loads(household.read_text(encoding="utf-8")),
                           json.loads((stage / "data/survey.json").read_text(encoding="utf-8")))
    payload = json.dumps(data, allow_nan=False, separators=(",", ":"))
    (stage / "rewind-data.mjs").write_text("export default " + payload + ";\n", encoding="utf-8")
