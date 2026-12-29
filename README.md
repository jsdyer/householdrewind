# Household Rewind

[Guess the year](https://coolcode.ca/householdrewind/) · [Living room](https://coolcode.ca/householdrewind/#room=1997&g=1) · [Six-question quiz](https://coolcode.ca/householdrewind/#quiz) · [Survey explorer](https://coolcode.ca/householdrewind/#year=1997&g=1&a=22&b=24)

By Jeffrey Dyer

<!-- coolcode:guide -->
Guess when most Canadian households used the internet at home. In 2002 just three provinces were above 50%, yet the national estimate reached 54.5%. Select a house to see its history. First Online compares people with access and households using the Internet at home. Try fax versus cellphone in the 2003 device game.
Pick a province and follow **TVs vs computers** into Junk Drawer. The 2023 drop-off rates use households with unwanted equipment of that type. Choose **Unwanted gadgets** to play the guessing game.
<!-- /coolcode:guide -->

## First Online

[Try the 2003 device game](https://coolcode.ca/householdrewind/firstonline/) or [compare Nova Scotia in 2003](https://coolcode.ca/householdrewind/#milestone=2003&g=4&a=24&above=50). The household table reports 52.4% of households using the Internet at home. [Table 1](https://www150.statcan.gc.ca/n1/pub/56f0004m/2005012/tbl/tbl1-eng.htm) reports 55.4% of people aged 16+ with home access. These percentages measure different things. People can share a household and a connection. The individual table covers ages 15+ in 2000 and 16+ in 2003 and excludes the territories from its national figures. The 2003 national household estimate includes them.

The comparison uses the closer available year in Table 1, labelled 2000 or 2003. Selecting home computers in the earlier edition switches both series to computers. Other selections show the home Internet comparison. It appears for Canada, provinces and territories with matching estimates. City totals, missing observations and absent 2000 territorial values are never substituted. Follow a survey link to compare regions or return to the exact year and series in Household Rewind. See [the underlying data and import steps](merged/firstonline/README.md). The shared build derives the paired values from the two surveys and publishes the complete application under `firstonline/`. Its original ID, issue form and hash links are retained.

## Milestones

[Guess a year](https://coolcode.ca/householdrewind/#milestone=1997&g=1&a=24&above=50&guess=1) or [open the 2002 chart](https://coolcode.ca/householdrewind/#milestone=2002&g=1&a=24&above=50). In table 11-10-0216-01, the national estimate of internet use at home moved from 49.9% in 2001 to 54.5% in 2002. Check records 9,874 and 12,602 of `11100216.csv`, vector v28469596. National coverage included the territories in 2001 and only provinces in 2002. British Columbia, Alberta and Ontario cleared 50% in 2002. The count of provinces gives each one equal weight while the national figure is the published estimate for households.

- Guess the first survey year with a numeric share strictly above or below the chosen percentage. Equality does not count. Each correct choice earns one point. Just explore opens the comparison without scoring. Each challenge starts a new game. The remaining questions come from the configured deck without replacement. Reloading clears the score.
- The slider advances through reported survey years in a single edition. A lit house meets the target in the selected year. It can go dark again. Pick a house or any available survey area to switch the series. See the room opens that year and location. Compare in Explorer opens the exact series alongside Canada for local selections.
- Change the survey, household item, area, direction and target (0–100%, one decimal place). For example, [home computers](https://coolcode.ca/householdrewind/#milestone=2000&g=1&a=23&above=50) reached exactly 50.0% in 1999 and exceeded it in 2000. The 2010 redesign starts a separate timeline. A first observation cannot establish when a household made a change. The screen identifies the first published year past the target, even if earlier observations are missing.
- Copy chart includes the selected year. Copy challenge uses the edition’s start year and omits the answer and score. It appears only with at least three available estimates and a prior observation on the other side of the line or at equality. Missing data never count as zero. The source panel identifies the current, first qualifying and previous numeric estimates.

## Tapes vs. games

[Try the survey game](https://coolcode.ca/householdrewind/tapes-vs-games/). This separate series uses [Statistics Canada 13-10-0193-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1310019301). Each share is the percentage of students in one area, year, age and sex group reporting a weekly time band. A student could do both activities. The question compares two percentages in the same band. The display shows all six bands with the original CSV row and vector for each selection. Quiz points count the first guess per selection in this tab.

All 4,464 records are retained. In 1998 many VCR series are six zeros despite the metadata identifying them as unavailable. Such series and absent combinations appear as unavailable. Individual zero observations in a populated distribution stay zero. Totals beyond 97–103% are shown with a warning and skipped for scoring because six nearest-integer percentages could round by up to three points. For example, the six games bands for 15-year-old males in Wales in 1990 total 156%. The game never rescales a distribution.

The [original ZIP](https://www150.statcan.gc.ca/n1/tbl/csv/13100193-eng.zip) is fixed under archive/2026-12-24/. Run `python scripts/import_survey.py` to regenerate web/tapes-vs-games/survey.json offline. Preserve the earlier capture and review the digest, activity notes, row flags and percentages before using any revision. This release needs no scheduled refresh. After the usual checks and build run `python tests/check_expansion.py`. The existing Pages workflow publishes the subpage.

The living room changes with the era. Its furnishings are illustrative. Each bar uses a published household estimate. Open the explorer to search by item, place, survey year or vector. Select an area for B to compare the same item across places. The six quiz answers use published percentages. Small gaps may reflect sampling variation. Play, searches and calculations run in this tab. No account is needed. Copied links include the selected view and survey choices. The shared CoolCode counter receives the tool ID.

## Data and method

The app includes both complete Statistics Canada Survey of Household Spending tables. Files and notes were checked December 23, 2026. Both original ZIPs were downloaded again and archived on December 24 with the same checksums. The reviewed releases are pinned in [sources.json](sources.json). Original identifiers, annual values, status codes, termination flags, scales and CSV record numbers are retained in web/11100216.json and web/11100228.json.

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

1. Edit the `milestones` section of `web/presets.json` to adjust the game. Each card is `[edition year, item ID, "above" or "below", target percent]`. The first opens the game. Add `[1997,23,"above",60]` to include a new computer question. Use a series with at least three estimates and a documented transition. Adjust `rounds`, `playInterval` (milliseconds) and the province labels there. Keep the ten province names consistent with both original tables. The chart accepts every percentage item independently of the configured cards.

   Edit web/presets.json to adjust the initial year, short display labels, room lists and quiz. Use publisher item IDs from the last component of COORDINATE. Each room list starts with its effective year. For example, append 6 to the 1997 set to show households having at least two refrigerators. Full search, chart choices and exports are independent of these lists. Keep two VCRs and home internet as the first two items in the 1997 set for the worked comparison. Quiz entries contain year, two comparable percentage item IDs and an explanation. Test the quiz when changing the correct side.
2. To reproduce offline, run `python3 scripts/collect.py archive/2026-12-24/11100216-eng.zip archive/2026-12-24/11100228-eng.zip`. To recheck, run `python3 scripts/collect.py` for both publisher URLs or `python3 scripts/collect.py /tmp/11100216-eng.zip /tmp/11100228-eng.zip` for local copies. The collector verifies the two digests and checks data before writing. The website build is offline. There is no scheduled collector or API key.
3. For a later release, download the two ZIPs from the manifest to temporary files. Review release pages, notes, units, dimension labels, vector identities, coverage, flags, revisions and record counts. Compute SHA-256 with `sha256sum /tmp/11100216-eng.zip /tmp/11100228-eng.zip`. Update sources.json with reviewed dates, years, digests and counts. Store new reviewed ZIPs under a separate dated archive directory and update the archive test. Run the local collector, compare the results with the last Git version and retain earlier releases in Git. Check room and quiz data, search labels, examples, site dates, tool.json, methodology, README and tests.
4. Use Python 3.12+ and Node 24+. Browser tests alone need Playwright. Run the following from the repository root.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 tests/check_expansion.py
(cd merged/firstonline && node --test tests/*.test.mjs && python3 -m unittest discover -s tests -v && python3 tests/browser_smoke.py)
python3 tests/compare_surveys.py
python3 -m http.server 8000 --directory dist
```

5. Check the room, playback, quiz, comparison links and CSV on desktop and phone. Keep the shared navigation pass at the end of the build. Configure GitHub Pages to deploy through Actions. Commit reviewed files, excluding dist. Check both Git identities with `git log --format='%h %ae %ce' origin/main..HEAD` and publish with `git push origin main`. The workflow checks and publishes main. Verify the public page and follow the [CoolCode lifecycle](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md) for guide, catalogue, registry, inventory, operations and deployment checks.

## Junk Drawer section

[Open Junk Drawer](https://coolcode.ca/householdrewind/junkdrawer/) · [Source, inputs and refresh instructions](merged/junkdrawer/README.md) · [Original revision](https://github.com/jsdyer/junkdrawer/tree/ddcb0acca0c083144bb205d0f353d671bfa3c09c)

Maintain this section in `merged/junkdrawer/`. The host build runs its offline build before publishing both tools together. Existing URLs under `/junkdrawer/` redirect to the same relative paths in the section. Keep its original counter ID, saved settings and data filenames so Household Rewind can report the two sections separately and together. The archived repository holds earlier commits. This section has no scheduled collector.

```sh
(cd merged/junkdrawer && node --test tests/*.test.mjs && python3 -m unittest discover -s tests && python3 scripts/build.py && python3 tests/browser_smoke.py)
python3 scripts/build.py
```
