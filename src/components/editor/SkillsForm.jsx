import { SKILL_CATEGORIES } from '@/data/sections'
import { TagInput } from '@/components/ui/TagInput'
import { useResumeStore } from '@/store/resumeStore'

export default function SkillsForm({ resume }) {
  const updateSection = useResumeStore((s) => s.updateSection)
  const skills = resume.data.skills
  return (
    <div className="space-y-4">
      {SKILL_CATEGORIES.map((c) => (
        <TagInput
          key={c.key}
          label={c.label}
          values={skills[c.key] ?? []}
          suggestions={c.suggestions}
          onChange={(list) => updateSection(resume.id, 'skills', { ...skills, [c.key]: list })}
        />
      ))}
    </div>
  )
}
