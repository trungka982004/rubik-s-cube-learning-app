import { z } from 'zod';
import { CUBE_SITUATION_KEYS } from '../cube/cubeSituations';
import { algorithmCategorySchema, algorithmDifficultySchema } from './algorithm.schema';
import { userRoleSchema } from './auth.schema';
import { cfopPhaseCodeSchema } from './lesson.schema';

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, 'Must be a valid hex color');

const queryBooleanSchema = z.preprocess((val) => {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const normalized = val.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
  }
  return val;
}, z.boolean());

// ─── Shared Admin Enums ──────────────────────────────────────────────

export const lessonNodeTypeSchema = z.enum(['STANDARD', 'BONUS', 'CHEST']);

export const shopItemTypeSchema = z.enum([
  'STREAK_FREEZE',
  'DOUBLE_XP_BOOST',
  'HEART_REFILL',
  'CUBE_SKIN',
]);

export const cubeSituationKeySchema = z.enum(CUBE_SITUATION_KEYS);

// ─── User Management ─────────────────────────────────────────────────

export const adminUsersQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  role: userRoleSchema.optional(),
  isPro: queryBooleanSchema.optional(),
  isBanned: queryBooleanSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const adminUpdateUserRoleSchema = z.object({
  role: userRoleSchema,
});

export const adminUpdateUserStatusSchema = z
  .object({
    isBanned: z.boolean().optional(),
    isPro: z.boolean().optional(),
  })
  .refine((data) => data.isBanned !== undefined || data.isPro !== undefined, {
    message: 'At least one of isBanned or isPro must be provided',
  });

export const adminGrantUserResourcesSchema = z.object({
  xpDelta: z.number().int().min(-100_000).max(100_000).default(0),
  gemsDelta: z.number().int().min(-10_000).max(10_000).default(0),
  heartsDelta: z.number().int().min(-5).max(5).default(0),
  reason: z.string().trim().min(3, 'Reason must be at least 3 characters').max(200),
});

// ─── Curriculum CRUD (Sections, Units, Lessons) ──────────────────────

export const adminSectionInputSchema = z.object({
  id: z.string().trim().min(1).max(64),
  sectionNum: z.number().int().min(1),
  phaseCode: cfopPhaseCodeSchema,
  phaseName: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(1000),
  accentColor: hexColorSchema,
  bevelColor: hexColorSchema,
  bgColor: hexColorSchema,
});

export const adminSectionPatchSchema = adminSectionInputSchema.omit({ id: true }).partial();

export const unitCoreFormulaSchema = z.object({
  name: z.string().trim().min(1).max(160),
  formula: z.string().trim().min(1).max(200),
});

const adminUnitFieldsSchema = z.object({
  id: z.string().trim().min(1).max(64),
  sectionId: z.string().trim().min(1).max(64),
  sectionNum: z.number().int().min(1),
  unitNum: z.number().int().min(1),
  phaseCode: cfopPhaseCodeSchema,
  phaseName: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(1000),
  accentColor: hexColorSchema,
  bevelColor: hexColorSchema,
  bgColor: hexColorSchema,
  guideSummary: z.string().trim().min(1).max(2000),
  guideTips: z.array(z.string().trim().min(1).max(500)),
  coreFormulas: z.array(unitCoreFormulaSchema),
});

export const adminUnitInputSchema = adminUnitFieldsSchema.extend({
  guideTips: z.array(z.string().trim().min(1).max(500)).default([]),
  coreFormulas: z.array(unitCoreFormulaSchema).default([]),
});

export const adminUnitPatchSchema = adminUnitFieldsSchema.omit({ id: true }).partial();

const adminLessonFieldsSchema = z.object({
  id: z.string().trim().min(1).max(64),
  unitId: z.string().trim().min(1).max(64),
  sectionNum: z.number().int().min(1),
  unitNum: z.number().int().min(1),
  lessonNum: z.number().int().min(1),
  globalOrder: z.number().int().min(1),
  nodeType: lessonNodeTypeSchema,
  title: z.string().trim().min(1).max(160),
  subtitle: z.string().trim().min(1).max(240),
  question: z.string().trim().min(1).max(1000),
  notation: z.string().trim().max(200).nullable().optional(),
  options: z.array(z.string().trim().min(1)).min(2).max(6),
  correctAnswer: z.number().int().min(0),
  explanation: z.string().trim().min(1).max(1500),
  xpReward: z.number().int().min(0),
  gemReward: z.number().int().min(0),
  cubeSituationKey: cubeSituationKeySchema.nullable().optional(),
});

export const adminLessonInputSchema = adminLessonFieldsSchema
  .extend({
    nodeType: lessonNodeTypeSchema.default('STANDARD'),
    gemReward: z.number().int().min(0).default(0),
  })
  .refine((data) => data.correctAnswer < data.options.length, {
    message: 'correctAnswer must be less than options.length',
    path: ['correctAnswer'],
  });

export const adminLessonPatchSchema = adminLessonFieldsSchema
  .omit({ id: true })
  .partial()
  .refine(
    (data) =>
      data.options === undefined ||
      data.correctAnswer === undefined ||
      data.correctAnswer < data.options.length,
    {
      message: 'correctAnswer must be less than options.length',
      path: ['correctAnswer'],
    }
  );

