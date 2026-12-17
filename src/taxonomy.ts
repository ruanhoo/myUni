/** CIP 2-digit field families (2020 CIP) for grouping majors across universities. */
export const CIP_FAMILY: Record<string, string> = {
  '01': 'Agriculture', '03': 'Natural Resources & Environment', '04': 'Architecture & Planning',
  '05': 'Area, Ethnic & Gender Studies', '09': 'Communication & Journalism', '10': 'Communications Technologies',
  '11': 'Computer & Information Sciences', '13': 'Education', '14': 'Engineering', '15': 'Engineering Technologies',
  '16': 'Languages & Linguistics', '19': 'Family & Consumer Sciences', '22': 'Legal Studies', '23': 'English',
  '24': 'Liberal Arts & Sciences', '26': 'Biological & Biomedical Sciences', '27': 'Mathematics & Statistics',
  '30': 'Interdisciplinary Studies', '31': 'Parks, Recreation & Fitness', '38': 'Philosophy & Religion',
  '39': 'Theology', '40': 'Physical Sciences', '42': 'Psychology', '43': 'Security & Protective Services',
  '44': 'Public Administration & Social Service', '45': 'Social Sciences', '50': 'Visual & Performing Arts',
  '51': 'Health Professions', '52': 'Business', '54': 'History',
}
export const familyOf = (cip: string) => CIP_FAMILY[cip.slice(0, 2)] ?? 'Other'

export const COLLEGE_CATEGORIES = [
  'Arts & Sciences', 'Engineering', 'Computing', 'Business', 'Architecture & Design', 'Arts',
  'Education', 'Nursing & Health', 'Public Policy & Affairs', 'Other',
] as const
export type CollegeCategory = (typeof COLLEGE_CATEGORIES)[number]

/** Related CIP families, used to show "degrees awarded in related fields" next to a college category. */
export const CATEGORY_CIP: Partial<Record<CollegeCategory, string[]>> = {
  Engineering: ['14'], Computing: ['11'], Business: ['52'], 'Architecture & Design': ['04'],
  Arts: ['50'], Education: ['13'], 'Nursing & Health': ['51'],
}

/** Heuristic classification of a school/college name; override with `category` in schools.yaml. */
export function categorizeCollege(name: string): CollegeCategory {
  const n = name.toLowerCase()
  if (/nursing|health|medicine|medical/.test(n)) return 'Nursing & Health'
  if (/business|management|wharton|commerce|accountancy|finance/.test(n)) return 'Business'
  if (/engineering|applied science|polytechnic/.test(n)) return 'Engineering'
  if (/architect|design|planning/.test(n)) return 'Architecture & Design'
  if (/policy|global affairs|public affairs|foreign service|international affairs|government/.test(n)) return 'Public Policy & Affairs'
  if (/education|human development/.test(n)) return 'Education'
  if (/comput|information|data science/.test(n)) return 'Computing'
  if (/fine arts|performing|music|drama|dramatic|dance|cinematic|film|visual|\barts\b(?! and sciences| & sciences)/.test(n)) return 'Arts'
  if (/arts and sciences|arts & sciences|letters|liberal|humanities|natural sciences|^\w+ college$|college$|\bcollege\b/.test(n)) return 'Arts & Sciences'
  return 'Other'
}
