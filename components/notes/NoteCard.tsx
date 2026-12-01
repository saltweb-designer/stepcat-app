"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, CircleCheck, Copy, CopyPlus, Pencil, Pin, RotateCcw, Trash2 } from "lucide-react";
import InlineAccordion from "./InlineAccordion";
import NoteInlineForm, { type NoteFormStatus } from "./NoteInlineForm";
import NoteTopSaveButton from "./NoteTopSaveButton";
import NoteImages from "./NoteImages";
import NoteText from "./NoteText";
import { toggleChecklistLine } from "@/lib/notes";
import type { NoteCategoryDoc, NoteDoc } from "@/lib/types";

export default function NoteCard({
  note,
  categoryName,
  categories,
  onSave,
  onToggleCheck,
  onDuplicate,
  onTogglePin,
  onToggleDone,
  onDelete,
  onManageCategories,
  embedded = false,
}: {
  note: NoteDoc;
  categoryName: string;
  categories: NoteCategoryDoc[];
  onSave: (categoryId: string, text: string) => Promise<void>;
  /** チェックリスト項目のチェック切り替え後の本文を保存する */
  onToggleCheck: (text: string) => Promise<void>;
  onDuplicate: () => Promise<void>;
  onTogglePin: () => Promise<void>;
  /** 「済」にする／済から戻す */
  onToggleDone: () => Promise<void>;
  onDelete: () => Promise<void>;
  onManageCategories: () => void;
  /** 済セクションの折りたたみの中に置くとき。外枠を付けない */
  embedded?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    };
  }, []);

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(note.text);
      setCopied(true);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("テキストのコピーに失敗しました", err);
    }
  };

  const handleDuplicate = async () => {
    if (duplicating) return;
    setDuplicating(true);
    try {
      await onDuplicate();
    } catch (err) {
      console.error("ノートの複製に失敗しました", err);
    } finally {
      setDuplicating(false);
    }
  };

  const handleTogglePin = async () => {
    try {
      await onTogglePin();
    } catch (err) {
      console.error("ノートのピン留めに失敗しました", err);
    }
  };

  const [togglingDone, setTogglingDone] = useState(false);
  const handleToggleDone = async () => {
    if (togglingDone) return;
    setTogglingDone(true);
    try {
      await onToggleDone();
    } catch (err) {
      console.error("済の切り替えに失敗しました", err);
    } finally {
      setTogglingDone(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;
    if (!window.confirm("このノートを削除してもよろしいですか？")) return;
    setDeleting(true);
    try {
      await onDelete();
    } catch (err) {
      console.error("ノートの削除に失敗しました", err);
      setDeleting(false);
    }
  };

  const handleToggleCheck = async (lineIndex: number) => {
    try {
      await onToggleCheck(toggleChecklistLine(note.text, lineIndex));
    } catch (err) {
      console.error("チェックの切り替えに失敗しました", err);
    }
  };

  const formId = useId();
  const [formStatus, setFormStatus] = useState<NoteFormStatus>({ canSubmit: false, saving: false });

  const handleSave = async (categoryId: string, text: string) => {
    await onSave(categoryId, text);
    setEditing(false);
  };

  return (
    <div
      className={
        embedded
          ? "flex min-w-0 flex-col"
          : "flex min-w-0 flex-col rounded-2xl border border-gray-200/70 bg-white p-4 shadow-sm"
      }
    >
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex shrink-0 items-center rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-500">
          {categoryName}
        </span>
        {editing && <NoteTopSaveButton formId={formId} status={formStatus} label="更新" />}
        {!editing && (
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={handleToggleDone}
              disabled={togglingDone}
              className={`mr-0.5 flex h-7 items-center gap-1 rounded-full px-2 text-[11px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                note.done
                  ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
              }`}
              aria-label={note.done ? "済から戻す" : "済にする"}
              title={note.done ? "済から戻す" : "済にする"}
            >
              {note.done ? (
                <RotateCcw className="h-3 w-3" strokeWidth={2.5} />
              ) : (
                <CircleCheck className="h-3 w-3" strokeWidth={2.5} />
              )}
              {note.done ? "戻す" : "済"}
            </button>
            {!note.done && (
            <button
              type="button"
              onClick={handleTogglePin}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-gray-100 ${
                note.pinned ? "text-amber-500 hover:text-amber-600" : "text-gray-400 hover:text-gray-700"
              }`}
              aria-label={note.pinned ? "ピン留めを外す" : "ピン留め"}
              aria-pressed={note.pinned}
            >
              <Pin className={`h-3.5 w-3.5 ${note.pinned ? "fill-current" : ""}`} strokeWidth={2} />
            </button>
            )}
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
              aria-label="編集"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={handleCopyText}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-gray-100 ${
                copied ? "text-emerald-500" : "text-gray-400 hover:text-gray-700"
              }`}
              aria-label={copied ? "コピーしました" : "テキストをコピー"}
              title={copied ? "コピーしました" : "テキストをコピー"}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={2} />
              )}
            </button>
            <button
              type="button"
              onClick={handleDuplicate}
              disabled={duplicating}
              className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
              aria-label="複製"
              title="複製"
            >
              <CopyPlus className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-rose-50 hover:text-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
              aria-label="削除"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        )}
      </div>

      {!editing && <NoteText text={note.text} className="mt-2 text-gray-700" onToggleCheck={handleToggleCheck} />}
      {!editing && <NoteImages noteId={note.id} />}

      <InlineAccordion open={editing}>
        <NoteInlineForm
          formId={formId}
          onStatusChange={setFormStatus}
          active={editing}
          initialCategoryId={note.categoryId}
          initialText={note.text}
          categories={categories}
          onSave={handleSave}
          onCancel={() => setEditing(false)}
          onManageCategories={onManageCategories}
          submitLabel="更新"
        />
      </InlineAccordion>
    </div>
  );
}
