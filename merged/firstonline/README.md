# First Online

Maintained in [Household Rewind](../../README.md). [Original source history](https://github.com/jsdyer/firstonline/tree/7011a95af6ebd26fad49edaa83888ac3bce32d14). Run the import commands below in this directory and publish through the parent build. The household comparison and links require the parent site.

[Compare Canadian Internet use in 2003](https://coolcode.ca/householdrewind/firstonline/) · [Survey data](web/data/survey.json) · [Household data](web/data/connections.json) · [Examples](web/data/presets.json)

[Take the device challenge](https://coolcode.ca/householdrewind/firstonline/#map=NU&pair=fax-mobile&mode=play) or explore Canadian Internet habits, computer use and home access in the early 2000s. Each square in the comparison grid represents one percentage point. Fractions of a square preserve the survey's precision.

<!-- coolcode:guide -->
Pick fax or cellphone in Nunavut in 2003, then reveal Canada. Fax use led in all three territories and cellphone use led in all ten provinces. Pick another matchup or compare the selected device with the national estimate. Open Survey explorer to see music, email and the separate dial-up and broadband household surveys.
<!-- /coolcode:guide -->

## The 2003 device game

[Reveal the map](https://coolcode.ca/householdrewind/firstonline/#map=NU&pair=fax-mobile&mode=all). In Nunavut, 46.4% reported using a fax and 16.5% a cellphone. [Statistics Canada Table 6](https://www150.statcan.gc.ca/n1/pub/56f0004m/2005012/tbl/tbl6-eng.htm) measures personal use by people aged 16–65 in a typical month, including work or other locations. People could report both. The map compares published estimates, with a tile per province or territory regardless of size or population. Differences may reflect sampling variation.

The ten matchups come from all pairs of the five devices. Give each place one try per matchup. Changing the pair or starting over resets local guesses. Copy link shares the place, pair and whether to show a question, a single result or the whole map. No score or guess history is included. The original survey and connection links open directly in Survey explorer.


## Start with a question

- [Did a faster line always mean more buying?](https://coolcode.ca/householdrewind/firstonline/#view=connection&activity=buy&left=LH&right=HL&year=2003) In 2003, 37.6% of high-use dial-up households reported making an online purchase in a typical month, compared with 32.6% of low-use broadband households. Select **Both high use** and the broadband estimate rises to 45.8% because you are looking at a different group.
- [When did the leisure estimates cross?](https://coolcode.ca/householdrewind/firstonline/#view=connection&activity=leisure&left=LH&right=HL&year=2003) Pick a year below the comparison. The high-use dial-up group had a 2.4 percentage point lead in 2001. By 2003, the low-use broadband estimate was 1.4 points higher. The table alongside shows how common each group was.
- [Who got or saved music online?](https://coolcode.ca/householdrewind/firstonline/#activity=music&left=NS&right=BC) In a typical month in 2003, 44.4% of Nova Scotian Internet users aged 16–65 reported this activity, compared with 39.9% of British Columbian users. This includes obtaining or saving music without specifying how it was acquired.
- [How different were younger and older users?](https://coolcode.ca/householdrewind/firstonline/#view=age&activity=music&left=16&right=56) Compare each activity across the five age bands. The age breakdown applies to Canada as a whole.
- [Who was writing code?](https://coolcode.ca/householdrewind/firstonline/#view=pc&activity=code&left=PE&right=SK) This table covers computer users. Both selected estimates have lower reliability due to sample size.
- Play the five-question quiz to guess the larger reported share. Questions compare two measures in one group using a single source table. They omit flagged values and use gaps of 5 to 24 percentage points. The score disappears when the page reloads.

## Sources and calculations

Adapted from Statistics Canada, B. Veenhof, Y. Clermont and G. Sciadas, [Literacy and Digital Technologies: Linkages and Outcomes](https://www150.statcan.gc.ca/n1/pub/56f0004m/56f0004m2005012-eng.pdf), Connectedness Series, catalogue 56F0004MIE, no. 012, December 2005, pp. 7–12 and 19–22. The research draws on the 2000 General Social Survey and 2003 Adult Literacy and Life Skills Survey. Reviewed December 24, 2026. First Online is an independent adaptation.

[Table 1](https://www150.statcan.gc.ca/n1/pub/56f0004m/2005012/tbl/tbl1-eng.htm) measures access at home for people aged 15+ in 2000 and 16+ in 2003. Access includes laptops brought home from work in 2003. Canada excludes the territories here. Their absent 2000 values stay null. The chart subtracts the rounded 2000 percentage from that for 2003. The source's relative growth rates use a different calculation.

Tables 2 and 3 cover computer users, tables 4 and 5 cover Internet users, and table 6 covers personal technology use among people aged 16–65. Tables 7–10 show Canadian computer time, Internet use, computer use and attitudes by age. Each view links to its original table. Activity responses can overlap. Gaps use rounded shares and do not test statistical significance. The source only supplies separate tables for age, geography and international comparisons, so the app never infers an age breakdown for a province.

The printed Table 3 on [PDF page 11](https://www150.statcan.gc.ca/n1/pub/56f0004m/56f0004m2005012-eng.pdf#page=11) shows 8.0 with a superscript 1 for PEI programming. Its HTML version joins them as 8.01. The importer restores the footnote for this cell. CSV exports include the reliability flag.

### Households by connection speed

Adapted from Statistics Canada, C. Middleton and J. Ellison, [Understanding Internet Usage Among Broadband Households](https://www150.statcan.gc.ca/n1/pub/88f0006x/88f0006x2008003-eng.pdf), catalogue 88F0006X, no. 3, December 2008, pp. 10–18, using the 2001, 2002 and 2003 Household Internet Use Survey. Reviewed December 24, 2026.

The authors considered Canadian households where someone used the Internet at home in a typical month. They classified speed using reported speed, cost and pricing plan, omitting cases where classification was impossible. Here dial-up means low speed and broadband means high speed. [Box 3](https://www150.statcan.gc.ca/n1/pub/88f0006x/2008003/part-partie1-eng.htm) defines high use as going online at least seven times a week **and** spending over 39 hours online per month across the household. Other households are classed as low use. Comparing groups describes an association. The survey cannot tell us whether a faster connection changed a family's behaviour.

[Table 3](https://www150.statcan.gc.ca/n1/pub/88f0006x/2008003/t028-eng.htm) gives each group's share of the online households studied. The activity charts show shares **within** each group, with published all-types figures as an additional choice. The six tables contain 87 estimates. Each activity links to its own table. Purchases require an actual purchase (5). Table 6 counts households reporting neither online education nor job search. Information searches cover four or more types of information (7). Leisure covers at least one entertainment activity (8). Email comes directly from Table 10. The five-question quiz stays within the 2003 individual survey.

## Sharing and privacy

The selected groups and measures appear in the URL fragment. Comparison, quizzes and downloads happen locally with no local storage. Copy link includes the home chart choices and, for households, the year. CSV exports the selected 2003 individual table with its population and source. The connection CSV includes all three years, with the source and population for each activity and group share. The standard CoolCode header supports site search, aggregate visit counts and issue reports. External links open the named publisher.

## Expand or customize

Change the initial device pair and place in [devices.mjs](web/devices.mjs). Its tile coordinates control the schematic layout. A new geographic key gets an automatic position until mapped. New device columns need a matching entry in the survey importer, an illustration named `pic-KEY` in [index.html](web/index.html) and a review of the table labels, flags and population. Recheck every pair with the tests below.

Edit [presets.json](web/data/presets.json) to add another comparison. Each example needs a label, a view key, a series key in activity and two distinct group keys in left and right. For a household comparison use view `connection`, a year string from [connections.json](web/data/connections.json) and its group and series keys. The first letter of each two-letter group key is speed and the second is intensity, with H for high and L for low. The key `all` selects the published total. Change PAIRS in [import_connections.py](scripts/import_connections.py) to add a comparison shortcut that keeps the current year and activity. All subjects, groups and measures in the data remain selectable independently of these shortcuts.

This historical edition needs no scheduled refresh. To reproduce the import, save the ten Statistics Canada HTML tables as t1 through t10 in a temporary directory. Keep the original Latin-1 bytes. Check the source row order and footnotes against the PDF before accepting changes.

```sh
work=$(mktemp -d)
for n in $(seq 1 10)
do
  curl -fsSL "https://www150.statcan.gc.ca/n1/pub/56f0004m/2005012/tbl/tbl${n}-eng.htm" -o "$work/t$n" || exit 1
done
python3 scripts/import_survey.py "$work" > "$work/survey.json"
diff -u web/data/survey.json "$work/survey.json"
```

To reproduce the household edition, run the following offline import after downloading the six HTML tables. To add a similarly structured measure, append its source table number, stable key, display label and caption check to TABLES in the importer. Download its HTML alongside the others and verify group order, years and footnotes against the study. The importer rejects unexpected cells and missing or renamed groups.

```sh
work=$(mktemp -d)
for n in 028 030 031 032 033 035
do
  curl -fsSL "https://www150.statcan.gc.ca/n1/pub/88f0006x/2008003/t${n}-eng.htm" -o "$work/t${n}-eng.htm" || exit 1
done
python3 scripts/import_connections.py "$work" > "$work/connections.json"
diff -u web/data/connections.json "$work/connections.json"
```

If a correction is needed, update the relevant mapping in [import_survey.py](scripts/import_survey.py) or [import_connections.py](scripts/import_connections.py), reimport, review the diff and copy the corrected JSON into web/data. Update source notes, dates and evidence tests together. Keep the prior edition in Git. A different survey year should have a separately labelled edition with its own population notes.

Build from the repository root with Node 24 and Python 3.12 or newer. The normal build uses only local files.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

Preview http://localhost:8000/. Set CHROMIUM_PATH to reuse a local Chromium binary. Preview the combined site from the repository root with `python3 scripts/build.py` followed by `python3 -m http.server 8000 --directory dist`. The parent Pages workflow runs both test suites and publishes the combined site on main.
