"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { usePharmaFlowStore } from "@/lib/store";
import { PHARMACY_PROFILE, SAFETY_RULES } from "@/lib/mock-data";
import { SectionCard } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const aiSettings = usePharmaFlowStore((s) => s.aiSettings);
  const updateAiSettings = usePharmaFlowStore((s) => s.updateAiSettings);
  const addToast = usePharmaFlowStore((s) => s.addToast);

  const [name, setName] = useState(PHARMACY_PROFILE.name);
  const [location, setLocation] = useState(PHARMACY_PROFILE.address);
  const [phone, setPhone] = useState(PHARMACY_PROFILE.phone);
  const [hours, setHours] = useState(
    `Mon–Fri ${PHARMACY_PROFILE.hours.weekday}\nSat ${PHARMACY_PROFILE.hours.saturday}\nSun ${PHARMACY_PROFILE.hours.sunday}`
  );

  return (
    <div className="mx-auto max-w-3xl px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Settings</h1>
        <p className="text-sm text-stone-500 mt-1.5">Configure Apotek Nord and how PharmaFlow&rsquo;s AI behaves.</p>
      </div>

      <SectionCard
        title="Pharmacy details"
        action={
          <Button
            size="sm"
            variant="secondary"
            onClick={() => addToast("Pharmacy details saved", undefined, "success")}
          >
            Save changes
          </Button>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Pharmacy name" value={name} onChange={setName} />
          <Field label="Phone number" value={phone} onChange={setPhone} />
          <Field label="Location" value={location} onChange={setLocation} className="sm:col-span-2" />
          <TextareaField label="Opening hours" value={hours} onChange={setHours} className="sm:col-span-2" />
        </div>
      </SectionCard>

      <SectionCard title="AI assistant settings">
        <div className="divide-y divide-border-subtle">
          <SettingRow label="AI tone" description="How the assistant phrases responses">
            <div className="flex rounded-lg border border-border-subtle p-0.5">
              {(["friendly", "professional"] as const).map((tone) => (
                <button
                  key={tone}
                  onClick={() => updateAiSettings({ tone })}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer",
                    aiSettings.tone === tone ? "bg-brand-700 text-white" : "text-stone-500 hover:text-stone-800"
                  )}
                >
                  {tone}
                </button>
              ))}
            </div>
          </SettingRow>

          <SettingRow label="Human handoff" description="Allow customers to request a pharmacist directly">
            <Switch checked={aiSettings.handoffEnabled} onChange={(v) => updateAiSettings({ handoffEnabled: v })} />
          </SettingRow>

          <SettingRow label="Medical questions" description="Escalation for medical advice cannot be turned off">
            <Switch checked disabled />
          </SettingRow>

          <SettingRow label="Booking" description="Let the AI check availability and create bookings">
            <Switch checked={aiSettings.bookingEnabled} onChange={(v) => updateAiSettings({ bookingEnabled: v })} />
          </SettingRow>

          <SettingRow label="Inventory lookup" description="Let the AI check simulated product stock">
            <Switch checked={aiSettings.inventoryEnabled} onChange={(v) => updateAiSettings({ inventoryEnabled: v })} />
          </SettingRow>
        </div>
      </SectionCard>

      <SectionCard title="Safety rules" subtitle="Always enforced, regardless of the settings above">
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
  );
}

function Field({
  label,
  value,
  onChange,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="text-xs font-medium text-stone-500">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={200}
        className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
      />
    </div>
  );
}

function TextareaField({
  label,
  value,
  onChange,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="text-xs font-medium text-stone-500">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        maxLength={500}
        className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 resize-none"
      />
    </div>
  );
}

function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div>
        <p className="text-sm font-medium text-stone-800">{label}</p>
        <p className="text-xs text-stone-500 mt-0.5">{description}</p>
      </div>
      {children}
    </div>
  );
}
