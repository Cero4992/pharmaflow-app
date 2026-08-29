"use client";

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = ["#b5473f", "#b5842a", "#8a8579"];

export function HandoffPieChart({ data }: { data: { label: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="label" innerRadius={55} outerRadius={80} paddingAngle={2}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ borderRadius: 12, border: "1px solid #e7e4dc", boxShadow: "0 4px 16px rgba(20,20,15,0.08)", fontSize: 13 }}
          formatter={(value) => [`${value}%`, ""]}
        />
        <Legend
          layout="vertical"
          verticalAlign="middle"
          align="right"
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12.5, color: "#57534e", lineHeight: "22px" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
