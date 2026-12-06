import { TagInput } from '@/components/ui/TagInput'
import { useResumeStore } from '@/store/resumeStore'

export default function InterestsForm({ resume }) {
  const updateSection = useResumeStore((s) => s.updateSection)
  return (
    <TagInput
      label="Interests"
      values={resume.data.interests}
      suggestions={['Open source', 'Reading', 'Travel', 'Photography', 'Chess']}
      placeholder="e.g. Open source"
      max={20}
      onChange={(list) => updateSection(resume.id, 'interests', list)}
    />
  )
}
