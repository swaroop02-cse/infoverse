import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { LEGAL_DOCUMENTS } from "@/data/legal";

export function LegalDocumentView({ docKey }: { docKey: string }) {
  const doc = LEGAL_DOCUMENTS[docKey] ?? LEGAL_DOCUMENTS["insurance-disclaimer"];
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <SectionHeader
        eyebrow="Legal & Compliance"
        title={doc.title}
        description={doc.subtitle}
      />
      <Badge variant="outline">Last Updated: {doc.lastUpdated}</Badge>
      <div className="space-y-5">
        {doc.sections.map((sec) => (
          <Card key={sec.heading}>
            <CardHeader>
              <CardTitle className="text-base">{sec.heading}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {sec.body}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
