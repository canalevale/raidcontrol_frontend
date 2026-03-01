"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { usePublicStats, useFilters } from "@/hooks/use-api";
import { STATUS_COLORS } from "@/lib/constants";
import { Users, Bike, Flag, XCircle } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface StatsOverviewProps {
  circuito?: string;
  categoria?: string;
  genero?: string;
}

export function StatsOverview({ circuito, categoria, genero }: StatsOverviewProps) {
  const [selectedCircuito, setSelectedCircuito] = useState<string>("");
  const { data: filters } = useFilters();

  const effectiveCircuito = selectedCircuito || circuito;
  const { data: stats, isLoading } = usePublicStats(
    effectiveCircuito || categoria || genero
      ? { circuito: effectiveCircuito, categoria, genero }
      : undefined
  );

  const chartData = stats
    ? [
        {
          name: "En Carrera",
          value: stats.en_carrera,
          color: STATUS_COLORS.en_carrera,
        },
        {
          name: "Finalizó",
          value: stats.llego,
          color: STATUS_COLORS.llego,
        },
        {
          name: "Abandonó",
          value: stats.abandono,
          color: STATUS_COLORS.abandono,
        },
      ]
    : [];

  const distances = filters?.distances ?? [];

  const statItems = [
    {
      label: "En Carrera",
      value: stats?.en_carrera ?? 0,
      pct: stats?.pct_en_carrera,
      icon: Bike,
      color: STATUS_COLORS.en_carrera,
      textColor: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      label: "Finalizaron",
      value: stats?.llego ?? 0,
      pct: stats?.pct_llego,
      icon: Flag,
      color: STATUS_COLORS.llego,
      textColor: "text-green-500",
      bg: "bg-green-50",
    },
    {
      label: "Abandonaron",
      value: stats?.abandono ?? 0,
      pct: stats?.pct_abandono,
      icon: XCircle,
      color: STATUS_COLORS.abandono,
      textColor: "text-red-500",
      bg: "bg-red-50",
    },
  ];

  return (
    <Card>
      <CardContent className="p-4 sm:p-6">
        {isLoading ? (
          <div className="flex flex-col items-center gap-6 lg:flex-row">
            <div className="h-[200px] w-[200px] animate-pulse rounded-full bg-muted" />
            <div className="flex-1 space-y-4">
              <div className="h-6 w-32 rounded bg-muted" />
              <div className="grid grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-4 w-20 rounded bg-muted" />
                    <div className="h-8 w-16 rounded bg-muted" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 lg:flex-row">
            {/* Donut chart */}
            <div className="relative shrink-0">
              {stats && stats.total > 0 ? (
                <div className="relative">
                  <ResponsiveContainer width={200} height={200}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                        strokeWidth={0}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => [value, "Ciclistas"]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center total */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-bold text-[#1d2f79]">
                      {stats.total}
                    </span>
                    <span className="text-xs text-muted-foreground">Total</span>
                  </div>
                </div>
              ) : (
                <div className="flex h-[200px] w-[200px] items-center justify-center">
                  <div className="flex flex-col items-center gap-1">
                    <Users className="h-10 w-10 text-muted-foreground/40" />
                    <span className="text-sm text-muted-foreground">
                      Sin datos
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Stats + circuit filter */}
            <div className="flex-1 w-full">
              <div className="grid grid-cols-3 gap-4">
                {statItems.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border p-3 transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`rounded-md p-1.5 ${item.bg}`}>
                        <item.icon className={`h-4 w-4 ${item.textColor}`} />
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">
                        {item.label}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold tracking-tight">
                        {item.value}
                      </span>
                      {item.pct !== null && item.pct !== undefined && (
                        <span className="text-sm text-muted-foreground">
                          {item.pct.toFixed(1)}%
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Circuit filter chips */}
              {distances.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedCircuito("")}
                    className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                      selectedCircuito === ""
                        ? "bg-[#1d2f79] text-white"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    Todos
                  </button>
                  {distances.map((d) => (
                    <button
                      key={d}
                      onClick={() => setSelectedCircuito(d)}
                      className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                        selectedCircuito === d
                          ? "bg-[#1d2f79] text-white"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
