import { v4 as uuid } from 'uuid'
import { emptyData } from './defaultResume'

/** Fictional sample content so people can explore the app straight away. */
export function createDemoData() {
  const data = emptyData()
  data.personal = {
    fullName: 'Ananya Rao',
    title: 'Full-Stack Developer',
    email: 'ananya.rao@example.com',
    phone: '+91 98765 43210',
    location: 'Hyderabad, India',
    linkedin: 'linkedin.com/in/ananyarao',
    github: 'github.com/ananyarao',
    portfolio: 'ananyarao.dev',
    summary:
      'Full-stack developer with 3 years of experience building fast, accessible web applications with React and Node.js. Shipped features used by 40,000+ customers, cut page load times by 40%, and mentored two junior engineers. Looking for a product team where I can own features end to end.',
    photo: '',
  }
  data.experience = [
    {
      id: uuid(), position: 'Software Engineer', company: 'Northwind Technologies', type: 'Full-time',
      location: 'Hyderabad, India', startDate: '2023-01', endDate: '', current: true,
      responsibilities:
        'Built a React and TypeScript analytics dashboard used by 40,000+ customers\nReduced API response time by 35% by introducing Redis caching and query indexing\nLed migration of a legacy jQuery admin panel to React with zero downtime\nMentored two junior engineers through code reviews and pairing sessions',
      achievements: 'Received the 2024 Engineering Excellence Award for the dashboard launch',
    },
    {
      id: uuid(), position: 'Frontend Developer Intern', company: 'BrightPixel Studio', type: 'Internship',
      location: 'Remote', startDate: '2022-05', endDate: '2022-12', current: false,
      responsibilities:
        'Developed 12 reusable UI components adopted across 4 client projects\nImproved Lighthouse accessibility scores from 72 to 96 on the main marketing site\nWrote unit tests that raised coverage from 38% to 71%',
      achievements: '',
    },
  ]
  data.education = [
    {
      id: uuid(), institution: 'Osmania University', degree: 'B.Tech', field: 'Computer Science and Engineering',
      grade: '8.7 CGPA', startDate: '2019-08', endDate: '2023-05',
      description: 'Relevant coursework: Data Structures, Databases, Operating Systems, Computer Networks',
    },
  ]
  data.projects = [
    {
      id: uuid(), title: 'CampusConnect', technologies: 'React, Node.js, MongoDB, Socket.IO',
      github: 'github.com/ananyarao/campusconnect', demo: 'campusconnect.ananyarao.dev',
      description:
        'Event discovery platform used by 2,000+ students across 3 colleges\nReal-time RSVP and chat built with WebSockets\nDeployed on Vercel with automated CI checks',
    },
    {
      id: uuid(), title: 'BudgetBee', technologies: 'Next.js, PostgreSQL, Chart.js',
      github: 'github.com/ananyarao/budgetbee', demo: '',
      description: 'Personal finance tracker with monthly insights and CSV import.',
    },
  ]
  data.skills = {
    languages: ['JavaScript', 'TypeScript', 'Python', 'SQL'],
    frameworks: ['React', 'Next.js', 'Node.js', 'Express', 'Tailwind CSS'],
    tools: ['Git', 'Docker', 'Figma', 'Postman'],
    technologies: ['REST APIs', 'PostgreSQL', 'MongoDB', 'AWS', 'CI/CD'],
    soft: ['Communication', 'Mentoring', 'Problem solving'],
  }
  data.certifications = [
    { id: uuid(), name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', date: '2023-09', url: 'aws.amazon.com/certification' },
  ]
  data.achievements = [
    { id: uuid(), title: 'Smart India Hackathon finalist', date: '2022-03', description: 'Top 10 of 1,200 teams nationwide.' },
  ]
  data.languages = [
    { id: uuid(), name: 'English', level: 'Fluent' },
    { id: uuid(), name: 'Telugu', level: 'Native' },
    { id: uuid(), name: 'Hindi', level: 'Professional' },
  ]
  data.interests = ['Open source', 'Chess', 'Photography']
  return data
}
