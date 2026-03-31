"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Bucket = { label: string; count: number };

interface Props {
  data: Bucket[];
}

export function GradeDistributionChart({ data }: Props) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid stroke="#EEF2F7" strokeDasharray="3 3" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar
            dataKey="count"
            fill="#00A8E8"
            radius={[4, 4, 0, 0]}
            className="transition-transform duration-200 hover:brightness-110"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

