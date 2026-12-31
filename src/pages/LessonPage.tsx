import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { LessonTrainer } from '../components/LessonTrainer'
import { PageTitle } from '../components/PageTitle'
import type { Language } from '../i18n/language'
import { lessons } from '../lessons/lessons'
import { findLesson, lessonText } from '../lessons/library'
import { NotFound } from './NotFound'

export default function LessonPage() {
  const { t, i18n } = useTranslation()
  const language = i18n.language as Language
  const lesson = findLesson(useParams().lesson)
  if (!lesson) return <NotFound />

  const next = lessons[lessons.indexOf(lesson) + 1]

  return (
    <>
      <Link to="/lessons" className="text-accent underline">
        {t('lessons.all')}
      </Link>
      <div className="mt-3">
        <PageTitle key={lesson.id}>{lessonText(language, lesson).name}</PageTitle>
      </div>
      <LessonTrainer key={lesson.id} lesson={lesson}>
        <p>
          <Link to={next ? `/lessons/${next.id}` : '/tactics'} className="text-accent underline">
            {next
              ? t('lessons.next', { name: lessonText(language, next).name })
              : t('lessons.toTactics')}
          </Link>
        </p>
      </LessonTrainer>
    </>
  )
}
