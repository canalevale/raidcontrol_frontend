"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import {
  LogOut,
  LayoutDashboard,
  ClipboardList,
  List,
  Users,
  MapPin,
  Smartphone,
  Tag,
  Settings,
} from "lucide-react";

const navLinks = [
  { title: "Inicio", href: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Revisiones", href: "/admin/revision", icon: ClipboardList },
  { title: "Eventos", href: "/admin/events", icon: List },
  { title: "Ciclistas", href: "/admin/cyclists", icon: Users },
  { title: "Puestos", href: "/admin/checkpoints", icon: MapPin },
  { title: "Dispositivos", href: "/admin/devices", icon: Smartphone },
  { title: "Categorias", href: "/admin/categories", icon: Tag },
  { title: "Config", href: "/admin/settings", icon: Settings },
];

export function AdminHeader() {
  const { logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.replace("/admin/login");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-[#1d2f79]">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-6 overflow-x-auto">
          <h1 className="shrink-0 text-lg font-bold text-white tracking-tight">
            RAID CONTROL
            <span className="ml-2 text-sm font-normal text-white/70">
              Admin
            </span>
          </h1>
          <nav className="flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                    isActive
                      ? "bg-white/20 text-white"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <link.icon className="h-3.5 w-3.5" />
                  {link.title}
                </Link>
              );
            })}
          </nav>
        </div>
        <button
          onClick={handleLogout}
          className="flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-white/80 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Cerrar sesion</span>
        </button>
      </div>
    </header>
  );
}
