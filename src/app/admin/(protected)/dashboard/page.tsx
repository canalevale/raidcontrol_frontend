"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminDashboard } from "@/hooks/use-admin-api";
import {
  LayoutDashboard,
  ClipboardList,
  List,
  Users,
  MapPin,
  Smartphone,
  Tag,
  Settings,
} from "lucide-react";

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useAdminDashboard();

  const statCards = [
    {
      title: "Total Eventos",
      value: stats?.total_events ?? 0,
      icon: List,
      color: "text-[#1d2f79]",
      bg: "bg-blue-50",
    },
    {
      title: "Pendientes de Revision",
      value: stats?.needs_review_count ?? 0,
      icon: ClipboardList,
      color: "text-[#d85714]",
      bg: "bg-orange-50",
      href: "/admin/revision",
    },
    {
      title: "Ciclistas Registrados",
      value: stats?.total_cyclists ?? 0,
      icon: Users,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Eventos Hoy",
      value: stats?.events_today ?? 0,
      icon: LayoutDashboard,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  const quickLinks = [
    { title: "Revisiones", href: "/admin/revision", icon: ClipboardList },
    { title: "Eventos", href: "/admin/events", icon: List },
    { title: "Ciclistas", href: "/admin/cyclists", icon: Users },
    { title: "Puestos de Control", href: "/admin/checkpoints", icon: MapPin },
    { title: "Dispositivos", href: "/admin/devices", icon: Smartphone },
    { title: "Categorias", href: "/admin/categories", icon: Tag },
    { title: "Configuracion", href: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#1d2f79]">Panel de Control</h2>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((card) => {
          const content = (
            <Card key={card.title} className="overflow-hidden">
              <CardContent className="p-4">
                {isLoading ? (
                  <div className="animate-pulse space-y-2">
                    <div className="h-4 w-20 rounded bg-muted" />
                    <div className="h-8 w-16 rounded bg-muted" />
                  </div>
                ) : (
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {card.title}
                      </p>
                      <p className="text-3xl font-bold tracking-tight">
                        {card.value}
                      </p>
                    </div>
                    <div className={`rounded-lg p-2 ${card.bg}`}>
                      <card.icon className={`h-5 w-5 ${card.color}`} />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
          return card.href ? (
            <Link key={card.title} href={card.href}>
              {content}
            </Link>
          ) : (
            <div key={card.title}>{content}</div>
          );
        })}
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold text-[#1d2f79]">
          Accesos rapidos
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <Card className="transition-colors hover:bg-muted/50">
                <CardContent className="flex items-center gap-3 p-4">
                  <link.icon className="h-5 w-5 text-[#d85714]" />
                  <span className="text-sm font-medium">{link.title}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
