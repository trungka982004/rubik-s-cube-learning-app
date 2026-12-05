import { z } from 'zod';

export const shopItemSlugSchema = z.enum(['freeze', 'double_xp', 'hearts', 'skin_cyber']);

export const shopPurchaseSchema = z.object({
  itemSlug: shopItemSlugSchema,
  quantity: z.number().int().min(1).max(10).default(1),
});

export const leagueTierSchema = z.enum(['BRONZE', 'SILVER', 'GOLD', 'SAPPHIRE', 'DIAMOND']);

export type ShopItemSlug = z.infer<typeof shopItemSlugSchema>;
export type ShopPurchaseDto = z.infer<typeof shopPurchaseSchema>;
export type LeagueTier = z.infer<typeof leagueTierSchema>;
