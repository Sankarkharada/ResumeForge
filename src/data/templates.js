/**
 * Template configuration. All eight templates share one layout engine
 * (src/templates/engine.jsx) and one data model; these options only change
 * how the same data is presented.
 */

export const FONTS = {
  sans: {
    id: 'sans',
    label: 'Helvetica (sans-serif)',
    pdf: 'Helvetica',
    css: 'Helvetica, Arial, "Liberation Sans", sans-serif',
  },
  serif: {
    id: 'serif',
    label: 'Times (serif)',
    pdf: 'Times-Roman',
    css: '"Times New Roman", Times, "Liberation Serif", serif',
  },
  mono: {
    id: 'mono',
    label: 'Courier (monospace)',
    pdf: 'Courier',
    css: '"Courier New", Courier, "Liberation Mono", monospace',
  },
}

export const FONT_LIST = Object.values(FONTS)
export const getFont = (id) => FONTS[id] ?? FONTS.sans

/** Maps the PDF font names used in styles to CSS stacks for the HTML preview. */
export const PDF_FONT_TO_CSS = {
  Helvetica: FONTS.sans.css,
  'Times-Roman': FONTS.serif.css,
  Courier: FONTS.mono.css,
}

const ORDER_GENERAL = [
  'summary', 'experience', 'education', 'projects', 'skills', 'certifications',
  'achievements', 'languages', 'volunteer', 'publications', 'interests',
]
const ORDER_ATS = [
  'summary', 'experience', 'education', 'skills', 'projects', 'certifications',
  'achievements', 'languages', 'volunteer', 'publications', 'interests',
]
const ORDER_FRESHER = [
  'summary', 'education', 'projects', 'skills', 'experience', 'certifications',
  'achievements', 'volunteer', 'languages', 'publications', 'interests',
]
const ORDER_TECH = [
  'summary', 'skills', 'experience', 'projects', 'education', 'certifications',
  'achievements', 'publications', 'languages', 'volunteer', 'interests',
]

export const TEMPLATES = {
  modern: {
    id: 'modern',
    name: 'Modern Professional',
    description: 'A solid colour header, bold section bars and soft skill tags. Photo optional.',
    tags: ['Colour header', 'Skill tags'],
    color: '#0b6b66', font: 'sans', headingSize: 11, lineHeight: 1.4, spacing: 14, margin: 40,
    header: 'card', rule: 'none', heading: 'bar', skills: 'chips', entry: 'classic',
    order: ORDER_GENERAL, photo: true, chip: 'soft',
  },
  ats: {
    id: 'ats',
    name: 'ATS Classic',
    description: 'Plain black-and-white single column with standard headings. No graphics, no photo.',
    tags: ['ATS-safe', 'No photo'],
    color: '#111827', font: 'sans', headingSize: 11, lineHeight: 1.35, spacing: 12, margin: 40,
    header: 'center', rule: 'thin', heading: 'rule', skills: 'lines', entry: 'classic',
    order: ORDER_ATS, photo: false, atsSafe: true, showUrls: true, nameColor: 'ink',
  },
  minimal: {
    id: 'minimal',
    name: 'Minimalist',
    description: 'Generous white space, light type and hairline dividers. Dates sit under each title.',
    tags: ['Spacious', 'Hairline dividers'],
    color: '#374151', font: 'sans', headingSize: 9.5, lineHeight: 1.55, spacing: 24, margin: 52,
    header: 'left', rule: 'none', heading: 'hairline', skills: 'inline', entry: 'stacked',
    order: ORDER_GENERAL, photo: false, nameColor: 'ink', lightName: true,
  },
  corporate: {
    id: 'corporate',
    name: 'Corporate Executive',
    description: 'Serif type, a navy rule under an upper-case name, and shaded section bands.',
    tags: ['Serif', 'Navy accents'],
    color: '#1e3a5f', font: 'serif', headingSize: 11, lineHeight: 1.4, spacing: 13, margin: 42,
    header: 'left', rule: 'thick', heading: 'band', skills: 'lines', entry: 'classic',
    order: ORDER_GENERAL, photo: false, italicSub: true, nameCaps: true, nameSpacing: 1.5,
  },
  creative: {
    id: 'creative',
    name: 'Creative Professional',
    description: 'Large name, pill-shaped headings, timeline entries and solid skill tags.',
    tags: ['Pill headings', 'Timeline'],
    color: '#be185d', font: 'sans', headingSize: 10, lineHeight: 1.4, spacing: 14, margin: 40,
    header: 'creative', rule: 'accent', heading: 'pill', skills: 'chips', entry: 'timeline',
    order: ORDER_GENERAL, photo: true, chip: 'solid',
  },
  fresher: {
    id: 'fresher',
    name: 'Fresher / Student',
    description: 'Education and projects sit in highlighted panels at the top. Ideal for first jobs.',
    tags: ['Education first', 'Project panels'],
    color: '#2563eb', font: 'sans', headingSize: 11, lineHeight: 1.4, spacing: 12, margin: 38,
    header: 'split', rule: 'thick', heading: 'underline', skills: 'chips', entry: 'classic',
    order: ORDER_FRESHER, photo: true, chip: 'soft', featured: ['education', 'projects'],
  },
  technical: {
    id: 'technical',
    name: 'Technical Resume',
    description: 'Monospace name and headings, a skills panel right after the summary, visible links.',
    tags: ['Skills first', 'Monospace'],
    color: '#0369a1', font: 'sans', headingSize: 10, lineHeight: 1.38, spacing: 13, margin: 38, headingFont: 'mono',
    header: 'tech', rule: 'thin', heading: 'tech', skills: 'lines', entry: 'classic',
    order: ORDER_TECH, photo: false, showUrls: true, skillsPanel: true,
  },
  elegant: {
    id: 'elegant',
    name: 'Elegant Professional',
    description: 'Centred serif name, spaced small-caps headings and fine rules.',
    tags: ['Centred serif', 'Fine rules'],
    color: '#5b3f8c', font: 'serif', headingSize: 10.5, lineHeight: 1.45, spacing: 17, margin: 46,
    header: 'center', rule: 'thin', heading: 'center', skills: 'inline', entry: 'classic',
    order: ORDER_GENERAL, photo: false, italicSub: true, nameCaps: true, nameSpacing: 2.5,
  },
}

export const TEMPLATE_LIST = Object.values(TEMPLATES)
export const getTemplate = (id) => TEMPLATES[id] ?? TEMPLATES.modern

export const COLOR_PRESETS = [
  '#0b6b66', '#1e3a5f', '#2563eb', '#0369a1', '#5b3f8c',
  '#be185d', '#b91c1c', '#b45309', '#166534', '#111827',
]
