"use client";

import Link from "next/link";
import { CheckCircle2, MessagesSquare, Sparkles, Users } from "lucide-react";
import { usePharmaFlowStore } from "@/lib/store";
import { PHARMACY_PROFILE, requestBreakdown, weeklyActivity } from "@/lib/mock-data";
import { StatCard } from "@/components/ui/StatCard";
import { SectionCard } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { WeeklyActivityChart } from "@/components/charts/WeeklyActivityChart";
import { RequestBreakdown } from "@/components/dashboard/RequestBreakdown";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";

export default function OverviewPage() {
  const stats = usePharmaFlowStore((s) => s.stats);
  const activity = usePharmaFlowStore((s) => s.activity);

  const resolutionRate = ((stats.resolvedByAI / stats.customerRequests) * 100).toFixed(1);

  return (
    <div className="mx-auto max-w-6xl px-8 py-8 space-y-8">
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="text-sm font-medium text-brand-700">
            {PHARMACY_PROFILE.name} · {PHARMACY_PROFILE.city}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900 mt-1">AI Operations Dashboard</h1>
          <p className="text-sm text-stone-500 mt-1.5 max-w-lg">
            Automate repetitive customer interactions. Let your staff focus on what actually needs a human.
          </p>
        </div>
        <Link href="/chat">
          <Button variant="primary" size="md">
            <Sparkles className="size-4" />
            Try customer AI demo
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Customer requests" value={stats.customerRequests.toLocaleString("en-US")} trend={12.4} icon={Users} accent="brand" />
        <StatCard label="Resolved by AI" value={stats.resolvedByAI.toLocaleString("en-US")} trend={9.8} icon={CheckCircle2} accent="sky" />
        <StatCard label="Human handoffs" value={stats.humanHandoffs.toLocaleString("en-US")} trend={-3.1} icon={MessagesSquare} accent="amber" />
        <StatCard label="AI resolution rate" value={`${resolutionRate}%`} trend={2.6} icon={Sparkles} accent="brand" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <SectionCard title="AI activity" subtitle="Customer interactions over the last 7 days" className="lg:col-span-2">
          <WeeklyActivityChart data={weeklyActivity} />
        </SectionCard>

        <SectionCard title="Most common customer requests" subtitle="Share of total conversations">
          <RequestBreakdown data={requestBreakdown} />
        </SectionCard>
      </div>

      <SectionCard title="Recent AI activity" subtitle="Live feed from the customer assistant">
        <ActivityFeed items={activity} />
      </SectionCard>
    </div>
  );
}
