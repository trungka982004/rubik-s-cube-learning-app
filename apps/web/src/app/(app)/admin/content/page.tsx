'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { AlgorithmEditorDialog } from '@/components/features/admin/AlgorithmEditorDialog';
import {
  AchievementDialog,
  DailyQuestDialog,
  ShopItemDialog,
} from '@/components/features/admin/ContentCrudDialogs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  type AdminAchievementRecord,
  type AdminAlgorithmRecord,
  type AdminDailyQuestRecord,
  type AdminShopItemRecord,
  useAdminAchievements,
  useAdminAlgorithms,
  useAdminDailyQuests,
  useAdminDeleteAchievement,
  useAdminDeleteAlgorithm,
  useAdminDeleteDailyQuest,
  useAdminDeleteShopItem,
  useAdminShopItems,
  useAdminUpdateShopItem,
} from '@/hooks/useAdmin';
import type { AlgorithmCategory } from '@cubilingo/shared';
import {
  Award,
  CalendarCheck2,
  Cpu,
  Gem,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';

type AlgoCategoryFilter = 'ALL' | AlgorithmCategory;

interface DeleteTarget {
  kind: 'ALGO' | 'SHOP' | 'ACHIEVEMENT' | 'QUEST';
  id: string;
  label: string;
}

export default function AdminContentPage() {
  const [algoCategory, setAlgoCategory] = useState<AlgoCategoryFilter>('ALL');
  const [algoSearch, setAlgoSearch] = useState('');

  const algosQuery = useAdminAlgorithms(algoCategory);
  const shopQuery = useAdminShopItems();
  const achievementsQuery = useAdminAchievements();
  const questsQuery = useAdminDailyQuests();

  const updateShopMutation = useAdminUpdateShopItem();
  const deleteAlgoMutation = useAdminDeleteAlgorithm();
  const deleteShopMutation = useAdminDeleteShopItem();
  const deleteAchievementMutation = useAdminDeleteAchievement();
  const deleteQuestMutation = useAdminDeleteDailyQuest();

  const [algoModal, setAlgoModal] = useState<{
    open: boolean;
    item: AdminAlgorithmRecord | null;
  }>({ open: false, item: null });
  const [shopModal, setShopModal] = useState<{
    open: boolean;
    item: AdminShopItemRecord | null;
  }>({ open: false, item: null });
  const [achModal, setAchModal] = useState<{
    open: boolean;
    item: AdminAchievementRecord | null;
  }>({ open: false, item: null });
  const [questModal, setQuestModal] = useState<{
    open: boolean;
    item: AdminDailyQuestRecord | null;
  }>({ open: false, item: null });

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const filteredAlgorithms = useMemo(() => {
    const list = algosQuery.data ?? [];
    const q = algoSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.notation.toLowerCase().includes(q)
    );
  }, [algosQuery.data, algoSearch]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    if (target.kind === 'ALGO') {
      await deleteAlgoMutation.mutateAsync(target.id);
    } else if (target.kind === 'SHOP') {
      await deleteShopMutation.mutateAsync(target.id);
    } else if (target.kind === 'ACHIEVEMENT') {
      await deleteAchievementMutation.mutateAsync(target.id);
    } else {
      await deleteQuestMutation.mutateAsync(target.id);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Tabs defaultValue="algorithms" className="w-full">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="algorithms">
            <Cpu className="size-4" />
            Thuật toán ({algosQuery.data?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="shop">
            <ShoppingBag className="size-4" />
            Cửa hàng Gems ({shopQuery.data?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="achievements">
            <Award className="size-4" />
            Huy hiệu ({achievementsQuery.data?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="quests">
            <CalendarCheck2 className="size-4" />
            Nhiệm vụ ngày ({questsQuery.data?.length ?? 0})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: ALGORITHMS */}
        <TabsContent value="algorithms" className="space-y-4">
          <TactileCard className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-duo-text-subtle" />
                <Input
                  value={algoSearch}
                  onChange={(e) => setAlgoSearch(e.target.value)}
                  placeholder="Tìm tên, ID hoặc Notation..."
                  className="pl-10"
                />
              </div>
              <select
                aria-label="Lọc danh mục thuật toán"
                value={algoCategory}
                onChange={(e) => setAlgoCategory(e.target.value as AlgoCategoryFilter)}
                className="h-12 rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-4 text-sm font-bold text-white outline-none focus:border-duo-blue"
              >
                <option value="ALL">Tất cả (F2L / OLL / PLL)</option>
                <option value="F2L">F2L</option>
                <option value="OLL">OLL</option>
                <option value="PLL">PLL</option>
              </select>
            </div>

            <TactileButton
              variant="green"
              size="sm"
              onClick={() => setAlgoModal({ open: true, item: null })}
            >
              <Plus className="size-4" />
              Thêm thuật toán
            </TactileButton>
          </TactileCard>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {algosQuery.isLoading ? (
              <TactileCard className="h-32 animate-pulse md:col-span-2" />
            ) : filteredAlgorithms.length === 0 ? (
              <TactileCard className="py-10 text-center text-sm font-semibold text-duo-text-muted md:col-span-2">
                Không có thuật toán nào khớp bộ lọc.
              </TactileCard>
            ) : (
              filteredAlgorithms.map((algo) => (
                <TactileCard key={algo.id} className="flex flex-col justify-between gap-3 p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md border border-duo-blue/40 bg-duo-blue/15 px-2 py-0.5 font-display text-[10px] font-black text-duo-blue">
                          {algo.category}
                        </span>
                        <span className="rounded-md border border-duo-border bg-duo-bg px-2 py-0.5 font-display text-[10px] font-bold text-duo-text-muted">
                          {algo.difficulty} • {algo.movesCount} bước
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Sửa ${algo.name}`}
                          onClick={() => setAlgoModal({ open: true, item: algo })}
                          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-duo-border bg-duo-bg text-duo-text-muted hover:border-duo-blue/50 hover:text-duo-blue"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Xóa ${algo.name}`}
                          onClick={() =>
                            setDeleteTarget({ kind: 'ALGO', id: algo.id, label: algo.name })
                          }
                          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-duo-border bg-duo-bg text-duo-text-muted hover:border-duo-red/50 hover:text-duo-red"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-2 font-display text-base font-black text-white">
                      {algo.name}
                    </h3>
                    <p className="mt-1 rounded-xl border border-duo-border bg-duo-bg px-3 py-1.5 font-mono text-xs font-bold text-duo-green">
                      {algo.notation}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs font-semibold text-duo-text-muted">
                      {algo.recognition}
                    </p>
                  </div>
                </TactileCard>
              ))
            )}
          </div>
        </TabsContent>

        {/* TAB 2: SHOP ITEMS */}
        <TabsContent value="shop" className="space-y-4">
          <div className="flex justify-end">
            <TactileButton
              variant="green"
              size="sm"
              onClick={() => setShopModal({ open: true, item: null })}
            >
              <Plus className="size-4" />
              Thêm vật phẩm
            </TactileButton>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {(shopQuery.data ?? []).map((item) => (
              <TactileCard key={item.id} className="flex flex-col justify-between gap-4 p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-11 items-center justify-center rounded-2xl border-2 border-duo-border bg-duo-bg text-xl">
                        {item.icon}
                      </span>
                      <div>
                        <h3 className="font-display text-base font-black text-white">
                          {item.name}
                        </h3>
                        <p className="font-mono text-[11px] font-bold text-duo-text-muted">
                          {item.itemType}
                        </p>
                      </div>
                    </div>
                    <Switch
                      aria-label={`Bật/tắt bán ${item.name}`}
                      checked={item.isActive}
                      disabled={updateShopMutation.isPending}
                      onCheckedChange={(checked) =>
                        updateShopMutation.mutate({ id: item.id, dto: { isActive: checked } })
                      }
                    />
                  </div>
                  <p className="mt-2.5 text-xs font-semibold text-duo-text-muted">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-duo-border pt-3">
                  <span className="inline-flex items-center gap-1.5 font-display text-sm font-black text-duo-blue">
                    <Gem className="size-4" />
                    {item.priceGems.toLocaleString('vi-VN')} Gems
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Sửa ${item.name}`}
                      onClick={() => setShopModal({ open: true, item })}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-duo-border bg-duo-bg text-duo-text-muted hover:border-duo-blue/50 hover:text-duo-blue"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Xóa ${item.name}`}
                      onClick={() =>
                        setDeleteTarget({ kind: 'SHOP', id: item.id, label: item.name })
                      }
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-duo-border bg-duo-bg text-duo-text-muted hover:border-duo-red/50 hover:text-duo-red"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </TactileCard>
            ))}
          </div>
        </TabsContent>

        {/* TAB 3: ACHIEVEMENTS */}
        <TabsContent value="achievements" className="space-y-4">
          <div className="flex justify-end">
            <TactileButton
              variant="green"
              size="sm"
              onClick={() => setAchModal({ open: true, item: null })}
            >
              <Plus className="size-4" />
              Tạo huy hiệu
            </TactileButton>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {(achievementsQuery.data ?? []).map((ach) => (
              <TactileCard key={ach.id} className="flex flex-col justify-between gap-3 p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex size-11 items-center justify-center rounded-2xl border-2 text-xl"
                        style={{
                          borderColor: ach.color,
                          backgroundColor: `${ach.color}22`,
                        }}
                      >
                        {ach.icon}
                      </span>
                      <div>
                        <h3 className="font-display text-base font-black text-white">
                          {ach.title}
                        </h3>
                        <p className="font-mono text-[11px] font-bold text-duo-text-muted">
                          {ach.conditionKey} ≥ {ach.targetValue}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-duo-text-muted">
                    {ach.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-duo-border pt-3">
                  <div className="flex items-center gap-3 text-xs font-bold">
                    <span className="inline-flex items-center gap-1 text-duo-gold">
                      <Sparkles className="size-3.5" />+{ach.xpReward} XP
                    </span>
                    <span className="inline-flex items-center gap-1 text-duo-blue">
                      <Gem className="size-3.5" />+{ach.gemReward}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Sửa ${ach.title}`}
                      onClick={() => setAchModal({ open: true, item: ach })}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-duo-border bg-duo-bg text-duo-text-muted hover:border-duo-blue/50 hover:text-duo-blue"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Xóa ${ach.title}`}
                      onClick={() =>
                        setDeleteTarget({ kind: 'ACHIEVEMENT', id: ach.id, label: ach.title })
                      }
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-duo-border bg-duo-bg text-duo-text-muted hover:border-duo-red/50 hover:text-duo-red"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </TactileCard>
            ))}
          </div>
        </TabsContent>

        {/* TAB 4: DAILY QUESTS */}
        <TabsContent value="quests" className="space-y-4">
          <div className="flex justify-end">
            <TactileButton
              variant="green"
              size="sm"
              onClick={() => setQuestModal({ open: true, item: null })}
            >
              <Plus className="size-4" />
              Tạo nhiệm vụ ngày
            </TactileButton>
          </div>

          <TactileCard className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-duo-border bg-duo-bg/50 font-display text-[11px] font-black tracking-wider text-duo-text-muted uppercase">
                    <th className="px-5 py-3">Ngày</th>
                    <th className="px-4 py-3">Mã / Tiêu đề</th>
                    <th className="px-4 py-3">Mục tiêu</th>
                    <th className="px-4 py-3">Phần thưởng</th>
                    <th className="px-5 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-duo-border">
                  {(questsQuery.data ?? []).length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-8 text-center text-sm font-semibold text-duo-text-muted"
                      >
                        Chưa có nhiệm vụ ngày nào.
                      </td>
                    </tr>
                  ) : (
                    (questsQuery.data ?? []).map((quest) => (
                      <tr key={quest.id} className="hover:bg-white/3">
                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-duo-blue">
                          {quest.date.slice(0, 10)}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-display font-extrabold text-white">{quest.title}</p>
                          <p className="font-mono text-[11px] font-bold text-duo-text-muted">
                            {quest.code}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 font-display font-black text-white tabular-nums">
                          {quest.targetValue}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3 text-xs font-bold">
                            <span className="text-duo-gold">+{quest.xpReward} XP</span>
                            <span className="text-duo-blue">+{quest.gemReward} Gems</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Sửa ${quest.title}`}
                              onClick={() => setQuestModal({ open: true, item: quest })}
                              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-duo-border bg-duo-bg text-duo-text-muted hover:border-duo-blue/50 hover:text-duo-blue"
                            >
                              <Pencil className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Xóa ${quest.title}`}
                              onClick={() =>
                                setDeleteTarget({
                                  kind: 'QUEST',
                                  id: quest.id,
                                  label: quest.title,
                                })
                              }
                              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-duo-border bg-duo-bg text-duo-text-muted hover:border-duo-red/50 hover:text-duo-red"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </TactileCard>
        </TabsContent>
      </Tabs>

      {/* CRUD Dialogs */}
      <AlgorithmEditorDialog
        open={algoModal.open}
        onOpenChange={(open) => setAlgoModal((prev) => ({ ...prev, open }))}
        algorithm={algoModal.item}
      />
      <ShopItemDialog
        open={shopModal.open}
        onOpenChange={(open) => setShopModal((prev) => ({ ...prev, open }))}
        item={shopModal.item}
      />
      <AchievementDialog
        open={achModal.open}
        onOpenChange={(open) => setAchModal((prev) => ({ ...prev, open }))}
        achievement={achModal.item}
      />
      <DailyQuestDialog
        open={questModal.open}
        onOpenChange={(open) => setQuestModal((prev) => ({ ...prev, open }))}
        quest={questModal.item}
      />

      {/* Delete Confirmation */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa nội dung?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn xóa vĩnh viễn{' '}
              <span className="font-bold text-white">{deleteTarget?.label}</span>? Thao tác này
              không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy bỏ</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleConfirmDelete()}>
              Xác nhận xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
