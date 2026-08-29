"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ResolutionRateChart({ data }: { data: { day: string; rate: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e7e4dc" />
        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#8a8579", fontSize: 12 }} dy={8} />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#8a8579", fontSize: 12 }}
          width={40}
          domain={[60, 85]}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip
          contentStyle={{ borderRadius: 12, border: "1px solid #e7e4dc", boxShadow: "0 4px 16px rgba(20,20,15,0.08)", fontSize: 13 }}
          formatter={(value) => [`${value}%`, "Resolution rate"]}
        />
        <Line
          type="monotone"
          dataKey="rate"
          stroke="#276b56"
          strokeWidth={2.5}
          dot={{ r: 3, fill: "#276b56", strokeWidth: 0 }}
          activeDot={{ r: 5, fill: "#205747" }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
