import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Eye, EyeOff, GripVertical } from 'lucide-react'
import { SECTION_TITLES } from '@/data/sections'
import { isCustomKey, sectionHasContent } from '@/utils/resumeData'
import { useResumeStore } from '@/store/resumeStore'
import { cn } from '@/lib/utils'

function Row({ id, label, empty, hidden, onToggle }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn('flex items-center gap-2 rounded-lg border bg-card p-1.5', isDragging && 'z-10 shadow-sheet')}
    >
      <button
        type="button"
        className="flex h-8 w-8 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:bg-muted active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        aria-label={`Reorder ${label}. Press space, then use arrow keys.`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <span className={cn('flex-1 text-sm', (hidden || empty) && 'text-muted-foreground')}>
        {label}
        {empty && <span className="ml-2 text-xs">(empty)</span>}
      </span>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={!hidden}
        aria-label={hidden ? `Show ${label}` : `Hide ${label}`}
        className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted"
      >
        {hidden ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4" />}
      </button>
    </li>
  )
}

export default function SectionOrderList({ resume }) {
  const updateSettings = useResumeStore((s) => s.updateSettings)
  const { settings, data } = resume
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const labelFor = (key) =>
    isCustomKey(key) ? data.customSections.find((c) => `custom:${c.id}` === key)?.title || 'Custom section' : SECTION_TITLES[key]

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    const order = settings.sectionOrder
    updateSettings(resume.id, { sectionOrder: arrayMove(order, order.indexOf(active.id), order.indexOf(over.id)) })
  }

  const toggle = (key) => {
    const hidden = settings.hiddenSections
    updateSettings(resume.id, { hiddenSections: hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key] })
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={settings.sectionOrder} strategy={verticalListSortingStrategy}>
        <ul className="space-y-1.5">
          {settings.sectionOrder.map((key) => (
            <Row
              key={key}
              id={key}
              label={labelFor(key)}
              empty={!sectionHasContent(key, data)}
              hidden={settings.hiddenSections.includes(key)}
              onToggle={() => toggle(key)}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}
