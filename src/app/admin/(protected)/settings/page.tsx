"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useAdminSettings,
  useAdminRaceSettings,
  useUpdateRaceSettings,
} from "@/hooks/use-admin-api";
import { Settings, MapPin, ShieldCheck, Key, Timer, Check } from "lucide-react";

function toLocalDatetimeValue(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function localDatetimeToISO(value: string): string {
  const d = new Date(value);
  return d.toISOString();
}

export default function AdminSettingsPage() {
  const { data: settings, isLoading } = useAdminSettings();
  const { data: raceSettings, isLoading: isLoadingRace } =
    useAdminRaceSettings();
  const updateRace = useUpdateRaceSettings();

  const [datetimeValue, setDatetimeValue] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (raceSettings?.race_start_time) {
      setDatetimeValue(toLocalDatetimeValue(raceSettings.race_start_time));
    } else {
      setDatetimeValue("");
    }
  }, [raceSettings]);

  const handleSave = () => {
    if (!datetimeValue) return;
    setSaved(false);
    updateRace.mutate(
      { race_start_time: localDatetimeToISO(datetimeValue) },
      { onSuccess: () => setSaved(true) }
    );
  };

  const handleDeactivate = () => {
    setSaved(false);
    updateRace.mutate(
      { race_start_time: null },
      {
        onSuccess: () => {
          setDatetimeValue("");
          setSaved(true);
        },
      }
    );
  };

  const isActive =
    raceSettings?.race_start_time &&
    new Date(raceSettings.race_start_time).getTime() > Date.now();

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

      {/* Race Settings Section */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-[#1d2f79]" />
            <h3 className="text-lg font-bold text-[#1d2f79]">
              Cuenta Regresiva
            </h3>
          </div>

          {isLoadingRace ? (
            <div className="h-20 animate-pulse rounded-lg bg-muted" />
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="race-start">Fecha y hora de largada</Label>
                <Input
                  id="race-start"
                  type="datetime-local"
                  value={datetimeValue}
                  onChange={(e) => {
                    setDatetimeValue(e.target.value);
                    setSaved(false);
                  }}
                  className="max-w-xs"
                />
              </div>

              <div className="flex items-center gap-2 text-sm">
                <span
                  className={`inline-block h-2.5 w-2.5 rounded-full ${
                    isActive ? "bg-green-500" : "bg-slate-300"
                  }`}
                />
                <span className="text-muted-foreground">
                  {isActive ? "Activa" : "Inactiva"}
                  {isActive &&
                    raceSettings?.race_start_time &&
                    ` — ${new Date(raceSettings.race_start_time).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" })}`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  onClick={handleSave}
                  disabled={!datetimeValue || updateRace.isPending}
                  className="bg-[#1d2f79] hover:bg-[#1d2f79]/90"
                  size="sm"
                >
                  {updateRace.isPending ? "Guardando..." : "Guardar"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDeactivate}
                  disabled={
                    updateRace.isPending || !raceSettings?.race_start_time
                  }
                >
                  Desactivar countdown
                </Button>
                {saved && (
                  <span className="flex items-center gap-1 text-sm text-green-600">
                    <Check className="h-4 w-4" />
                    Guardado
                  </span>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
