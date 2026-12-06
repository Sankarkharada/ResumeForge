import { useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { BadgeCheck, Check, FileDown, Layers, LayoutTemplate, Lock, Palette, SlidersHorizontal } from 'lucide-react'
import { Button, buttonClass } from '@/components/ui/Button'
import { ResumeThumbnail } from '@/preview/ResumeThumbnail'
import { createBlankResume } from '@/data/defaultResume'
import { createDemoData } from '@/data/demoResume'
import { TEMPLATES } from '@/data/templates'
import { useResumeStore } from '@/store/resumeStore'

const FEATURES = [
  { icon: Layers, title: 'Live A4 preview', text: 'Type on the left and watch a true-to-size A4 page update on the right, with real page breaks.' },
  { icon: LayoutTemplate, title: 'Eight templates, one set of data', text: 'Switch layouts whenever you like. Your content never moves, gets lost or needs retyping.' },
  { icon: FileDown, title: 'PDFs with selectable text', text: 'Exports are real text PDFs, not screenshots, so recruiters and parsers can copy and search them.' },
  { icon: BadgeCheck, title: 'Readiness checklist', text: 'See what is missing or thin, with a plain-language fix for each item. No made-up scores.' },
  { icon: Palette, title: 'Make it yours', text: 'Colour, font, sizes, spacing, margins and section order are all adjustable and resettable.' },
  { icon: Lock, title: 'Private by default', text: 'No account and no server. Resumes stay in your browser, and you can export or import JSON backups.' },
]

const STEPS = [
  { title: 'Pick a template', text: 'Start from any of eight layouts, with sample content if you want to see it filled in.' },
  { title: 'Fill in your details', text: 'Work through short sections for experience, education, projects and skills. Everything saves as you type.' },
  { title: 'Check and download', text: 'Run the checklist, tune the design, then download a clean PDF or print it.' },
]

const QUOTES = [
  { name: 'Priya N.', role: 'Recent graduate', text: 'I switched from a plain layout to the Fresher template and my projects finally got the space they deserved.' },
  { name: 'Rahul K.', role: 'Backend engineer', text: 'The ATS Classic export copies cleanly into every job form I tried. No more fixing pasted text.' },
  { name: 'Meera S.', role: 'Product designer', text: 'Timeline entries and skill tags gave my resume personality without breaking the page layout.' },
]

const FAQ = [
  { q: 'Is ResumeForge really free?', a: 'Yes. There are no accounts, subscriptions or watermarks. It runs entirely in your browser.' },
  { q: 'Where is my data stored?', a: 'In your browser\'s local storage on this device. Nothing is sent to a server. Clearing site data removes your resumes, so use Export JSON for backups.' },
  { q: 'Will my resume pass an ATS?', a: 'No tool can promise that. ATS Classic uses a single column, standard headings and plain text, which parsers generally handle well, and the checklist points out gaps. Real systems vary.' },
  { q: 'Can I switch templates without losing anything?', a: 'Yes. All templates read the same data. Switching only changes presentation.' },
  { q: 'Is the PDF text selectable?', a: 'Yes. PDFs are generated as real text using standard fonts. Characters outside Western European alphabets are not supported in PDF export yet.' },
  { q: 'Can I move my resumes to another computer?', a: 'Export a resume as JSON, then import it on the other device from the dashboard.' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const createResume = useResumeStore((s) => s.createResume)
  const reduce = useReducedMotion()
  const demo = useMemo(() => createDemoData(), [])
  const sample = (id) => createBlankResume({ name: TEMPLATES[id].name, templateId: id, data: demo })
  const heroSamples = useMemo(() => ['corporate', 'modern', 'creative'].map(sample), [demo]) // eslint-disable-line react-hooks/exhaustive-deps
  const showcase = useMemo(() => ['ats', 'minimal', 'technical', 'elegant'].map(sample), [demo]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.title = 'ResumeForge - Build a Resume That Gets You Noticed'
  }, [])

  const start = () => navigate(`/editor/${createResume({ name: 'My resume', templateId: 'modern' })}`)

  return (
    <>
      <section className="container grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
        <div>
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">Build a Resume That Gets You Noticed.</h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Pick a template, fill in your details and watch a print-ready A4 resume take shape. Download a clean PDF in minutes, free and without an account.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" onClick={start}>Start building</Button>
            <Link to="/templates" className={buttonClass('secondary', 'lg')}>Explore templates</Link>
          </div>
          <ul className="mt-8 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            {['No sign-up or watermark', 'Selectable-text PDF export', 'Saved automatically in your browser', 'Light and dark mode'].map((t) => (
              <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" aria-hidden="true" />{t}</li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto h-[420px] w-full max-w-[520px] sm:h-[520px]" aria-hidden="true">
          {heroSamples.map((r, i) => (
            <motion.div
              key={r.id}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              className="absolute w-[58%] overflow-hidden rounded-md border bg-white shadow-sheet"
              style={{ left: `${i * 18}%`, top: `${[14, 0, 20][i]}%`, zIndex: i, rotate: [-4, 1, 5][i] }}
            >
              <ResumeThumbnail resume={r} />
            </motion.div>
          ))}
        </div>
      </section>

      <section id="features" className="scroll-mt-20 border-t py-16">
        <div className="container">
          <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight">Everything you need, nothing you have to pay for</h2>
          <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-4 border-t pt-5">
                <f.icon className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <dt className="font-display font-semibold">{f.title}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">{f.text}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="how" className="scroll-mt-20 border-t bg-muted/50 py-16">
        <div className="container">
          <h2 className="font-display text-3xl font-bold tracking-tight">How it works</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-display font-bold text-primary-foreground">{i + 1}</span>
                <h3 className="mt-4 font-display text-lg font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-16">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-bold tracking-tight">Templates for every kind of job search</h2>
            <Link to="/templates" className={buttonClass('secondary')}>See all eight</Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {showcase.map((r) => (
              <li key={r.id}>
                <Link to="/templates" className="block rounded-xl border bg-muted/60 p-3 transition-shadow hover:shadow-soft" aria-label={`${r.name} template`}>
                  <ResumeThumbnail resume={r} className="rounded shadow-sheet" />
                </Link>
                <p className="mt-2 text-sm font-medium">{r.name}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t bg-muted/50 py-16">
        <div className="container">
          <h2 className="font-display text-3xl font-bold tracking-tight">What people say</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {QUOTES.map((q) => (
              <figure key={q.name} className="border-l-2 border-primary pl-5">
                <blockquote className="text-sm leading-relaxed">&ldquo;{q.text}&rdquo;</blockquote>
                <figcaption className="mt-3 text-sm text-muted-foreground"><span className="font-medium text-foreground">{q.name}</span>, {q.role}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-6 text-xs text-muted-foreground">Sample testimonials shown for demonstration.</p>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 py-16">
        <div className="container max-w-3xl">
          <h2 className="font-display text-3xl font-bold tracking-tight">Frequently asked questions</h2>
          <div className="mt-8 divide-y rounded-xl border">
            {FAQ.map((f) => (
              <details key={f.q} className="group p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {f.q}
                  <SlidersHorizontal className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t bg-primary py-14 text-primary-foreground">
        <div className="container flex flex-wrap items-center justify-between gap-6">
          <h2 className="max-w-xl font-display text-3xl font-bold tracking-tight">Your next application starts with a better resume.</h2>
          <Button size="lg" variant="secondary" onClick={start} className="text-foreground">Start building</Button>
        </div>
      </section>
    </>
  )
}
