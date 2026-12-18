/** Quest map: grade-by-grade milestones for an international (Canadian) applicant, plus badges. */
export type Quest = { id: string; grade: 9 | 10 | 11 | 12; when: string; title: string; tip: string }
export const QUESTS: Quest[] = [
  { id: 'g9-grades', grade: 9, when: 'All year', title: 'Build strong grades', tip: 'Grades from Grade 9 on are on your transcript. Ask teachers how to improve early.' },
  { id: 'g9-activity', grade: 9, when: 'Fall', title: 'Pick 1–2 activities you actually enjoy', tip: 'Depth beats a long list. Sports, music, coding, volunteering — anything you stick with.' },
  { id: 'g9-service', grade: 9, when: 'Year-round', title: 'Do one thing that helps others', tip: 'Volunteering, tutoring or helping at home all count. Log it in the Growth tab.' },
  { id: 'g9-read', grade: 9, when: 'Spring', title: 'Browse 5 schools on myUni', tip: 'Just look around. Notice what makes you curious.' },
  { id: 'g10-rigor', grade: 10, when: 'Fall', title: 'Take challenging courses (AP / IB / honours)', tip: 'Ask your counsellor which advanced courses your school offers.' },
  { id: 'g10-reflect', grade: 10, when: 'Any time', title: 'Write what you learned from an activity', tip: 'A few lines in the Growth journal now become real stories for your essays later.' },
  { id: 'g10-psat', grade: 10, when: 'Oct', title: 'Try a practice SAT or PSAT', tip: 'Free practice on Khan Academy. It is only a baseline.' },
  { id: 'g10-majors', grade: 10, when: 'Spring', title: 'Explore majors in the Compare → By major tab', tip: 'See which schools are big in the fields you like.' },
  { id: 'g11-lead', grade: 11, when: 'Fall', title: 'Take on a role you care about', tip: 'Leadership can be leading a club, a team, a project or looking after a sibling. Quality over title.' },
  { id: 'g11-test', grade: 11, when: 'Spring', title: 'Take the SAT or ACT', tip: 'Plan a retake in the fall if you are close to your dream range.' },
  { id: 'g11-list', grade: 11, when: 'Spring', title: 'Build a list of 8–12 schools', tip: 'Mix dream, strong-chance and backup. Check cost for international students.' },
  { id: 'g11-english', grade: 11, when: 'Spring', title: 'Check if an English test applies to you', tip: 'Many schools waive it for English-medium schooling; check each school, especially if you studied in Quebec.' },
  { id: 'g11-recs', grade: 11, when: 'End of year', title: 'Ask two teachers for recommendations', tip: 'Ask before summer. Give them a short list of what you are proud of.' },
  { id: 'g11-essay', grade: 11, when: 'Summer', title: 'Brainstorm your personal essay', tip: 'Write a messy first draft about something that shaped you.' },
  { id: 'g12-essay', grade: 12, when: 'Sep', title: 'Finish the Common App personal essay', tip: 'Read it aloud. Ask one trusted person for feedback.' },
  { id: 'g12-supp', grade: 12, when: 'Oct', title: 'Write supplemental essays', tip: 'Each school asks “why us?” — use specifics from their pages.' },
  { id: 'g12-aid', grade: 12, when: 'Oct–Nov', title: 'Plan international aid (CSS Profile, not FAFSA)', tip: 'Check need-blind vs need-aware, and apply for aid with your application — it often cannot be added later.' },
  { id: 'g12-early', grade: 12, when: 'Nov 1', title: 'Submit early applications (if any)', tip: 'ED is binding; REA/EA are not. Confirm each school’s rules.' },
  { id: 'g12-regular', grade: 12, when: 'Jan', title: 'Submit regular applications', tip: 'Submit a few days before the deadline. Servers get busy at midnight.' },
  { id: 'g12-grades', grade: 12, when: 'Feb–Mar', title: 'Send mid-year grades and scores', tip: 'Ask your counsellor to send the mid-year report.' },
  { id: 'g12-decide', grade: 12, when: 'Apr–May 1', title: 'Compare offers and deposit by May 1', tip: 'Compare total cost in CAD, not just tuition. Then celebrate!' },
]
export const GRADES = [9, 10, 11, 12] as const

export type BadgeCtx = { done: number; total: number; listSize: number; hasScore: boolean; dreams: number }
export const BADGES: { id: string; name: string; icon: 'star' | 'diamond' | 'heart' | 'book' | 'chest' | 'orb'; how: string; earned: (c: BadgeCtx) => boolean }[] = [
  { id: 'first', name: 'First Step', icon: 'orb', how: 'Finish your first quest', earned: (c) => c.done >= 1 },
  { id: 'dreamer', name: 'Dreamer', icon: 'heart', how: 'Pick a dream school', earned: (c) => c.dreams >= 1 },
  { id: 'scout', name: 'Scout', icon: 'book', how: 'Add 5 schools to your list', earned: (c) => c.listSize >= 5 },
  { id: 'tester', name: 'Test Taker', icon: 'diamond', how: 'Enter your SAT or ACT score', earned: (c) => c.hasScore },
  { id: 'half', name: 'Halfway There', icon: 'chest', how: 'Complete half the quests', earned: (c) => c.total > 0 && c.done / c.total >= 0.5 },
  { id: 'master', name: 'Application Master', icon: 'star', how: 'Complete every quest', earned: (c) => c.total > 0 && c.done === c.total },
]
