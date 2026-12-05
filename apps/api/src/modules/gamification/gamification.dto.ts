import { shopPurchaseSchema } from '@cubilingo/shared';
import { createZodDto } from 'nestjs-zod';

export class ShopPurchaseBodyDto extends createZodDto(shopPurchaseSchema) {}
