import { useMemo } from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { ATS_DISCLAIMER, runAtsCheck } from '@/utils/atsChecker'
import { ProgressRing } from '@/components/ui/Progress'
import { Button } from '@/components/ui/Button'
import { TEMPLATES } from '@/data/templates'

const ICON = {
  pass: <CheckCircle2 className="h-4 w-4 text-success" aria-label="Pass" />,
  warn: <AlertTriangle className="h-4 w-4 text-warning" aria-label="Needs attention" />,
  fail: <XCircle className="h-4 w-4 text-destructive" aria-label="Missing" />,
}

export default function AtsPanel({ resume, onJump, onUseTemplate }) {
  const report = useMemo(() => runAtsCheck(resume), [resume])
  const open = report.checks.filter((c) => c.status !== 'pass').length

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
        <ProgressRing value={report.score} label="Resume completeness" />
        <div>
          <h3 className="font-display text-lg font-semibold">Resume completeness</h3>
          <p className="text-sm text-muted-foreground">
            {open === 0 ? 'Everything on the checklist is covered.' : `${open} item${open === 1 ? '' : 's'} could be improved.`}
          </p>
        </div>
      </div>

      {report.recommend && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
          <p className="text-sm font-medium">Applying through an online portal?</p>
          <p className="mt-1 text-sm text-muted-foreground">{report.recommend.reason}</p>
          <Button size="sm" className="mt-3" onClick={() => onUseTemplate(report.recommend.templateId)}>
            Switch to {TEMPLATES[report.recommend.templateId].name}
          </Button>
        </div>
      )}

      <ul className="divide-y rounded-xl border bg-card">
        {report.checks.map((c) => (
          <li key={c.id} className="flex items-start gap-3 p-3">
            <span className="mt-0.5">{ICON[c.status]}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{c.label}</p>
              <p className="text-sm text-muted-foreground">{c.message}</p>
            </div>
            {c.status !== 'pass' && (
              <Button variant="ghost" size="sm" onClick={() => onJump(c.section)}>Fix</Button>
            )}
          </li>
        ))}
      </ul>

      <p className="flex gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {ATS_DISCLAIMER}
      </p>
    </div>
  )
}
