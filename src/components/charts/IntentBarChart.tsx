"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const COLORS = ["#205747", "#276b56", "#38846b", "#5aa287", "#8bc0ac", "#b7d9cc"];

export function IntentBarChart({ data }: { data: { label: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 24, left: 0, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="#e7e4dc" />
        <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: "#8a8579", fontSize: 12 }} tickFormatter={(v) => `${v}%`} />
        <YAxis
          type="category"
          dataKey="label"
          axisLine={false}
          tickLine={false}
          width={130}
          tick={{ fill: "#57534e", fontSize: 12.5 }}
        />
        <Tooltip
          cursor={{ fill: "#f5f4f0" }}
          contentStyle={{ borderRadius: 12, border: "1px solid #e7e4dc", boxShadow: "0 4px 16px rgba(20,20,15,0.08)", fontSize: 13 }}
          formatter={(value) => [`${value}%`, "Share of requests"]}
        />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={16}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
