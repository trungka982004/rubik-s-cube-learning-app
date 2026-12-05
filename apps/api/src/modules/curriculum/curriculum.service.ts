import { Injectable, NotFoundException } from '@nestjs/common';
import type { LessonNodeType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export type DynamicLessonStatus = 'completed' | 'active' | 'locked' | 'chest';

export function computeDynamicLessonStatus(
  lesson: {
    id: string;
    sectionNum: number;
    unitNum: number;
    lessonNum: number;
    nodeType: LessonNodeType;
  },
  completedSet: ReadonlySet<string>
): DynamicLessonStatus {
  const isCompleted = completedSet.has(lesson.id);

  if (lesson.nodeType === 'CHEST' || lesson.lessonNum === 5) {
    if (isCompleted) return 'completed';
    const prefix = `${lesson.sectionNum}-${lesson.unitNum}`;
    const allPrevInUnitDone = [1, 2, 3, 4].every((n) => completedSet.has(`${prefix}-${n}`));
    return allPrevInUnitDone ? 'chest' : 'locked';
  }

  if (isCompleted) return 'completed';

  if (lesson.sectionNum === 1 && lesson.unitNum === 1 && lesson.lessonNum === 1) {
    return 'active';
  }

  if (lesson.lessonNum === 1) {
    let prevSec = lesson.sectionNum;
    let prevUnit = lesson.unitNum - 1;
    if (prevUnit === 0) {
      prevSec = lesson.sectionNum - 1;
      prevUnit = 5;
    }

    if (prevSec >= 1) {
      const prevL4 = `${prevSec}-${prevUnit}-4`;
      const prevL5 = `${prevSec}-${prevUnit}-5`;
      if (completedSet.has(prevL4) || completedSet.has(prevL5)) {
        return 'active';
      }
    }
    return 'locked';
  }

  const prevInUnit = `${lesson.sectionNum}-${lesson.unitNum}-${lesson.lessonNum - 1}`;
  if (completedSet.has(prevInUnit)) {
    return 'active';
  }

  return 'locked';
}

@Injectable()
export class CurriculumService {
  constructor(private readonly prisma: PrismaService) {}

  async getSections(userId?: string) {
    const [sections, progressRows] = await Promise.all([
      this.prisma.curriculumSection.findMany({
        orderBy: { sectionNum: 'asc' },
        include: {
          units: {
            orderBy: { unitNum: 'asc' },
            include: {
              lessons: {
                orderBy: { lessonNum: 'asc' },
              },
            },
          },
        },
      }),
      userId
        ? this.prisma.userLessonProgress.findMany({
            where: { userId, completed: true },
            select: { lessonId: true, completedAt: true, bestScore: true },
          })
        : Promise.resolve([]),
    ]);

    const completedSet = new Set(progressRows.map((p) => p.lessonId));
    let totalLessons = 0;

    const mappedSections = sections.map((section) => {
      let sectionCompleted = 0;
      let sectionTotal = 0;

      const mappedUnits = section.units.map((unit) => {
        const mappedLessons = unit.lessons.map((lesson) => {
          totalLessons += 1;
          sectionTotal += 1;
          const status = computeDynamicLessonStatus(lesson, completedSet);
          if (status === 'completed') {
            sectionCompleted += 1;
          }

          return {
            id: lesson.id,
            unitId: lesson.unitId,
            sectionNum: lesson.sectionNum,
            unitNum: lesson.unitNum,
            lessonNum: lesson.lessonNum,
            globalOrder: lesson.globalOrder,
            nodeType: lesson.nodeType,
            title: lesson.title,
            subtitle: lesson.subtitle,
            notation: lesson.notation,
            xpReward: lesson.xpReward,
            gemReward: lesson.gemReward,
            cubeSituationKey: lesson.cubeSituationKey,
            status,
            completed: status === 'completed',
          };
        });

        return {
          id: unit.id,
          sectionNum: unit.sectionNum,
          unitNum: unit.unitNum,
          phaseCode: unit.phaseCode,
          phaseName: unit.phaseName,
          title: unit.title,
          description: unit.description,
          accentColor: unit.accentColor,
          bevelColor: unit.bevelColor,
          bgColor: unit.bgColor,
          guide: {
            summary: unit.guideSummary,
            keyTips: unit.guideTips as string[],
            coreFormulas: unit.coreFormulas as { name: string; formula: string }[],
          },
          lessons: mappedLessons,
        };
      });

      return {
        id: section.id,
        sectionNum: section.sectionNum,
        phaseCode: section.phaseCode,
        phaseName: section.phaseName,
        title: section.title,
        description: section.description,
        accentColor: section.accentColor,
        bevelColor: section.bevelColor,
        bgColor: section.bgColor,
        completedLessonsCount: sectionCompleted,
        totalLessonsCount: sectionTotal,
        units: mappedUnits,
      };
    });

    return {
      completedCount: completedSet.size,
      totalLessons,
      sections: mappedSections,
    };
  }

  async getLessonById(lessonId: string, userId?: string) {
    const lesson = await this.prisma.curriculumLesson.findUnique({
      where: { id: lessonId },
      include: {
        unit: {
          include: {
            section: true,
            _count: { select: { lessons: true } },
          },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException(`Lesson "${lessonId}" not found`);
    }

    const [nextLesson, progressRows] = await Promise.all([
      this.prisma.curriculumLesson.findUnique({
        where: { globalOrder: lesson.globalOrder + 1 },
        select: { id: true, title: true },
      }),
      userId
        ? this.prisma.userLessonProgress.findMany({
            where: { userId, completed: true },
            select: { lessonId: true },
          })
        : Promise.resolve([]),
    ]);

    const completedSet = new Set(progressRows.map((p) => p.lessonId));
    const status = computeDynamicLessonStatus(lesson, completedSet);

    return {
      id: lesson.id,
      unitId: lesson.unitId,
      sectionNum: lesson.sectionNum,
      unitNum: lesson.unitNum,
      lessonNum: lesson.lessonNum,
      globalOrder: lesson.globalOrder,
      nodeType: lesson.nodeType,
      title: lesson.title,
      subtitle: lesson.subtitle,
      question: lesson.question,
      notation: lesson.notation,
      options: lesson.options as string[],
      xpReward: lesson.xpReward,
      gemReward: lesson.gemReward,
      cubeSituationKey: lesson.cubeSituationKey,
      status,
      completed: status === 'completed',
      ...(status === 'completed' ? { explanation: lesson.explanation } : {}),
      meta: {
        sectionTitle: lesson.unit.section.title,
        unitTitle: lesson.unit.title,
        unitSummary: lesson.unit.description || lesson.unit.guideSummary,
        totalInUnit: lesson.unit._count.lessons,
        lessonIndex: lesson.lessonNum,
        accentColor: lesson.unit.accentColor,
        bevelColor: lesson.unit.bevelColor,
      },
      nextLessonId: nextLesson?.id ?? null,
    };
  }
}
