import { getCubeSituation } from '@cubilingo/shared';
import type { CfopPhase, LessonNodeType, Prisma, PrismaClient } from '@prisma/client';
import { CFOP_SECTIONS } from './data/cfopCurriculum.data';

export async function seedCurriculum(prisma: PrismaClient): Promise<{
  sections: number;
  units: number;
  lessons: number;
}> {
  let sectionsCount = 0;
  let unitsCount = 0;
  let lessonsCount = 0;
  let globalOrder = 0;

  for (const section of CFOP_SECTIONS) {
    const sectionId = `sec-${section.sectionNum}`;
    const phaseCode = section.phaseCode as CfopPhase;

    await prisma.curriculumSection.upsert({
      where: { id: sectionId },
      update: {
        sectionNum: section.sectionNum,
        phaseCode,
        phaseName: section.phaseName,
        title: section.title,
        description: section.desc,
        accentColor: section.accentColor,
        bevelColor: section.bevelColor,
        bgColor: section.bgColor,
      },
      create: {
        id: sectionId,
        sectionNum: section.sectionNum,
        phaseCode,
        phaseName: section.phaseName,
        title: section.title,
        description: section.desc,
        accentColor: section.accentColor,
        bevelColor: section.bevelColor,
        bgColor: section.bgColor,
      },
    });
    sectionsCount += 1;

    for (const unit of section.units) {
      await prisma.curriculumUnit.upsert({
        where: { id: unit.id },
        update: {
          sectionId,
          sectionNum: unit.sectionNum,
          unitNum: unit.unitNum,
          phaseCode: unit.phaseCode as CfopPhase,
          phaseName: unit.phaseName,
          title: unit.title,
          description: unit.desc,
          accentColor: unit.accentColor,
          bevelColor: unit.bevelColor,
          bgColor: unit.bgColor,
          guideSummary: unit.guide.summary,
          guideTips: unit.guide.keyTips as Prisma.InputJsonValue,
          coreFormulas: unit.guide.coreFormulas as Prisma.InputJsonValue,
        },
        create: {
          id: unit.id,
          sectionId,
          sectionNum: unit.sectionNum,
          unitNum: unit.unitNum,
          phaseCode: unit.phaseCode as CfopPhase,
          phaseName: unit.phaseName,
          title: unit.title,
          description: unit.desc,
          accentColor: unit.accentColor,
          bevelColor: unit.bevelColor,
          bgColor: unit.bgColor,
          guideSummary: unit.guide.summary,
          guideTips: unit.guide.keyTips as Prisma.InputJsonValue,
          coreFormulas: unit.guide.coreFormulas as Prisma.InputJsonValue,
        },
      });
      unitsCount += 1;

      for (const lesson of unit.lessons) {
        globalOrder += 1;
        const nodeType: LessonNodeType =
          lesson.lessonNum === 5 || lesson.status === 'chest'
            ? 'CHEST'
            : lesson.status === 'bonus'
              ? 'BONUS'
              : 'STANDARD';
        const gemReward = nodeType === 'CHEST' ? 50 : 0;
        const cubeSituationKey = getCubeSituation(lesson.id).key;

        await prisma.curriculumLesson.upsert({
          where: { id: lesson.id },
          update: {
            unitId: unit.id,
            sectionNum: lesson.sectionNum,
            unitNum: lesson.unitNum,
            lessonNum: lesson.lessonNum,
            globalOrder,
            nodeType,
            title: lesson.title,
            subtitle: lesson.subtitle,
            question: lesson.question,
            notation: lesson.notation ?? null,
            options: lesson.options as Prisma.InputJsonValue,
            correctAnswer: lesson.correctAnswer,
            explanation: lesson.explanation,
            xpReward: lesson.xpReward,
            gemReward,
            cubeSituationKey,
          },
          create: {
            id: lesson.id,
            unitId: unit.id,
            sectionNum: lesson.sectionNum,
            unitNum: lesson.unitNum,
            lessonNum: lesson.lessonNum,
            globalOrder,
            nodeType,
            title: lesson.title,
            subtitle: lesson.subtitle,
            question: lesson.question,
            notation: lesson.notation ?? null,
            options: lesson.options as Prisma.InputJsonValue,
            correctAnswer: lesson.correctAnswer,
            explanation: lesson.explanation,
            xpReward: lesson.xpReward,
            gemReward,
            cubeSituationKey,
          },
        });
        lessonsCount += 1;
      }
    }
  }

  return { sections: sectionsCount, units: unitsCount, lessons: lessonsCount };
}
