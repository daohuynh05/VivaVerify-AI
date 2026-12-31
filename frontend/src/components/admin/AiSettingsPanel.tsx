"use client";

import * as React from "react";
import { Save } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";

export interface AiSettingsPanelProps {
  resolvedProvider: string;
  settings: Record<string, string>;
  onSave: (nextSettings: Record<string, string>) => Promise<void>;
}

export function AiSettingsPanel({
  resolvedProvider,
  settings,
  onSave,
}: AiSettingsPanelProps) {
  const [draft, setDraft] = React.useState<Record<string, string>>(settings);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const setField = (key: string, val: string) =>
    setDraft((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(draft);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card padding="lg">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-base font-semibold text-ink-primary">
            Cấu hình AI Provider & Tài khoản nhận VietQR
          </h2>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Thay đổi có hiệu lực ngay cho các lượt vấn đáp và hóa đơn VietQR kế tiếp.
          </p>
        </div>
        <Badge tone="brand" className="font-mono">
          Đang chạy thực tế: {resolvedProvider}
        </Badge>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="aiProvider" className="block text-sm font-medium text-ink-primary">
              AI Provider ưu tiên
            </label>
            <select
              id="aiProvider"
              value={draft.ai_provider || "auto"}
              onChange={(e) => setField("ai_provider", e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 text-sm focus:border-brand focus:outline-none"
            >
              <option value="auto">Auto (Gemini → OpenAI → VNPT → Fallback)</option>
              <option value="gemini">Google Gemini API</option>
              <option value="openai">OpenAI API</option>
              <option value="vnpt">VNPT AI Sovereign</option>
              <option value="fallback">Local Deterministic Fallback</option>
            </select>
          </div>
          <div>
            <label htmlFor="geminiModel" className="block text-sm font-medium text-ink-primary">
              Model Gemini
            </label>
            <input
              id="geminiModel"
              type="text"
              value={draft.gemini_model || "gemini-2.5-flash"}
              onChange={(e) => setField("gemini_model", e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 font-mono text-sm focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="openaiModel" className="block text-sm font-medium text-ink-primary">
              Model OpenAI
            </label>
            <input
              id="openaiModel"
              type="text"
              value={draft.openai_model || "gpt-4o-mini"}
              onChange={(e) => setField("openai_model", e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 font-mono text-sm focus:border-brand focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3">
          <div>
            <label htmlFor="bankId" className="block text-sm font-medium text-ink-primary">
              Mã Ngân hàng VietQR
            </label>
            <input
              id="bankId"
              type="text"
              value={draft.vietqr_bank_id || "MB"}
              onChange={(e) => setField("vietqr_bank_id", e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 font-mono text-sm uppercase focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="accNo" className="block text-sm font-medium text-ink-primary">
              Số tài khoản nhận tiền
            </label>
            <input
              id="accNo"
              type="text"
              value={draft.vietqr_account_no || ""}
              onChange={(e) => setField("vietqr_account_no", e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 font-mono text-sm focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="accName" className="block text-sm font-medium text-ink-primary">
              Tên chủ tài khoản
            </label>
            <input
              id="accName"
              type="text"
              value={draft.vietqr_account_name || ""}
              onChange={(e) => setField("vietqr_account_name", e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 text-sm focus:border-brand focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            <Save className="h-4 w-4" aria-hidden="true" />
            Lưu cấu hình hệ thống
          </Button>
        </div>
      </form>
    </Card>
  );
}
