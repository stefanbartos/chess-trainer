import { useTranslation } from 'react-i18next'
import { ItemGrid } from '../components/ItemGrid'
import { PageTitle } from '../components/PageTitle'
import { useCompleted } from '../data/useCompleted'
import type { Language } from '../i18n/language'
import { lessons } from '../lessons/lessons'
import { lessonText } from '../lessons/library'

export default function Lessons() {
  const { t, i18n } = useTranslation()
  const completed = useCompleted('lessons')

  return (
    <>
      <PageTitle>{t('modes.lessons.title')}</PageTitle>
      <p className="mt-3 max-w-prose text-lg text-muted">{t('lessons.intro')}</p>
      {(['pieces', 'rules', 'tactics'] as const).map((group) => (
        <ItemGrid
          key={group}
          title={t(`lessons.groups.${group}`)}
          items={lessons
            .filter((lesson) => lesson.group === group)
            .map((lesson) => ({
              id: lesson.id,
              to: `/lessons/${lesson.id}`,
              name: lessonText(i18n.language as Language, lesson).name,
              completed: completed.has(lesson.id),
            }))}
        />
      ))}
    </>
  )
}
