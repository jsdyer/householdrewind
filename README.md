# Household Rewind

[Living room](https://coolcode.ca/householdrewind/) · [Six-question quiz](https://coolcode.ca/householdrewind/#quiz) · [Survey explorer](https://coolcode.ca/householdrewind/#year=1997&g=1&a=22&b=24)

By Jeffrey Dyer

<!-- coolcode:guide -->
Move the living room from 1997 to 1999. In 1997, 24.5% of Canadian households reported two or more VCRs and 17.4% used the internet at home. By 1999 those figures were 28.1% and 33.4%. Select a bar for the chart, original survey records and CSV.
Play Tapes vs. games. Among Canadian 13-year-old boys in 1998, 14% reported at least ten hours a week of computer games and 3% reported that much time watching VCR movies.
<!-- /coolcode:guide -->

## Tapes vs. games

[Try the survey game](https://coolcode.ca/householdrewind/tapes-vs-games/). This separate series uses [Statistics Canada 13-10-0193-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1310019301). Each share is the percentage of students in one area, year, age and sex group reporting a weekly time band. A student could do both activities. The question compares two percentages in the same band. The display shows all six bands with the original CSV row and vector for each selection. Quiz points count the first guess per selection in this tab.

All 4,464 records are retained. In 1998 many VCR series are six zeros despite the metadata identifying them as unavailable. Such series and absent combinations appear as unavailable. Individual zero observations in a populated distribution stay zero. Totals beyond 97–103% are shown with a warning and skipped for scoring because six nearest-integer percentages could round by up to three points. For example, the six games bands for 15-year-old males in Wales in 1990 total 156%. The game never rescales a distribution.

The [original ZIP](https://www150.statcan.gc.ca/n1/tbl/csv/13100193-eng.zip) is fixed under archive/2026-12-24/. Run `python scripts/import_survey.py` to regenerate web/tapes-vs-games/survey.json offline. Preserve the earlier capture and review the digest, activity notes, row flags and percentages before using any revision. This release needs no scheduled refresh. After the usual checks and build run `python tests/check_expansion.py`. The existing Pages workflow publishes the subpage.

The living room changes with the era. Its furnishings are illustrative. Each bar uses a published household estimate. Open the explorer to search by item, place, survey year or vector. Select an area for B to compare the same item across places. The six quiz answers use published percentages. Small gaps may reflect sampling variation. Play, searches and calculations run in this tab. No account is needed. Copied links include the selected view and survey choices. The shared CoolCode counter receives the tool ID.

## Data and method

The app includes both complete Statistics Canada Survey of Household Spending tables. Files and notes were checked December 23, 2026. The reviewed releases are pinned in [sources.json](sources.json). Original identifiers, annual values, status codes, termination flags, scales and CSV record numbers are retained in web/11100216.json and web/11100228.json.

| Survey | Publisher release | Records | Vectors | Geography choices | Household topics |
| --- | --- | ---: | ---: | ---: | ---: |
| [1997–2009, table 11-10-0216-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1110021601) | March 13, 2017 | 34,770 | 2,790 | 31 | 45 |
| [2010–2023, table 11-10-0228-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1110022801) | September 18, 2026 | 15,002 | 1,612 | 13 | 64 |

* The living room steps through survey years available in editions listing the selected area. Each area can have further gaps. Crossing the 2010 redesign switches tables. The explorer keeps the designs separate. Changes in coverage and methods make direct comparisons uncertain. National figures in the earlier table include territories in 1998, 1999 and odd years from 2001. The 1997 Northwest Territories included Nunavut. Reference dates changed from December 31 to the interview date in 2006.
* The later table covers the provinces. Households can be counted in multiple internet categories from 2012. Survey weights changed in 2017 and 2023. From 2017 survey years are two years apart. The chart spaces consecutive surveys equally. See each ZIP’s metadata for survey notes and revisions.
* Select comparable topics within one unit. Household percentages use all households in the survey area. Estimated counts use thousands of households. The later table also includes sample sizes, estimated total households, pre-tax income and household size, with their individual scales. Subtract published percentages for percentage-point gaps. Several items can apply to one household.
* No row, unavailable (..), unreliable (F) and numeric zero remain distinct. A t flag marks a terminated series. Exports omit missing rows and include status fields. In [11100216.csv](https://www150.statcan.gc.ca/n1/tbl/csv/11100216-eng.zip), the opening comparison uses vectors v28469594 and v28469596. Records 23 and 25 contain the 1997 estimates, records 4785 and 4787 the 1999 estimates. Header counts as record 1. Later downloads may change order, so match by vector and year.

Adapted from Statistics Canada under the [Statistics Canada Open Licence](https://www.statcan.gc.ca/en/reference/licence). This independent adaptation does not imply endorsement. Original SVG room and cassette graphics. DM Sans is distributed under the [SIL Open Font License](web/body-OFL.txt).

## Expand or customize

1. Edit web/presets.json to adjust the initial year, short display labels, room lists and quiz. Use publisher item IDs from the last component of COORDINATE. Each room list starts with its effective year. For example, append 6 to the 1997 set to show households having at least two refrigerators. Full search, chart choices and exports are independent of these lists. Keep two VCRs and home internet as the first two items in the 1997 set for the worked comparison. Quiz entries contain year, two comparable percentage item IDs and an explanation. Test the quiz when changing the correct side.
2. To reproduce the release, run `python3 scripts/collect.py` for both publisher URLs or `python3 scripts/collect.py /tmp/11100216-eng.zip /tmp/11100228-eng.zip` for local copies. The collector verifies the two digests and checks data before writing. The website build is offline. There is no scheduled collector or API key.
3. For a later release, download the two ZIPs from the manifest to temporary files. Review release pages, notes, units, dimension labels, vector identities, coverage, flags, revisions and record counts. Compute SHA-256 with `sha256sum /tmp/11100216-eng.zip /tmp/11100228-eng.zip`. Update sources.json with reviewed dates, years, digests and counts. Run the local collector, compare the results with the last Git version and retain earlier releases in Git. Check room and quiz data, search labels, examples, site dates, tool.json, methodology, README and tests.
4. Use Python 3.12+ and Node 24+. Browser tests alone need Playwright. Run the following from the repository root.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

5. Check the room, playback, quiz, comparison links and CSV on desktop and phone. Keep the shared navigation pass at the end of the build. Configure GitHub Pages to deploy through Actions. Commit reviewed files, excluding dist. Check both Git identities with `git log --format='%h %ae %ce' origin/main..HEAD` and publish with `git push origin main`. The workflow checks and publishes main. Verify the public page and follow the [CoolCode lifecycle](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md) for guide, catalogue, registry, inventory, operations and deployment checks.
