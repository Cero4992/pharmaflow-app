"use client";

import { useState } from "react";
import { Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { usePharmaFlowStore } from "@/lib/store";
import { SectionCard } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { KnowledgeFormModal, CATEGORY_OPTIONS } from "@/components/knowledge/KnowledgeFormModal";
import type { KnowledgeCategory, KnowledgeEntry } from "@/lib/types";
import { SAFETY_RULES } from "@/lib/mock-data";

export default function KnowledgeBasePage() {
  const knowledge = usePharmaFlowStore((s) => s.knowledge);
  const addKnowledge = usePharmaFlowStore((s) => s.addKnowledge);
  const updateKnowledge = usePharmaFlowStore((s) => s.updateKnowledge);
  const removeKnowledge = usePharmaFlowStore((s) => s.removeKnowledge);
  const addToast = usePharmaFlowStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KnowledgeEntry | null>(null);
  const [defaultCategory, setDefaultCategory] = useState<KnowledgeCategory>("faq");

  return (
    <div className="mx-auto max-w-5xl px-8 py-8 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">AI Knowledge Base</h1>
          <p className="text-sm text-stone-500 mt-1.5">
            Manage the information PharmaFlow&rsquo;s assistant is allowed to use when talking to customers.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setDefaultCategory("faq");
            setModalOpen(true);
          }}
        >
          <Plus className="size-4" />
          Add knowledge
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {CATEGORY_OPTIONS.map((cat) => {
          const entries = knowledge.filter((k) => k.category === cat.value);
          return (
            <SectionCard
              key={cat.value}
              title={cat.label}
              subtitle={`${entries.length} ${entries.length === 1 ? "entry" : "entries"}`}
              action={
                <button
                  onClick={() => {
                    setEditing(null);
                    setDefaultCategory(cat.value);
                    setModalOpen(true);
                  }}
                  className="text-xs font-medium text-brand-700 hover:text-brand-800 cursor-pointer"
                >
                  + Add
                </button>
              }
            >
              {entries.length === 0 ? (
                <p className="text-sm text-stone-400 py-2">No entries yet.</p>
              ) : (
                <div className="space-y-2">
                  {entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="group flex items-start justify-between gap-4 rounded-xl border border-border-subtle px-4 py-3.5 hover:border-brand-200 hover:bg-brand-50/30 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-stone-900">{entry.title}</p>
                        <p className="text-sm text-stone-500 whitespace-pre-line mt-1">{entry.content}</p>
                      </div>
                      <div className="flex shrink-0 gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setEditing(entry);
                            setModalOpen(true);
                          }}
                          className="flex size-7 items-center justify-center rounded-lg text-stone-400 hover:bg-white hover:text-brand-700 cursor-pointer"
                          aria-label="Edit"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            removeKnowledge(entry.id);
                            addToast("Knowledge entry removed", entry.title, "info");
                          }}
                          className="flex size-7 items-center justify-center rounded-lg text-stone-400 hover:bg-white hover:text-rose-600 cursor-pointer"
                          aria-label="Delete"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          );
        })}

        <SectionCard title="Safety rules" subtitle="Enforced automatically by PharmaFlow">
          <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/50 px-4 py-4">
            <ShieldCheck className="size-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-rose-900">The AI should not:</p>
              <ul className="mt-2 space-y-1.5">
                {SAFETY_RULES.map((rule) => (
                  <li key={rule} className="text-sm text-rose-800/90 flex items-start gap-2">
                    <span className="mt-1.5 size-1 rounded-full bg-rose-500 shrink-0" />
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </SectionCard>
      </div>

      {modalOpen && (
        <KnowledgeFormModal
          initial={editing ?? undefined}
          defaultCategory={defaultCategory}
          onClose={() => setModalOpen(false)}
          onSave={(data) => {
            if (editing) {
              updateKnowledge(editing.id, data.title, data.content);
              addToast("Knowledge entry updated", data.title, "success");
            } else {
              addKnowledge(data.category, data.title, data.content);
              addToast("Knowledge entry added", data.title, "success");
            }
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
