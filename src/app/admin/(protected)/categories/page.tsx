"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdminCategories } from "@/hooks/use-admin-api";

export default function AdminCategoriesPage() {
  const { data: categories, isLoading } = useAdminCategories();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#1d2f79]">Categorias</h2>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">
              Cargando categorias...
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Categoria</TableHead>
                  <TableHead className="w-40">Ciclistas</TableHead>
                  <TableHead className="w-32" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories && categories.length > 0 ? (
                  categories.map((cat) => (
                    <TableRow key={cat.categoria}>
                      <TableCell className="font-medium">
                        {cat.categoria}
                      </TableCell>
                      <TableCell>{cat.cyclist_count}</TableCell>
                      <TableCell>
                        <Link
                          href={`/admin/cyclists?categoria=${encodeURIComponent(cat.categoria)}`}
                          className="text-sm text-[#1d2f79] hover:underline"
                        >
                          Ver ciclistas
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                      No hay categorias registradas
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
