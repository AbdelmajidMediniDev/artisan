import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

export function ChartCard({ title, subtitle, rightSlot, children }: ChartCardProps) {
  return (
    <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-5 shadow-xs">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="font-display text-base font-semibold text-[#2B1810]">{title}</h3>
          {subtitle && <p className="text-xs text-[#6E564B] mt-0.5">{subtitle}</p>}
        </div>
        {rightSlot}
      </div>
      {children}
    </div>
  );
}

export function SalesAreaChart({
  data,
  dataKey = 'ventes',
  xKey = 'month',
  unit = 'DT',
}: {
  data: Record<string, string | number>[];
  dataKey?: string;
  xKey?: string;
  unit?: string;
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="artisanTerracotta" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#9A3F23" stopOpacity={0.32} />
              <stop offset="95%" stopColor="#9A3F23" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#EFE4D6" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fill: '#6E564B', fontSize: 12 }}
            axisLine={{ stroke: '#E6D8C8' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#6E564B', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFDF9',
              borderColor: '#E6D8C8',
              borderRadius: '12px',
              fontSize: '12px',
              color: '#2B1810',
            }}
            formatter={(val: unknown) => [`${val} ${unit}`, 'Montant']}
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke="#9A3F23"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#artisanTerracotta)"
            dot={{ r: 4, fill: '#9A3F23', stroke: '#FFFDF9', strokeWidth: 2 }}
            activeDot={{ r: 6, fill: '#5E1D16' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryDonutChart({
  data,
}: {
  data: { name: string; value: number; color: string }[];
}) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="h-52 w-52 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={82}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFDF9',
                borderColor: '#E6D8C8',
                borderRadius: '12px',
                fontSize: '12px',
              }}
              formatter={(val: unknown) => [`${val}%`, 'Part']}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex-1 w-full space-y-2.5">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2.5">
              <span
                className="w-3 h-3 rounded-sm shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="font-medium text-[#2B1810]">{item.name}</span>
            </div>
            <span className="font-semibold text-[#2B1810] tabular-nums">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RevenueBarChart({
  data,
}: {
  data: { month: string; gmv: number; commission: number }[];
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EFE4D6" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: '#6E564B', fontSize: 12 }}
            axisLine={{ stroke: '#E6D8C8' }}
            tickLine={false}
          />
          <YAxis tick={{ fill: '#6E564B', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFDF9',
              borderColor: '#E6D8C8',
              borderRadius: '12px',
              fontSize: '12px',
            }}
            formatter={(val: unknown, name: unknown) => [
              `${val} DT`,
              name === 'gmv' ? 'Volume brut' : 'Commission',
            ]}
          />
          <Bar dataKey="gmv" fill="#9A3F23" radius={[6, 6, 0, 0]} />
          <Bar dataKey="commission" fill="#5E1D16" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
