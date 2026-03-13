"use client";

import { useState } from "react";
import { usePublicStats, useFilters } from "@/hooks/use-api";
import { STATUS_COLORS } from "@/lib/constants";
import { Users, Bike, Flag, XCircle, Activity } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

export function StatsOverview() {
  const { data: filters } = useFilters();
  const [circuito, setCircuito] = useState<string>("");
  const [categoria, setCategoria] = useState<string>("");
  const [genero, setGenero] = useState<string>("");

  const statsParams = {
    ...(circuito && { circuito }),
    ...(categoria && { categoria }),
    ...(genero && { genero }),
  };
  const { data: stats, isLoading } = usePublicStats(
    Object.keys(statsParams).length > 0 ? statsParams : undefined
  );

  const chartData = stats
    ? [
        { name: "En Carrera", value: stats.en_carrera, color: STATUS_COLORS.en_carrera },
        { name: "Finalizó", value: stats.llego, color: STATUS_COLORS.llego },
        { name: "Abandonó", value: stats.abandono, color: STATUS_COLORS.abandono },
      ]
    : [];

  const statItems = [
    {
      label: "En Carrera",
      value: stats?.en_carrera ?? 0,
      pct: stats?.pct_en_carrera,
      icon: Bike,
      color: STATUS_COLORS.en_carrera,
      bg: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      label: "Finalizaron",
      value: stats?.llego ?? 0,
      pct: stats?.pct_llego,
      icon: Flag,
      color: STATUS_COLORS.llego,
      bg: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      label: "Abandonaron",
      value: stats?.abandono ?? 0,
      pct: stats?.pct_abandono,
      icon: XCircle,
      color: STATUS_COLORS.abandono,
      bg: "bg-red-50",
      textColor: "text-red-600",
    },
  ];

  return (
    <div className="rounded-2xl bg-white shadow-xl shadow-black/5 ring-1 ring-black/5 p-6 sm:p-8">
      {/* Header */}
      <div className="mb-6 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1d2f79]/10">
          <Activity className="h-4.5 w-4.5 text-[#1d2f79]" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">Estado de la Carrera</h3>
      </div>

      {/* Filtros independientes */}
      {filters && (
        <div className="mb-5 flex flex-wrap gap-2">
          {filters.distances.length > 0 && (
            <select
              value={circuito}
              onChange={(e) => setCircuito(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-[#1d2f79] focus:outline-none focus:ring-1 focus:ring-[#1d2f79]"
            >
              <option value="">Todos los circuitos</option>
              {filters.distances.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          )}
          {filters.categories.length > 0 && (
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-[#1d2f79] focus:outline-none focus:ring-1 focus:ring-[#1d2f79]"
            >
              <option value="">Todas las categorías</option>
              {filters.categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}
          {filters.genders.length > 0 && (
            <select
              value={genero}
              onChange={(e) => setGenero(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-[#1d2f79] focus:outline-none focus:ring-1 focus:ring-[#1d2f79]"
            >
              <option value="">Todos los géneros</option>
              {filters.genders.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center gap-8 lg:flex-row">
          <div className="h-[260px] w-[260px] animate-pulse rounded-full bg-slate-100" />
          <div className="flex-1 grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-8 lg:flex-row">
          {/* Donut chart */}
          <div className="relative shrink-0">
            {stats && stats.total > 0 ? (
              <div className="relative">
                <ResponsiveContainer width={260} height={260}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={75}
                      outerRadius={115}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "10px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                      }}
                      formatter={(value: number) => [value, "Ciclistas"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-4xl font-black text-[#1d2f79]">
                    {stats.total}
                  </span>
                  <span className="text-xs font-medium text-slate-400">
                    Ciclistas
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex h-[260px] w-[260px] items-center justify-center">
                <div className="flex flex-col items-center gap-2">
                  <Users className="h-12 w-12 text-slate-300" />
                  <span className="text-sm text-slate-400">Sin datos</span>
                </div>
              </div>
            )}
          </div>

          {/* Stat tiles */}
          <div className="flex-1 w-full grid grid-cols-3 gap-4">
            {statItems.map((item) => (
              <div
                key={item.label}
                className="relative overflow-hidden rounded-xl border border-slate-100 p-4 transition-shadow hover:shadow-md"
              >
                <div
                  className="absolute -top-6 -right-6 h-16 w-16 rounded-full blur-2xl opacity-15"
                  style={{ backgroundColor: item.color }}
                />
                <div className="relative">
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.bg}`}>
                      <item.icon className={`h-4 w-4 ${item.textColor}`} />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      {item.label}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black tracking-tight text-slate-900">
                      {item.value}
                    </span>
                    {item.pct !== null && item.pct !== undefined && (
                      <span className="text-sm font-medium text-slate-400">
                        {item.pct.toFixed(1)}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
