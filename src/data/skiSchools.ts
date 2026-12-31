export interface SkiSchoolEntry {
  name: string;
  url: string;
  privateLessons: boolean | null; // null = check school site
  groupLessons: boolean | null;
  camps: boolean | null; // weekend / multi-day camps
  note?: string;
}

/**
 * Easy-to-maintain static catalog of Swiss cross-country ski schools & Nordic centers.
 * To update for a new ski season, simply edit entries here and push to GitHub.
 * Values set to `null` indicate the offering wasn't confirmed in our static snapshot
 * and should be verified directly on the school's website.
 */
export const SKI_SCHOOLS_BY_HUB: Record<string, SkiSchoolEntry[]> = {
  'engadin-st-moritz': [
    {
      name: 'Swiss Ski School St. Moritz',
      url: 'https://www.skischool.ch',
      privateLessons: true,
      groupLessons: true,
      camps: true,
      note: 'Classic & skating lessons; check site for seasonal Nordic camps.',
    },
    {
      name: 'Suvretta Sports St. Moritz',
      url: 'https://www.suvretta-sports.ch',
      privateLessons: true,
      groupLessons: true,
      camps: null,
    },
    {
      name: 'Ski Cool St. Moritz',
      url: 'https://www.skicool.ch',
      privateLessons: true,
      groupLessons: null,
      camps: null,
    },
  ],
  'davos-klosters': [
    {
      name: 'Swiss Ski & Snow Sports School Davos',
      url: 'https://www.ssd.ch',
      privateLessons: true,
      groupLessons: true,
      camps: true,
      note: 'Offers Nordic courses, private coaching, and multi-day clinics.',
    },
    {
      name: 'Swiss Ski School Klosters',
      url: 'https://www.sssk.ch',
      privateLessons: true,
      groupLessons: true,
      camps: null,
    },
  ],
  lenzerheide: [
    {
      name: 'Swiss Snow Sports School Lenzerheide-Valbella',
      url: 'https://skischulelenzerheide.ch',
      privateLessons: true,
      groupLessons: true,
      camps: true,
    },
    {
      name: 'Activ Sport Baselgia (Nordic Center)',
      url: 'https://www.baselgia.ch',
      privateLessons: true,
      groupLessons: true,
      camps: true,
      note: 'Specialized Langlauf school offering technique courses & weekends.',
    },
  ],
  goms: [
    {
      name: 'Goms Nordic Schools & Courses',
      url: 'https://www.goms.ch',
      privateLessons: true,
      groupLessons: true,
      camps: true,
      note: 'Multiple valley schools run weekend & week-long Loipen camps.',
    },
  ],
  kandersteg: [
    {
      name: 'Swiss Ski School Kandersteg',
      url: 'https://www.swiss-ski-school.ch',
      privateLessons: true,
      groupLessons: true,
      camps: null,
      note: 'Check regional Adelboden–Lenk–Kandersteg booking portal for dates.',
    },
  ],
  'crans-montana': [
    {
      name: 'ESS Crans-Montana (Ski de fond)',
      url: 'https://esscrans-montana.ch',
      privateLessons: true,
      groupLessons: true,
      camps: true,
      note: 'Cross-country lessons, biathlon sessions, and seasonal camps.',
    },
  ],
  'vallee-de-joux': [
    {
      name: 'ESS Le Brassus / Vallée de Joux',
      url: 'https://www.myvalleedejoux.ch',
      privateLessons: true,
      groupLessons: true,
      camps: null,
      note: 'Tourism portal lists local ski schools & Nordic lesson providers.',
    },
    {
      name: 'Ski-Club Vallée de Joux (Nordic)',
      url: 'https://www.sc-valleedejoux.ch',
      privateLessons: null,
      groupLessons: true,
      camps: true,
      note: 'Local club training sessions and seasonal Nordic events.',
    },
  ],
  campra: [
    {
      name: 'Scuola Svizzera di Sci Blenio (Campra)',
      url: 'https://www.sssblenio.ch',
      privateLessons: true,
      groupLessons: true,
      camps: null,
      note: 'Official cross-country school operating at Centro Sci Nordico Campra.',
    },
  ],
  'vue-des-alpes': [
    {
      name: 'Neuchâtel Ski de fond',
      url: 'https://www.neuchatelskidefond.ch',
      privateLessons: null,
      groupLessons: null,
      camps: null,
      note: 'Regional portal linking to courses & events around Vue-des-Alpes.',
    },
  ],
};

export const SWISS_SKI_SCHOOL_DIRECTORY = {
  name: 'Swiss Ski School Directory (Nationwide)',
  url: 'https://www.swiss-ski-school.ch',
};

export function getSchoolsForHub(hubId: string): SkiSchoolEntry[] {
  return SKI_SCHOOLS_BY_HUB[hubId] ?? [];
}

export function getHubLessonFlags(hubId: string): {
  hasSchool: boolean;
  privateLessons: boolean;
  groupLessons: boolean;
  camps: boolean;
} {
  const schools = SKI_SCHOOLS_BY_HUB[hubId] ?? [];
  return {
    hasSchool: schools.length > 0,
    privateLessons: schools.some((s) => s.privateLessons === true),
    groupLessons: schools.some((s) => s.groupLessons === true),
    camps: schools.some((s) => s.camps === true),
  };
}
