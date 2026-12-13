import raw from '../data/episodes.json';

export type Episode = (typeof raw)[number];
export const episodes = raw as Episode[];

export const METHOD_LABELS: Record<string, string> = {
  DNA: 'DNA',
  trace: 'Trace evidence',
  blood: 'Blood & spatter',
  ballistics: 'Ballistics',
  autopsy: 'Autopsy / pathology',
  toxicology: 'Toxicology',
  fingerprints: 'Fingerprints',
  documents: 'Handwriting & documents',
  fire: 'Fire investigation',
  accident_recon: 'Accident reconstruction',
  anthropology: 'Forensic anthropology',
  digital: 'Digital & phone records',
  witness: 'Witness testimony',
  impressions: 'Shoe & tire impressions',
  fibers: 'Fibers',
  hair: 'Hair',
  odontology: 'Bite marks & dental',
  video: 'Surveillance video',
  epidemiology: 'Epidemiology',
  microbiology: 'Microbiology',
  profiling: 'Psychological profiling',
  facial_recon: 'Facial reconstruction',
  botany: 'Plants & seeds',
  entomology: 'Insects',
  soil: 'Soil & geology',
  chemistry: 'Chemistry',
  audio: 'Audio & 911 calls',
  geoprofiling: 'Geographic profiling',
};

export const CASE_LABELS: Record<string, string> = {
  homicide: 'Homicide',
  assault: 'Assault (victim survived)',
  outbreak: 'Outbreak or environmental',
  accident: 'Accident',
  other: 'Other crime',
  natural: 'Natural death',
  suicide: 'Suicide',
};

export const CAUSE_LABELS: Record<string, string> = {
  shot: 'Shot', stabbed: 'Stabbed', strangled: 'Strangled', poison: 'Poisoned',
  burned: 'Burned', blunt: 'Blunt force', beaten: 'Beaten', disease: 'Disease',
  vehicle: 'Vehicle', drowned: 'Drowned', bomb: 'Bomb', asphyxia: 'Asphyxiated',
};

export const WEAPON_LABELS: Record<string, string> = {
  gun: 'Gun', knife: 'Knife', poison: 'Poison', fire: 'Fire', hands: 'Hands',
  vehicle: 'Vehicle', blunt: 'Blunt object', bomb: 'Bomb', ligature: 'Ligature',
  other: 'Other',
};

export const GENDER_LABELS: Record<string, string> = {
  F: 'Female', M: 'Male', MF: 'Both', U: 'Unknown',
};

export function countBy<T>(items: T[], key: (t: T) => string | string[] | null | undefined) {
  const m = new Map<string, number>();
  for (const it of items) {
    const k = key(it);
    const ks = Array.isArray(k) ? k : k == null ? [] : [k];
    for (const x of ks) m.set(x, (m.get(x) ?? 0) + 1);
  }
  return [...m.entries()].map(([k, n]) => ({ key: k, count: n })).sort((a, b) => b.count - a.count);
}

export const STATE_NAMES: Record<string, string> = {
  AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'District of Columbia',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming',
};

// Precomputed chart datasets (used by both the charts and their table views)
const crimes = episodes.filter((e) => !['outbreak', 'natural', 'suicide', 'accident'].includes(e.case_type));

export const caseTypes = countBy(episodes, (e) => e.case_type).map((d) => ({ ...d, label: CASE_LABELS[d.key] ?? d.key }));
export const methods = countBy(episodes, (e) => e.methods).map((d) => ({ ...d, label: METHOD_LABELS[d.key] ?? d.key }));
export const causes = countBy(episodes.filter((e) => e.case_type === 'homicide'), (e) => (e.cause_of_death in CAUSE_LABELS ? e.cause_of_death : null))
  .map((d) => ({ ...d, label: CAUSE_LABELS[d.key] }));
export const causeUnknown = episodes.filter((e) => e.case_type === 'homicide' && !(e.cause_of_death in CAUSE_LABELS)).length;
export const weapons = countBy(episodes.filter((e) => e.case_type === 'homicide'), (e) => (e.weapon in WEAPON_LABELS ? e.weapon : null))
  .map((d) => ({ ...d, label: WEAPON_LABELS[d.key] }));

const GENDER_ORDER = ['F', 'M', 'MF', 'U'];
function genderShare(field: 'victim_gender' | 'suspect_gender') {
  const c = countBy(crimes, (e) => (e[field] in GENDER_LABELS ? e[field] : 'U'));
  const total = c.reduce((s, d) => s + d.count, 0);
  return GENDER_ORDER.map((g) => {
    const n = c.find((d) => d.key === g)?.count ?? 0;
    return { key: g, label: GENDER_LABELS[g], count: n, share: n / total };
  });
}
export const victimGender = genderShare('victim_gender');
export const suspectGender = genderShare('suspect_gender');
export const crimeCount = crimes.length;

export const decades = countBy(episodes.filter((e) => e.crime_year), (e) => `${Math.floor(e.crime_year! / 10) * 10}s`)
  .sort((a, b) => a.key.localeCompare(b.key));
export const yearKnown = episodes.filter((e) => e.crime_year).length;

// Share of episodes per crime decade that feature each method (decades with >= 10 episodes)
export const TREND_METHODS = ['DNA', 'trace', 'digital'];
export const methodTrend = decades
  .filter((d) => d.count >= 10)
  .flatMap((d) => {
    const inDecade = episodes.filter((e) => e.crime_year && `${Math.floor(e.crime_year / 10) * 10}s` === d.key);
    return TREND_METHODS.map((m) => ({
      decade: d.key,
      method: METHOD_LABELS[m],
      share: inDecade.filter((e) => e.methods.includes(m)).length / inDecade.length,
      n: inDecade.length,
    }));
  });

export const byState = countBy(episodes.filter((e) => e.country === 'USA' && e.region && STATE_NAMES[e.region]), (e) => e.region!)
  .map((d) => ({ ...d, name: STATE_NAMES[d.key] }));
export const nonUS = countBy(episodes.filter((e) => e.country && e.country !== 'USA'), (e) => e.country!);

export const exonerations = episodes.filter((e) => e.exoneration);
export const outbreaks = episodes.filter((e) => e.case_type === 'outbreak');
