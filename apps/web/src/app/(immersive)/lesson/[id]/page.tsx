import { LessonQuizView } from '@/components/features/lesson/LessonQuizView';

export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LessonQuizView lessonId={id} />;
}
