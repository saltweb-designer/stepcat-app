"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, CircleCheck } from "lucide-react";
import InlineAccordion from "./InlineAccordion";
import { firstLine } from "@/lib/ai-title";
import type { NoteDoc } from "@/lib/types";

export interface DoneNoteGroup {
  /** カテゴリ ID（未分類は空文字） */
  id: string;
  name: string;
  notes: NoteDoc[];
}

/** 済のノート1件。タイトルだけを表示し、タップで本文（カードの中身）を開く */
function DoneNoteItem({ note, renderCard }: { note: NoteDoc; renderCard: (note: NoteDoc) => ReactNode }) {
  const [open, setOpen] = useState(false);
  // 開くまでは中身（画像の読み込みなど）をマウントしない。一度開いたら閉じるアニメーションのため残す
  const [mounted, setMounted] = useState(false);
  const title = note.doneTitle || firstLine(note.text).slice(0, 30) || "（本文なし）";

  const toggle = () => {
    setMounted(true);
    setOpen((prev) => !prev);
  };

  return (
    <li className="rounded-xl border border-gray-200/70 bg-white shadow-sm">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left"
      >
        <CircleCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={2.5} />
        <span className="min-w-0 flex-1 truncate text-sm text-gray-700">{title}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          strokeWidth={2}
        />
      </button>
      <InlineAccordion open={open}>
        {mounted && <div className="border-t border-gray-100 px-4 pb-4 pt-3">{renderCard(note)}</div>}
      </InlineAccordion>
    </li>
  );
}

/** 「済」にしたノートを、カテゴリごとにタイトルだけの折りたたみで並べる */
export default function DoneNotesSection({
  groups,
  renderCard,
}: {
  groups: DoneNoteGroup[];
  renderCard: (note: NoteDoc) => ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const total = groups.reduce((sum, group) => sum + group.notes.length, 0);
  if (total === 0) return null;

  return (
    <section className="mt-4 flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex items-center gap-1.5 text-sm font-semibold text-gray-700"
      >
        <CircleCheck className="h-4 w-4 text-gray-400" strokeWidth={2} />
        済
        <span className="text-xs font-normal text-gray-400">{total}件</span>
        <ChevronDown
          className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          strokeWidth={2}
        />
      </button>
      {open && (
        <div className="flex flex-col gap-4">
          {groups.map((group) => (
            <div key={group.id} className="flex flex-col gap-1.5">
              <h3 className="px-1 text-[11px] font-semibold text-gray-500">
                {group.name}
                <span className="ml-1.5 font-normal text-gray-400">{group.notes.length}</span>
              </h3>
              <ul className="flex flex-col gap-1.5">
                {group.notes.map((note) => (
                  <DoneNoteItem key={note.id} note={note} renderCard={renderCard} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
