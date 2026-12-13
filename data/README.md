# Forensic Files episode dataset (v0.2)

404 episodes (seasons 1–14 + 4 specials). Episode list and short summaries from TVmaze (show 3262); longer synopses from Wikipedia's per-season pages (both CC BY-SA), kept in `wikipedia_summary`.
Structured fields were extracted by Claude from both summaries, supplemented with general knowledge where noted by `confidence`.

## Fields
- case_type: homicide | suicide (death first treated as homicide) | assault (non-fatal, incl. sexual assault) | outbreak (public-health/environmental) | accident | natural (non-crime death) | other (arson, bank robbery, war crimes, harassment, sabotage)
- exoneration: true if an innocent person was cleared / wrongly suspected or convicted
- victim_gender / suspect_gender: M | F | MF (both) | U (unknown) | N (not applicable)
- cause_of_death: shot, stabbed, strangled, beaten, blunt, asphyxia, drowned, poison, burned, bomb, vehicle, disease, none (survived), unknown
- weapon: gun, knife, ligature, hands, blunt, poison, fire, bomb, vehicle, other, none, unknown
- methods: forensic techniques featured (semicolon-separated in CSV)
- crime_year, city, region (US state / province), country: blank when unknown
- confidence: H = stated in the summary, M = partly inferred or from general knowledge, L = summary too thin; treat as a guess

## Known gaps
- Crime year known for 346/404 episodes; US state/region for 304/404. Cause of death unknown for 140 (synopses often don't say).
- "Unholy Alliance": Wikipedia's synopsis describes a different case; TVmaze's summary was used.
- The TVmaze summary for the "Payback" special was wrong and was replaced.
