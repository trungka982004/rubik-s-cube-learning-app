import {
  adminAchievementInputSchema,
  adminAchievementPatchSchema,
  adminAlgorithmInputSchema,
  adminAlgorithmPatchSchema,
  adminDailyQuestInputSchema,
  adminDailyQuestPatchSchema,
  adminGrantUserResourcesSchema,
  adminLessonInputSchema,
  adminLessonPatchSchema,
  adminSectionInputSchema,
  adminSectionPatchSchema,
  adminShopItemInputSchema,
  adminShopItemPatchSchema,
  adminUnitInputSchema,
  adminUnitPatchSchema,
  adminUpdateUserRoleSchema,
  adminUpdateUserStatusSchema,
  adminUsersQuerySchema,
  algorithmCategorySchema,
  wcaCubeTypeSchema,
} from '@cubilingo/shared';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class AdminUsersQueryDto extends createZodDto(adminUsersQuerySchema) {}
export const adminUserActivityQuerySchema = z.object({
  cubeType: wcaCubeTypeSchema.default('3x3'),
  range: z.enum(['7d', '30d', 'all']).default('30d'),
});
export class AdminUserActivityQueryDto extends createZodDto(adminUserActivityQuerySchema) {}
export class AdminAlgorithmsQueryDto extends createZodDto(
  z.object({
    category: algorithmCategorySchema.optional(),
  })
) {}
export class AdminUpdateUserRoleBodyDto extends createZodDto(adminUpdateUserRoleSchema) {}
export class AdminUpdateUserStatusBodyDto extends createZodDto(adminUpdateUserStatusSchema) {}
export class AdminGrantUserResourcesBodyDto extends createZodDto(adminGrantUserResourcesSchema) {}

export class AdminSectionCreateBodyDto extends createZodDto(adminSectionInputSchema) {}
export class AdminSectionPatchBodyDto extends createZodDto(adminSectionPatchSchema) {}

export class AdminUnitCreateBodyDto extends createZodDto(adminUnitInputSchema) {}
export class AdminUnitPatchBodyDto extends createZodDto(adminUnitPatchSchema) {}

export class AdminLessonCreateBodyDto extends createZodDto(adminLessonInputSchema) {}
export class AdminLessonPatchBodyDto extends createZodDto(adminLessonPatchSchema) {}

export class AdminAlgorithmCreateBodyDto extends createZodDto(adminAlgorithmInputSchema) {}
export class AdminAlgorithmPatchBodyDto extends createZodDto(adminAlgorithmPatchSchema) {}

export class AdminShopItemCreateBodyDto extends createZodDto(adminShopItemInputSchema) {}
export class AdminShopItemPatchBodyDto extends createZodDto(adminShopItemPatchSchema) {}

export class AdminAchievementCreateBodyDto extends createZodDto(adminAchievementInputSchema) {}
export class AdminAchievementPatchBodyDto extends createZodDto(adminAchievementPatchSchema) {}

export class AdminDailyQuestCreateBodyDto extends createZodDto(adminDailyQuestInputSchema) {}
export class AdminDailyQuestPatchBodyDto extends createZodDto(adminDailyQuestPatchSchema) {}
