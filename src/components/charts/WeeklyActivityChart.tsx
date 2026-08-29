"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function WeeklyActivityChart({ data }: { data: { day: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#276b56" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#276b56" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#e7e4dc" strokeDasharray="0" />
        <XAxis
          dataKey="day"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#8a8579", fontSize: 12 }}
          dy={8}
        />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8a8579", fontSize: 12 }} width={36} />
        <Tooltip
          cursor={{ stroke: "#276b56", strokeWidth: 1, strokeDasharray: "3 3" }}
          contentStyle={{
            borderRadius: 12,
            border: "1px solid #e7e4dc",
            boxShadow: "0 4px 16px rgba(20,20,15,0.08)",
            fontSize: 13,
          }}
          labelStyle={{ color: "#57534e", fontWeight: 600, marginBottom: 2 }}
          formatter={(value) => [`${value} interactions`, ""]}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#276b56"
          strokeWidth={2.5}
          fill="url(#activityFill)"
          dot={{ r: 3, fill: "#276b56", strokeWidth: 0 }}
          activeDot={{ r: 5, fill: "#205747" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
