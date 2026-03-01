"use client";

import type { ReactNode } from "react";
import { AdminGuard } from "@/components/admin-guard";
import { AdminHeader } from "@/components/admin-header";

export default function AdminProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-gray-50/50">
        <AdminHeader />
        <main className="container mx-auto px-4 py-6">{children}</main>
      </div>
    </AdminGuard>
  );
}
