"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useAdminSettings } from "@/hooks/use-admin-api";
import { Settings, MapPin, ShieldCheck, Key } from "lucide-react";

export default function AdminSettingsPage() {
  const { data: settings, isLoading } = useAdminSettings();

  const items = settings
    ? [
        {
          label: "Checkpoint de Meta",
          value: String(settings.finish_checkpoint_id ?? "-"),
          icon: MapPin,
        },
        {
          label: "Confianza minima para revision",
          value: settings.needs_review_min_conf
            ? `${Number(settings.needs_review_min_conf) * 100}%`
            : "-",
          icon: ShieldCheck,
        },
        {
          label: "Clave dispositivos",
          value: String(settings.device_api_key_hint ?? "****"),
          icon: Key,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Settings className="h-6 w-6 text-[#1d2f79]" />
        <h2 className="text-2xl font-bold text-[#1d2f79]">Configuracion</h2>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="flex animate-pulse gap-4 p-4">
                <div className="h-10 w-10 rounded-lg bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 rounded bg-muted" />
                  <div className="h-5 w-1/2 rounded bg-muted" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.label}>
              <CardContent className="flex items-start gap-4 p-4">
                <div className="rounded-lg bg-blue-50 p-2">
                  <item.icon className="h-5 w-5 text-[#1d2f79]" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="text-lg font-semibold">{item.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        Estos valores se configuran en el backend y son de solo lectura.
      </p>
    </div>
  );
}
