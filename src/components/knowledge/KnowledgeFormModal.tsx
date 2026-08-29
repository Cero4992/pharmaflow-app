"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import type { KnowledgeCategory, KnowledgeEntry } from "@/lib/types";

const TITLE_MAX_LENGTH = 120;
const CONTENT_MAX_LENGTH = 2000;

const CATEGORY_OPTIONS: { value: KnowledgeCategory; label: string }[] = [
  { value: "opening-hours", label: "Opening hours" },
  { value: "services", label: "Services" },
  { value: "pharmacy-info", label: "Pharmacy information" },
  { value: "faq", label: "Frequently asked questions" },
  { value: "policies", label: "Customer policies" },
  { value: "ai-rules", label: "AI rules" },
];

export function KnowledgeFormModal({
  initial,
  defaultCategory,
  onClose,
  onSave,
}: {
  initial?: KnowledgeEntry;
  defaultCategory?: KnowledgeCategory;
  onClose: () => void;
  onSave: (data: { category: KnowledgeCategory; title: string; content: string }) => void;
}) {
  const [category, setCategory] = useState<KnowledgeCategory>(initial?.category ?? defaultCategory ?? "faq");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");

  return (
    <Modal title={initial ? "Edit knowledge entry" : "Add knowledge"} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const trimmedTitle = title.trim().slice(0, TITLE_MAX_LENGTH);
          const trimmedContent = content.trim().slice(0, CONTENT_MAX_LENGTH);
          if (!trimmedTitle || !trimmedContent) return;
          onSave({ category, title: trimmedTitle, content: trimmedContent });
        }}
        className="space-y-4"
      >
        <div>
          <label className="text-xs font-medium text-stone-500">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as KnowledgeCategory)}
            className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-stone-500">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Do you accept insurance cards?"
            maxLength={TITLE_MAX_LENGTH}
            className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm outline-none placeholder:text-stone-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-stone-500">Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            placeholder="What the AI should know or say…"
            maxLength={CONTENT_MAX_LENGTH}
            className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm outline-none placeholder:text-stone-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 resize-none"
          />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm">
            {initial ? "Save changes" : "Add entry"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export { CATEGORY_OPTIONS };
