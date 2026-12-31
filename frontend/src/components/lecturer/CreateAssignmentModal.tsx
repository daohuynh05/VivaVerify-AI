"use client";

import * as React from "react";
import { Alert, Button, Modal } from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api";
import type { AssignmentItem } from "@/types";

export interface CreateAssignmentModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (assignment: AssignmentItem) => void;
}

export function CreateAssignmentModal({
  open,
  onClose,
  onCreated,
}: CreateAssignmentModalProps) {
  const [title, setTitle] = React.useState("");
  const [courseCode, setCourseCode] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [assignmentType, setAssignmentType] = React.useState("academic_project");
  const [maxQuestions, setMaxQuestions] = React.useState(4);
  const [timeLimitMinutes, setTimeLimitMinutes] = React.useState(5);
  const [allowMock, setAllowMock] = React.useState(true);
  const [isGroup, setIsGroup] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!title.trim() || !courseCode.trim()) {
      setError("Vui lòng nhập đầy đủ tên học phần và mã học phần.");
      return;
    }
    setSaving(true);
    try {
      const created = await apiFetch<AssignmentItem>("/api/assignments", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          course_code: courseCode.trim().toUpperCase(),
          description: description.trim(),
          assignment_type: assignmentType,
          max_questions: maxQuestions,
          time_limit_minutes: timeLimitMinutes,
          allow_mock: allowMock,
          is_group: isGroup,
        }),
      });
      setTitle("");
      setCourseCode("");
      setDescription("");
      setIsGroup(false);
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Không thể tạo học phần mới.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tạo học phần / Bài kiểm tra mới"
      description="Hệ thống sẽ tự động sinh mã truy cập (Access Code) riêng cho tổ chức của bạn."
    >
      {error && (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      )}
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="asgTitle" className="block text-sm font-medium text-ink-primary">
              Tên học phần / Bài đánh giá
            </label>
            <input
              id="asgTitle"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Đồ án Hệ phân tán / Kiểm tra Backend Senior"
              className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 text-sm focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="asgCode" className="block text-sm font-medium text-ink-primary">
              Mã môn / Mã vị trí
            </label>
            <input
              id="asgCode"
              type="text"
              required
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              placeholder="INT4401"
              className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 font-mono text-sm uppercase focus:border-brand focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="asgDesc" className="block text-sm font-medium text-ink-primary">
            Mô tả yêu cầu bài nộp
          </label>
          <textarea
            id="asgDesc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Trọng tâm kiểm tra: đánh đổi kiến trúc, xử lý lỗi biên, phân tích số liệu thực nghiệm..."
            className="mt-1 w-full rounded-lg border border-slate-300 bg-surface p-3 text-sm focus:border-brand focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="asgType" className="block text-sm font-medium text-ink-primary">
              Loại đánh giá
            </label>
            <select
              id="asgType"
              value={assignmentType}
              onChange={(e) => setAssignmentType(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 text-sm focus:border-brand focus:outline-none"
            >
              <option value="academic_project">Đồ án cá nhân</option>
              <option value="group_project">Đồ án nhóm</option>
              <option value="hr_takehome">HR Take-home Test</option>
            </select>
          </div>
          <div>
            <label htmlFor="asgQ" className="block text-sm font-medium text-ink-primary">
              Số câu hỏi (2–8)
            </label>
            <input
              id="asgQ"
              type="number"
              min={2}
              max={8}
              value={maxQuestions}
              onChange={(e) => setMaxQuestions(Number(e.target.value))}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 font-mono text-sm focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="asgTime" className="block text-sm font-medium text-ink-primary">
              Thời lượng (phút)
            </label>
            <input
              id="asgTime"
              type="number"
              min={3}
              max={15}
              value={timeLimitMinutes}
              onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 font-mono text-sm focus:border-brand focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-1">
          <label className="inline-flex items-center gap-2 text-sm text-ink-primary cursor-pointer">
            <input
              type="checkbox"
              checked={allowMock}
              onChange={(e) => setAllowMock(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand"
            />
            Cho phép sinh viên luyện Mock Viva trước
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-ink-primary cursor-pointer">
            <input
              type="checkbox"
              checked={isGroup}
              onChange={(e) => setIsGroup(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand"
            />
            Bật hỏi chéo nhóm (Cross-Viva)
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" loading={saving}>
            Tạo học phần & Sinh mã lớp
          </Button>
        </div>
      </form>
    </Modal>
  );
}
