'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import {
  type AdminDeletionRequestRecord,
  useAdminDeletionRequests,
  useAdminResolveDeletionRequest,
} from '@/hooks/useAdmin';
import { Check, Copy, Mail, MailWarning, XCircle } from 'lucide-react';
import { toast } from 'sonner';

function EmailStatusBadge({ req }: { req: AdminDeletionRequestRecord }) {
  if (req.emailStatus === 'SENT') {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg border border-duo-green/40 bg-duo-green/15 px-2 py-0.5 text-[10px] font-black text-duo-green">
        <Mail className="size-3" />
        Đã gửi Gmail ({req.emailRecipient})
      </span>
    );
  }
  if (req.emailStatus === 'NOT_CONFIGURED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg border border-duo-gold/40 bg-duo-gold/15 px-2 py-0.5 text-[10px] font-black text-duo-gold">
        <MailWarning className="size-3" />
        Chưa cấu hình SMTP
      </span>
    );
  }
  return (
    <span
      title={req.emailError ?? undefined}
      className="inline-flex items-center gap-1 rounded-lg border border-duo-red/40 bg-duo-red/15 px-2 py-0.5 text-[10px] font-black text-duo-red"
    >
      <MailWarning className="size-3" />
      Gửi Gmail lỗi
    </span>
  );
}

export function DeletionRequestsQueueCard() {
  const { data: requests = [], isLoading } = useAdminDeletionRequests();
  const resolveMutation = useAdminResolveDeletionRequest();

  const handleCopySql = async (sql: string) => {
    try {
      await navigator.clipboard.writeText(sql);
      toast.success('Đã sao chép câu lệnh SQL!');
    } catch {
      toast.error('Không thể sao chép tự động.');
    }
  };

  if (!isLoading && requests.length === 0) {
    return null;
  }

  const pendingCount = requests.filter((r) => r.status === 'PENDING').length;

  return (
    <TactileCard accentTop="red" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-black text-white">
            Hàng đợi Yêu cầu Xóa Tài khoản (Railway DB)
          </h2>
          <p className="text-xs font-semibold text-duo-text-muted">
            Thông báo qua Gmail kèm lệnh SQL để người giữ quyền thực hiện xóa an toàn trên Railway.
          </p>
        </div>
        {pendingCount > 0 && (
          <span className="rounded-xl border-2 border-duo-red/40 bg-duo-red/15 px-3 py-1 font-display text-xs font-black text-duo-red">
            {pendingCount} đang chờ xử lý
          </span>
        )}
      </div>

      <div className="space-y-3">
        {requests.map((req) => (
          <div
            key={req.id}
            className="flex flex-col gap-3 rounded-2xl border-2 border-duo-border bg-duo-bg p-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-black text-white">
                  {req.targetUsername}
                </span>
                <span className="text-xs font-semibold text-duo-text-muted">
                  ({req.targetEmail})
                </span>
                <span
                  className={`rounded-lg px-2 py-0.5 text-[10px] font-black uppercase ${
                    req.status === 'PENDING'
                      ? 'bg-duo-orange/20 text-duo-orange'
                      : req.status === 'COMPLETED'
                        ? 'bg-duo-green/20 text-duo-green'
                        : 'bg-duo-card-light text-duo-text-muted'
                  }`}
                >
                  {req.status === 'PENDING'
                    ? 'Chờ xóa trên Railway'
                    : req.status === 'COMPLETED'
                      ? 'Đã xóa xong'
                      : 'Đã từ chối'}
                </span>
                <EmailStatusBadge req={req} />
              </div>

              <p className="text-xs font-semibold text-duo-text-muted">
                Lý do: <span className="text-white">{req.reason}</span> • Yêu cầu bởi{' '}
                <span className="text-duo-blue">{req.requestedByEmail}</span>
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <code className="rounded-lg border border-duo-border bg-duo-card px-2.5 py-1 font-mono text-[11px] text-duo-green">
                  {req.sqlCommand}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopySql(req.sqlCommand)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-duo-border bg-duo-card px-2 py-1 text-[11px] font-bold text-duo-text-muted hover:text-white"
                >
                  <Copy className="size-3" />
                  Copy SQL
                </button>
              </div>
            </div>

            {req.status === 'PENDING' && (
              <div className="flex shrink-0 items-center gap-2">
                <TactileButton
                  variant="green"
                  size="sm"
                  disabled={resolveMutation.isPending}
                  onClick={() =>
                    resolveMutation.mutate({
                      id: req.id,
                      dto: { status: 'COMPLETED' },
                    })
                  }
                >
                  <Check className="size-3.5" />
                  Đã xóa trên Railway
                </TactileButton>
                <TactileButton
                  variant="neutral"
                  size="sm"
                  disabled={resolveMutation.isPending}
                  onClick={() =>
                    resolveMutation.mutate({
                      id: req.id,
                      dto: { status: 'REJECTED' },
                    })
                  }
                >
                  <XCircle className="size-3.5 text-duo-red" />
                  Từ chối
                </TactileButton>
              </div>
            )}
          </div>
        ))}
      </div>
    </TactileCard>
  );
}

