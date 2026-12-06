import { v4 as uuid } from 'uuid'

const f = (name, label, type = 'text', extra = {}) => ({ name, label, type, ...extra })

export const EMPLOYMENT_TYPES = ['', 'Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance']
export const LANGUAGE_LEVELS = ['Native', 'Fluent', 'Professional', 'Intermediate', 'Basic']

export const SECTION_TITLES = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  education: 'Education',
  projects: 'Projects',
  skills: 'Skills',
  certifications: 'Certifications',
  achievements: 'Achievements',
  languages: 'Languages',
  volunteer: 'Volunteer Experience',
  publications: 'Publications',
  interests: 'Interests',
}

export const SKILL_CATEGORIES = [
  { key: 'languages', label: 'Programming Languages', suggestions: ['JavaScript', 'Python', 'Java', 'TypeScript', 'C++', 'SQL'] },
  { key: 'frameworks', label: 'Frameworks', suggestions: ['React', 'Node.js', 'Express', 'Django', 'Spring Boot', 'Tailwind CSS'] },
  { key: 'tools', label: 'Tools', suggestions: ['Git', 'Docker', 'VS Code', 'Postman', 'Figma', 'Jira'] },
  { key: 'technologies', label: 'Technologies', suggestions: ['REST APIs', 'MongoDB', 'PostgreSQL', 'AWS', 'CI/CD', 'Linux'] },
  { key: 'soft', label: 'Soft Skills', suggestions: ['Communication', 'Teamwork', 'Problem solving', 'Leadership', 'Time management'] },
]

export const PERSONAL_FIELDS = [
  f('fullName', 'Full name', 'text', { required: true, max: 80, placeholder: 'Ananya Rao', autoComplete: 'name' }),
  f('title', 'Professional title', 'text', { max: 100, placeholder: 'Full-Stack Developer' }),
  f('email', 'Email', 'email', { required: true, max: 120, placeholder: 'ananya.rao@email.com', autoComplete: 'email' }),
  f('phone', 'Phone', 'tel', { max: 30, placeholder: '+91 98765 43210', autoComplete: 'tel' }),
  f('location', 'Location', 'text', { max: 80, placeholder: 'Hyderabad, India' }),
  f('linkedin', 'LinkedIn', 'url', { max: 160, placeholder: 'linkedin.com/in/ananyarao' }),
  f('github', 'GitHub', 'url', { max: 160, placeholder: 'github.com/ananyarao' }),
  f('portfolio', 'Portfolio', 'url', { max: 160, placeholder: 'ananyarao.dev' }),
  f('summary', 'Profile summary', 'textarea', {
    max: 600, rows: 4, span: 2,
    placeholder: 'Full-stack developer with 3 years of experience building fast, accessible web apps...',
    hint: '2-4 sentences: who you are, what you do best, what you want next.',
  }),
]

