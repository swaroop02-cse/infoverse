"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function CsvExportCard({
  title,
  description,
  fileName,
  headers,
  rows,
}: {
  title: string;
  description: string;
  fileName: string;
  headers: string[];
  rows: Array<Array<string | number | null | undefined>>;
}) {
  function downloadCsv() {
    const csvLines = [
      headers.map((h) => `"${h}"`).join(","),
      ...rows.map((r) =>
        r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
      ),
    ];
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <span className="text-xs text-slate-500">{rows.length} record(s)</span>
        <Button size="sm" variant="outline" onClick={downloadCsv}>
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </Button>
      </CardContent>
    </Card>
  );
}
