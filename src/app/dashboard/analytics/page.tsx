"use client";

import { Clock3, MessagesSquare, Sparkles, Users } from "lucide-react";
import { usePharmaFlowStore } from "@/lib/store";
import { handoffReasons, requestBreakdown, resolutionRateTrend, weeklyActivity } from "@/lib/mock-data";
import { StatCard } from "@/components/ui/StatCard";
import { SectionCard } from "@/components/ui/Card";
import { WeeklyActivityChart } from "@/components/charts/WeeklyActivityChart";
import { ResolutionRateChart } from "@/components/charts/ResolutionRateChart";
import { IntentBarChart } from "@/components/charts/IntentBarChart";
import { HandoffPieChart } from "@/components/charts/HandoffPieChart";

const AVG_HANDLING_MINUTES = 7;

export default function AnalyticsPage() {
  const stats = usePharmaFlowStore((s) => s.stats);

  const resolutionRate = (stats.resolvedByAI / stats.customerRequests) * 100;
  const timeSavedHours = Math.round((stats.resolvedByAI * AVG_HANDLING_MINUTES) / 60);

  return (
    <div className="mx-auto max-w-6xl px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">AI Performance</h1>
        <p className="text-sm text-stone-500 mt-1.5">
          How PharmaFlow&rsquo;s AI assistant is performing for Apotek Nord.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Customer interactions" value={stats.customerRequests.toLocaleString("en-US")} icon={Users} accent="brand" />
        <StatCard label="Resolved without staff" value={stats.resolvedByAI.toLocaleString("en-US")} icon={Sparkles} accent="sky" />
        <StatCard label="AI resolution rate" value={`${resolutionRate.toFixed(1)}%`} icon={MessagesSquare} accent="brand" />
        <StatCard label="Estimated staff time saved" value={`${timeSavedHours}h`} icon={Clock3} accent="amber" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SectionCard title="AI resolution rate" subtitle="Percentage of conversations resolved without a human, last 7 days">
          <ResolutionRateChart data={resolutionRateTrend} />
        </SectionCard>
        <SectionCard title="Customer requests over time" subtitle="Total interactions, last 7 days">
          <WeeklyActivityChart data={weeklyActivity} />
        </SectionCard>
        <SectionCard title="Human handoffs" subtitle="Why conversations were escalated">
          <HandoffPieChart data={handoffReasons} />
        </SectionCard>
        <SectionCard title="Top customer intents" subtitle="Share of total conversations">
          <IntentBarChart data={requestBreakdown} />
        </SectionCard>
      </div>

      <SectionCard title="Estimated business impact" subtitle="Simulated ROI based on demo activity">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <ImpactStat label="Average human handling time" value={`${AVG_HANDLING_MINUTES} min`} />
          <ImpactStat label="AI handled" value={`${stats.resolvedByAI.toLocaleString("en-US")} requests`} />
          <ImpactStat label="Estimated time saved" value={`${timeSavedHours} hours`} />
        </div>
        <p className="text-xs text-stone-400 mt-6 border-t border-border-subtle pt-4">
          Demo estimates based on simulated activity.
        </p>
      </SectionCard>
    </div>
  );
}

function ImpactStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-stone-500">{label}</p>
      <p className="text-2xl font-semibold text-stone-900 mt-1">{value}</p>
    </div>
  );
}
