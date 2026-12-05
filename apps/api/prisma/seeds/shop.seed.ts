import type { PrismaClient, ShopItemType } from '@prisma/client';

export interface ShopItemSeedData {
  id: string;
  name: string;
  description: string;
  icon: string;
  priceGems: number;
  itemType: ShopItemType;
  isActive: boolean;
}

export const SHOP_ITEMS_SEED: ShopItemSeedData[] = [
  {
    id: 'freeze',
    name: 'Đóng Băng Chuỗi',
    description: 'Bảo vệ chuỗi Streak nếu bạn quên luyện tập 1 ngày.',
    icon: '🧊',
    priceGems: 200,
    itemType: 'STREAK_FREEZE',
    isActive: true,
  },
  {
    id: 'double_xp',
    name: 'Bình X2 Kinh Nghiệm',
    description: 'Nhân đôi số KN nhận được trong vòng 30 phút tới.',
    icon: '🧪',
    priceGems: 150,
    itemType: 'DOUBLE_XP_BOOST',
    isActive: true,
  },
  {
    id: 'hearts',
    name: 'Hồi Phục Trọn Vẹn 5 Tim',
    description: 'Lập tức nạp đầy 5 tim để giải bài không gián đoạn.',
    icon: '❤️',
    priceGems: 100,
    itemType: 'HEART_REFILL',
    isActive: true,
  },
  {
    id: 'skin_cyber',
    name: 'Skin Rubik Cyberpunk',
    description: 'Khối Rubik 3D phong cách viễn tưởng phát sáng.',
    icon: '✨',
    priceGems: 1200,
    itemType: 'CUBE_SKIN',
    isActive: true,
  },
];

export async function seedShopItems(prisma: PrismaClient): Promise<number> {
  for (const item of SHOP_ITEMS_SEED) {
    await prisma.shopItem.upsert({
      where: { id: item.id },
      update: {
        name: item.name,
        description: item.description,
        icon: item.icon,
        priceGems: item.priceGems,
        itemType: item.itemType,
        isActive: item.isActive,
      },
      create: item,
    });
  }

  return SHOP_ITEMS_SEED.length;
}