// ─── Content CRUD (Algorithms, Shop Items, Achievements, Daily Quests)

const adminAlgorithmFieldsSchema = z.object({
  id: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(160),
  category: algorithmCategorySchema,
  subcategory: z.string().trim().max(120).nullable().optional(),
  movesCount: z.number().int().min(1).max(100),
  notation: z.string().trim().min(1).max(300),
  triggers: z.string().trim().max(300),
  recognition: z.string().trim().min(1).max(1000),
  difficulty: algorithmDifficultySchema,
  cubeSituationKey: cubeSituationKeySchema.nullable().optional(),
  sortOrder: z.number().int().min(0),
});

export const adminAlgorithmInputSchema = adminAlgorithmFieldsSchema.extend({
  sortOrder: z.number().int().min(0).default(0),
});

export const adminAlgorithmPatchSchema = adminAlgorithmFieldsSchema.omit({ id: true }).partial();

const adminShopItemFieldsSchema = z.object({
  id: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(500),
  icon: z.string().trim().min(1).max(32),
  priceGems: z.number().int().min(0).max(1_000_000),
  itemType: shopItemTypeSchema,
  isActive: z.boolean(),
});

export const adminShopItemInputSchema = adminShopItemFieldsSchema.extend({
  isActive: z.boolean().default(true),
});

export const adminShopItemPatchSchema = adminShopItemFieldsSchema.omit({ id: true }).partial();

const adminAchievementFieldsSchema = z.object({
  id: z.string().trim().min(1).max(64),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(500),
  icon: z.string().trim().min(1).max(32),
  color: hexColorSchema,
  conditionKey: z.string().trim().min(1).max(100),
  targetValue: z.number().int().min(1),
  xpReward: z.number().int().min(0),
  gemReward: z.number().int().min(0),
});

export const adminAchievementInputSchema = adminAchievementFieldsSchema.extend({
  color: hexColorSchema.default('#58CC02'),
});

export const adminAchievementPatchSchema = adminAchievementFieldsSchema
  .omit({ id: true })
  .partial();

export const adminDailyQuestInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  code: z.string().trim().min(1).max(64),
  title: z.string().trim().min(1).max(160),
  targetValue: z.number().int().min(1),
  xpReward: z.number().int().min(0),
  gemReward: z.number().int().min(0),
});

export const adminDailyQuestPatchSchema = adminDailyQuestInputSchema.partial();

export const deletionRequestStatusSchema = z.enum(['PENDING', 'COMPLETED', 'REJECTED']);

export const adminCreateDeletionRequestSchema = z.object({
  reason: z.string().trim().min(5, 'Lý do phải có ít nhất 5 ký tự').max(300),
  banImmediately: z.boolean().default(true),
});

export const adminResolveDeletionRequestSchema = z.object({
  status: z.enum(['COMPLETED', 'REJECTED']),
  resolutionNote: z.string().trim().max(300).optional(),
});

// ─── Inferred Types ──────────────────────────────────────────────────

export type LessonNodeType = z.infer<typeof lessonNodeTypeSchema>;
export type ShopItemType = z.infer<typeof shopItemTypeSchema>;
export type UnitCoreFormula = z.infer<typeof unitCoreFormulaSchema>;

export type AdminUsersQueryDto = z.infer<typeof adminUsersQuerySchema>;
export type AdminUpdateUserRoleDto = z.infer<typeof adminUpdateUserRoleSchema>;
export type AdminUpdateUserStatusDto = z.infer<typeof adminUpdateUserStatusSchema>;
export type AdminGrantUserResourcesDto = z.infer<typeof adminGrantUserResourcesSchema>;

export type AdminSectionInput = z.infer<typeof adminSectionInputSchema>;
export type AdminSectionPatchInput = z.infer<typeof adminSectionPatchSchema>;
export type AdminUnitInput = z.infer<typeof adminUnitInputSchema>;
export type AdminUnitPatchInput = z.infer<typeof adminUnitPatchSchema>;
export type AdminLessonInput = z.infer<typeof adminLessonInputSchema>;
export type AdminLessonPatchInput = z.infer<typeof adminLessonPatchSchema>;
export type AdminAlgorithmInput = z.infer<typeof adminAlgorithmInputSchema>;
export type AdminAlgorithmPatchInput = z.infer<typeof adminAlgorithmPatchSchema>;
export type AdminShopItemInput = z.infer<typeof adminShopItemInputSchema>;
export type AdminShopItemPatchInput = z.infer<typeof adminShopItemPatchSchema>;
export type AdminAchievementInput = z.infer<typeof adminAchievementInputSchema>;
export type AdminAchievementPatchInput = z.infer<typeof adminAchievementPatchSchema>;
export type AdminDailyQuestInput = z.infer<typeof adminDailyQuestInputSchema>;
export type AdminDailyQuestPatchInput = z.infer<typeof adminDailyQuestPatchSchema>;
export type DeletionRequestStatus = z.infer<typeof deletionRequestStatusSchema>;
export type AdminCreateDeletionRequestDto = z.infer<typeof adminCreateDeletionRequestSchema>;
export type AdminResolveDeletionRequestDto = z.infer<typeof adminResolveDeletionRequestSchema>;
