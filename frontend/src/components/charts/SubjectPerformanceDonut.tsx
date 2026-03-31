"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

type Slice = { subject: string; avg: number };

interface Props {
  data: Slice[];
}

const COLORS = ["#0056D6", "#003A8F", "#00A8E8", "#5F6B7A", "#8A94A6"];

export function SubjectPerformanceDonut({ data }: Props) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="avg"
            nameKey="subject"
            innerRadius="55%"
            outerRadius="80%"
            paddingAngle={4}
          >
            {data.map((_, index) => (
              <Cell
                // eslint-disable-next-line react/no-array-index-key
                key={index}
                fill={COLORS[index % COLORS.length]}
                className="transition-transform duration-200 hover:scale-105"
              />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" height={32} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

