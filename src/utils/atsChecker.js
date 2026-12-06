import { sectionHasContent } from '@/utils/resumeData'
import { bulletLines } from '@/utils/text'
import { getTemplate } from '@/data/templates'

export const ATS_DISCLAIMER =
  'This is a completeness and formatting checklist, not an ATS score. Real applicant tracking systems differ, and no tool can guarantee how a specific one will read your resume.'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const countSkills = (skills) => Object.values(skills).reduce((n, a) => n + (a?.length || 0), 0)

/** Share of key fields filled in (0-100). Used for the dashboard progress bar. */
export function getCompletion(resume) {
  const { data } = resume
  const p = data.personal
  const checks = [
    !!p.fullName.trim(),
    !!p.title.trim(),
    EMAIL_RE.test(p.email.trim()),
    !!p.phone.trim(),
    !!p.location.trim(),
    p.summary.trim().length >= 60,
    sectionHasContent('education', data),
    sectionHasContent('experience', data) || sectionHasContent('projects', data),
    countSkills(data.skills) >= 3,
    !!(p.linkedin.trim() || p.github.trim() || p.portfolio.trim()),
  ]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}

const result = (id, label, weight, status, message, section) => ({ id, label, weight, status, message, section })

export function runAtsCheck(resume) {
  const { data } = resume
  const p = data.personal
  const tpl = getTemplate(resume.templateId)
  const summaryLen = p.summary.trim().length
  const bullets = [
    ...data.experience.flatMap((e) => [...bulletLines(e.responsibilities), ...bulletLines(e.achievements)]),
    ...data.projects.flatMap((x) => bulletLines(x.description)),
  ]
  const measurable = bullets.filter((b) => /\d/.test(b)).length
  const hasExp = sectionHasContent('experience', data)
  const hasProj = sectionHasContent('projects', data)
  const skillCount = countSkills(data.skills)
  const datedExp = data.experience.filter((e) => e.position || e.company)
  const missingDates = datedExp.filter((e) => !e.startDate).length

  const checks = [
    result('name', 'Name', 10, p.fullName.trim() ? 'pass' : 'fail', p.fullName.trim() ? 'Name is present.' : 'Add your full name at the top.', 'personal'),
    result('email', 'Email', 10, EMAIL_RE.test(p.email.trim()) ? 'pass' : 'fail', EMAIL_RE.test(p.email.trim()) ? 'A valid email address is present.' : 'Add a valid email address so recruiters can reach you.', 'personal'),
    result('phone', 'Phone', 6, p.phone.trim() ? 'pass' : 'warn', p.phone.trim() ? 'Phone number is present.' : 'Add a phone number.', 'personal'),
    result('location', 'Location', 3, p.location.trim() ? 'pass' : 'warn', p.location.trim() ? 'Location is present.' : 'Add your city and country.', 'personal'),
    result('links', 'Profile links', 4, p.linkedin.trim() || p.github.trim() || p.portfolio.trim() ? 'pass' : 'warn', p.linkedin.trim() || p.github.trim() || p.portfolio.trim() ? 'At least one profile link is present.' : 'Add a LinkedIn, GitHub or portfolio link.', 'personal'),
    result('summary', 'Professional summary', 10, !summaryLen ? 'fail' : summaryLen < 120 || summaryLen > 600 ? 'warn' : 'pass', !summaryLen ? 'Add a 2-4 sentence professional summary.' : summaryLen < 120 ? 'Your summary is very short. Aim for 2-4 sentences.' : summaryLen > 600 ? 'Your summary is long. Trim it to 2-4 sentences.' : 'Summary length looks good.', 'personal'),
    result('education', 'Education', 10, sectionHasContent('education', data) ? 'pass' : 'fail', sectionHasContent('education', data) ? 'Education is listed.' : 'Add your education.', 'education'),
    result('experience', 'Work experience', 14, hasExp ? 'pass' : hasProj ? 'warn' : 'fail', hasExp ? 'Work experience is listed.' : hasProj ? 'No work experience. Your projects stand in for it; consider the Fresher template.' : 'Add work experience, internships or projects.', 'experience'),
    result('dates', 'Dates on experience', 4, !hasExp || missingDates === 0 ? 'pass' : 'warn', !hasExp || missingDates === 0 ? 'Experience entries have start dates.' : `${missingDates} experience ${missingDates === 1 ? 'entry is' : 'entries are'} missing a start date.`, 'experience'),
    result('skills', 'Skills', 10, skillCount === 0 ? 'fail' : skillCount < 6 ? 'warn' : 'pass', skillCount === 0 ? 'Add the skills relevant to the jobs you want.' : skillCount < 6 ? 'List at least 6 relevant skills.' : 'A solid skills list is present.', 'skills'),
    result('projects', 'Projects', 5, hasProj ? 'pass' : 'warn', hasProj ? 'Projects are listed.' : 'Add one or two projects that show your skills.', 'projects'),
    result('certs', 'Certifications', 2, sectionHasContent('certifications', data) ? 'pass' : 'warn', sectionHasContent('certifications', data) ? 'Certifications are listed.' : 'Optional: add certifications relevant to the role.', 'certifications'),
    result('metrics', 'Measurable results', 6, bullets.length === 0 ? 'warn' : measurable >= 2 ? 'pass' : 'warn', bullets.length === 0 ? 'Add bullet points describing what you did.' : measurable >= 2 ? 'Several bullets include numbers.' : 'Add numbers (%, users, time saved) to at least two bullets.', 'experience'),
    result('template', 'Template', 6, tpl.atsSafe ? 'pass' : 'warn', tpl.atsSafe ? 'You are using the ATS Classic template.' : 'This template uses colour or layout styling. For online job portals, ATS Classic is the safest choice.', 'design'),
  ]
  if (p.photo && !tpl.atsSafe) {
    checks.push(result('photo', 'Photo', 2, 'warn', 'Many application systems ignore or mishandle photos. Consider removing it for online applications.', 'personal'))
  }

  const total = checks.reduce((n, c) => n + c.weight, 0)
  const earned = checks.reduce((n, c) => n + c.weight * (c.status === 'pass' ? 1 : c.status === 'warn' ? 0.5 : 0), 0)
  const score = Math.round((earned / total) * 100)
  const suggestions = checks.filter((c) => c.status !== 'pass').map((c) => c.message)
  const recommend = tpl.atsSafe
    ? null
    : { templateId: 'ats', reason: 'ATS Classic uses a single column, standard headings and no graphics.' }

  return { score, checks, suggestions, recommend }
}
