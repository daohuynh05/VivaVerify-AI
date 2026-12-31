"use client";

import * as React from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import { Alert, Button, Modal } from "@/components/ui";
import { formatVnd } from "@/lib/api";

export interface InvoiceModalData {
  plan_name: string;
  amount_vnd: number;
  transfer_code: string;
  bank_id: string;
  account_no: string;
  account_name: string;
  vietqr_url: string;
}

export interface CheckoutQrModalProps {
  invoice: InvoiceModalData | null;
  onClose: () => void;
  onCheckStatus: () => void;
}

export function CheckoutQrModal({
  invoice,
  onClose,
  onCheckStatus,
}: CheckoutQrModalProps) {
  const [imgError, setImgError] = React.useState(false);
  const [copiedKey, setCopiedKey] = React.useState("");

  React.useEffect(() => {
    setImgError(false);
  }, [invoice?.transfer_code]);

  const copyField = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!invoice) return null;

  const fields = [
    { key: "bank", label: "Ngân hàng", value: invoice.bank_id },
    { key: "acc", label: "Số tài khoản", value: invoice.account_no },
    { key: "name", label: "Chủ tài khoản", value: invoice.account_name },
    { key: "amt", label: "Số tiền", value: formatVnd(invoice.amount_vnd), copyVal: String(invoice.amount_vnd) },
    { key: "code", label: "Nội dung chuyển khoản (Bắt buộc)", value: invoice.transfer_code },
  ];

  return (
    <Modal
      open={Boolean(invoice)}
      onClose={onClose}
      title={`Thanh toán VietQR · ${invoice.plan_name}`}
      description="Quét mã QR bằng ứng dụng ngân hàng hoặc sao chép đúng nội dung chuyển khoản để tự động kích hoạt."
    >
      <div className="space-y-5">
        {!imgError ? (
          <div className="flex justify-center rounded-xl border border-slate-200 bg-canvas p-3">
            <img
              src={invoice.vietqr_url}
              alt={`Mã VietQR cho ${invoice.transfer_code}`}
              onError={() => setImgError(true)}
              className="h-48 w-auto rounded-lg object-contain"
            />
          </div>
        ) : (
          <Alert tone="warning">
            Không tải được ảnh VietQR từ máy chủ ảnh. Bạn vẫn có thể chuyển khoản thủ công bằng thông tin chính xác bên dưới.
          </Alert>
        )}

        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-canvas">
          {fields.map((f) => (
            <div key={f.key} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              <div className="min-w-0">
                <p className="text-xs text-ink-muted">{f.label}</p>
                <p className="truncate font-mono font-semibold text-ink-primary">{f.value}</p>
              </div>
              <button
                type="button"
                onClick={() => void copyField(f.key, f.copyVal ?? f.value)}
                aria-label={`Sao chép ${f.label}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-surface text-ink-secondary hover:border-brand cursor-pointer"
              >
                {copiedKey === f.key ? (
                  <Check className="h-4 w-4 text-verified" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onCheckStatus();
              onClose();
            }}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Tôi đã chuyển khoản — Kiểm tra trạng thái
          </Button>
        </div>
      </div>
    </Modal>
  );
}