export const LIST_SECTIONS = {
  experience: {
    label: 'Work experience', noun: 'position', titleKey: 'position', subKey: 'company',
    fields: [
      f('position', 'Job title', 'text', { required: true, max: 100, placeholder: 'Software Engineer' }),
      f('company', 'Company', 'text', { required: true, max: 100, placeholder: 'Acme Technologies' }),
      f('type', 'Employment type', 'select', { options: EMPLOYMENT_TYPES }),
      f('location', 'Location', 'text', { max: 80, placeholder: 'Bengaluru, India' }),
      f('startDate', 'Start date', 'month'),
      f('endDate', 'End date', 'month', { disabledWhen: 'current' }),
      f('current', 'I currently work here', 'checkbox', { span: 2 }),
      f('responsibilities', 'Responsibilities', 'textarea', {
        max: 1500, rows: 5, span: 2, hint: 'One bullet per line.',
        placeholder: 'Built a React dashboard used by 40k customers\nReduced API latency by 35% with caching',
      }),
      f('achievements', 'Achievements', 'textarea', {
        max: 1000, rows: 3, span: 2, hint: 'One bullet per line. Numbers make them stronger.',
        placeholder: 'Won the 2024 engineering excellence award',
      }),
    ],
    empty: () => ({ id: uuid(), position: '', company: '', type: '', location: '', startDate: '', endDate: '', current: false, responsibilities: '', achievements: '' }),
  },
  education: {
    label: 'Education', noun: 'education entry', titleKey: 'institution', subKey: 'degree',
    fields: [
      f('institution', 'Institution', 'text', { required: true, max: 120, placeholder: 'Osmania University' }),
      f('degree', 'Degree', 'text', { required: true, max: 100, placeholder: 'B.Tech' }),
      f('field', 'Field of study', 'text', { max: 100, placeholder: 'Computer Science' }),
      f('grade', 'CGPA / percentage', 'text', { max: 30, placeholder: '8.7 CGPA' }),
      f('startDate', 'Start date', 'month'),
      f('endDate', 'End date (or expected)', 'month'),
      f('description', 'Description', 'textarea', {
        max: 600, rows: 3, span: 2, hint: 'Optional. One bullet per line for coursework or honours.',
        placeholder: 'Relevant coursework: Data Structures, Databases, Operating Systems',
      }),
    ],
    empty: () => ({ id: uuid(), institution: '', degree: '', field: '', grade: '', startDate: '', endDate: '', description: '' }),
  },
  projects: {
    label: 'Projects', noun: 'project', titleKey: 'title', subKey: 'technologies',
    fields: [
      f('title', 'Project title', 'text', { required: true, max: 100, placeholder: 'Campus Events App' }),
      f('technologies', 'Technologies used', 'text', { max: 160, placeholder: 'React, Node.js, MongoDB' }),
      f('github', 'GitHub link', 'url', { max: 160, placeholder: 'github.com/ananyarao/events' }),
      f('demo', 'Live demo link', 'url', { max: 160, placeholder: 'events.ananyarao.dev' }),
      f('description', 'Description', 'textarea', {
        max: 900, rows: 4, span: 2, hint: 'One bullet per line, or a short paragraph.',
        placeholder: 'Built a event discovery app used by 2,000 students\nAdded real-time RSVP updates with WebSockets',
      }),
    ],
    empty: () => ({ id: uuid(), title: '', technologies: '', github: '', demo: '', description: '' }),
  },
  certifications: {
    label: 'Certifications', noun: 'certification', titleKey: 'name', subKey: 'issuer',
    fields: [
      f('name', 'Certification name', 'text', { required: true, max: 120, placeholder: 'AWS Certified Cloud Practitioner' }),
      f('issuer', 'Issuing organization', 'text', { max: 100, placeholder: 'Amazon Web Services' }),
      f('date', 'Issue date', 'month'),
      f('url', 'Credential link', 'url', { max: 200, placeholder: 'credly.com/badges/...' }),
    ],
    empty: () => ({ id: uuid(), name: '', issuer: '', date: '', url: '' }),
  },
  achievements: {
    label: 'Achievements', noun: 'achievement', titleKey: 'title', subKey: 'date',
    fields: [
      f('title', 'Achievement', 'text', { required: true, max: 120, placeholder: 'Smart India Hackathon finalist' }),
      f('date', 'Date', 'month'),
      f('description', 'Description', 'textarea', { max: 400, rows: 3, span: 2, placeholder: 'Top 10 of 1,200 teams nationwide.' }),
    ],
    empty: () => ({ id: uuid(), title: '', date: '', description: '' }),
  },
  languages: {
    label: 'Languages', noun: 'language', titleKey: 'name', subKey: 'level',
    fields: [
      f('name', 'Language', 'text', { required: true, max: 40, placeholder: 'English' }),
      f('level', 'Proficiency', 'select', { options: LANGUAGE_LEVELS }),
    ],
    empty: () => ({ id: uuid(), name: '', level: 'Fluent' }),
  },
  volunteer: {
    label: 'Volunteer experience', noun: 'role', titleKey: 'role', subKey: 'organization',
    fields: [
      f('role', 'Role', 'text', { required: true, max: 100, placeholder: 'Event Volunteer' }),
      f('organization', 'Organization', 'text', { max: 100, placeholder: 'Teach For Change' }),
      f('startDate', 'Start date', 'month'),
      f('endDate', 'End date', 'month'),
      f('description', 'Description', 'textarea', { max: 600, rows: 3, span: 2, placeholder: 'Taught weekend coding classes to 30 students.' }),
    ],
    empty: () => ({ id: uuid(), role: '', organization: '', startDate: '', endDate: '', description: '' }),
  },
  publications: {
    label: 'Publications', noun: 'publication', titleKey: 'title', subKey: 'publisher',
    fields: [
      f('title', 'Title', 'text', { required: true, max: 160, placeholder: 'Scaling real-time apps with WebSockets' }),
      f('publisher', 'Publisher / journal', 'text', { max: 100, placeholder: 'IEEE Access' }),
      f('date', 'Date', 'month'),
      f('url', 'Link', 'url', { max: 200, placeholder: 'doi.org/10.1000/xyz' }),
      f('description', 'Description', 'textarea', { max: 400, rows: 2, span: 2 }),
    ],
    empty: () => ({ id: uuid(), title: '', publisher: '', date: '', url: '', description: '' }),
  },
}

/** Items inside a user-created custom section. */
export const CUSTOM_ITEM = {
  label: 'Custom section', noun: 'item', titleKey: 'heading', subKey: 'subheading',
  fields: [
    f('heading', 'Heading', 'text', { required: true, max: 120, placeholder: 'e.g. Speaker, DevFest Hyderabad' }),
    f('subheading', 'Subheading', 'text', { max: 120 }),
    f('date', 'Date', 'month'),
    f('description', 'Description', 'textarea', { max: 600, rows: 3, span: 2, hint: 'One bullet per line, or a short paragraph.' }),
  ],
  empty: () => ({ id: uuid(), heading: '', subheading: '', date: '', description: '' }),
}

/** Sections shown in the editor, in order. `list` means it uses LIST_SECTIONS. */
export const EDITOR_SECTIONS = [
  { key: 'personal', label: 'Personal information', icon: 'User' },
  { key: 'experience', label: 'Work experience', icon: 'Briefcase', list: true },
  { key: 'education', label: 'Education', icon: 'GraduationCap', list: true },
  { key: 'projects', label: 'Projects', icon: 'FolderGit2', list: true },
  { key: 'skills', label: 'Skills', icon: 'Wrench' },
  { key: 'certifications', label: 'Certifications', icon: 'BadgeCheck', list: true },
  { key: 'achievements', label: 'Achievements', icon: 'Trophy', list: true },
  { key: 'languages', label: 'Languages', icon: 'Languages', list: true, additional: true },
  { key: 'volunteer', label: 'Volunteer experience', icon: 'HeartHandshake', list: true, additional: true },
  { key: 'publications', label: 'Publications', icon: 'BookOpen', list: true, additional: true },
  { key: 'interests', label: 'Interests', icon: 'Sparkles', additional: true },
  { key: 'custom', label: 'Custom sections', icon: 'LayoutList', additional: true },
]
