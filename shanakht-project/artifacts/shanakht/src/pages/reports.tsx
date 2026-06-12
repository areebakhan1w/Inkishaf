import { useState } from "react";
import { useLocation } from "wouter";
import { useListCases, useGenerateDossier, useGetDossier } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Loader2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function Reports() {
  const [selectedCaseId, setSelectedCaseId] = useState<number | null>(null);
  const { data: cases, isLoading: casesLoading, refetch } = useListCases();
  const { data: dossier, isLoading: dossierLoading } = useGetDossier(selectedCaseId!, {
    query: { enabled: !!selectedCaseId } as any
  });

  const generateMutation = useGenerateDossier({
    mutation: {
      onSuccess: () => {
        refetch();
      }
    }
  });

  const handleGenerate = (caseId: number) => {
    setSelectedCaseId(caseId);
    generateMutation.mutate({ id: caseId });
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'under_review': return 'bg-amber-100 text-amber-800';
      case 'escalated': return 'bg-red-100 text-red-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto flex gap-6 h-[calc(100vh-6rem)]">
      <div className="flex-1 overflow-auto">
        <h2 className="text-2xl font-bold tracking-tight mb-6">Case Dossiers</h2>
        
        <div className="bg-white rounded-lg border shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium border-b">
              <tr>
                <th className="px-6 py-4">Case ID</th>
                <th className="px-6 py-4">Entity ID</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created Date</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {casesLoading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">Loading cases...</td></tr>
              ) : cases?.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">No cases found.</td></tr>
              ) : (
                cases?.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono">CASE-{c.id.toString().padStart(4, '0')}</td>
                    <td className="px-6 py-4 font-mono">ENT-{c.entityId}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${getStatusColor(c.status)}`}>
                        {c.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right flex gap-2 justify-end">
                      <Button variant="outline" size="sm" onClick={() => setSelectedCaseId(c.id)}>
                        <FileText className="w-4 h-4 mr-2" />
                        View
                      </Button>
                      <Button 
                        size="sm" 
                        onClick={() => handleGenerate(c.id)}
                        disabled={generateMutation.isPending && selectedCaseId === c.id}
                      >
                        {generateMutation.isPending && selectedCaseId === c.id ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <FileText className="w-4 h-4 mr-2" />
                        )}
                        Generate
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCaseId && (
        <Card className="w-[500px] flex flex-col h-full shadow-lg border-l-4 border-l-primary rounded-none md:rounded-lg">
          <CardHeader className="border-b bg-gray-50 flex flex-row justify-between items-start pb-4">
            <div>
              <CardTitle className="text-xl">Intelligence Dossier</CardTitle>
              <p className="text-sm text-gray-500 mt-1 font-mono">CASE-{selectedCaseId.toString().padStart(4, '0')}</p>
            </div>
            <Button variant="outline" size="icon" title="Print/Download">
              <Download className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-hidden">
            <ScrollArea className="h-full p-6">
              {dossierLoading || (generateMutation.isPending && selectedCaseId) ? (
                <div className="flex flex-col items-center justify-center h-40 space-y-4 text-gray-500">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p>Synthesizing Intelligence Dossier...</p>
                </div>
              ) : dossier ? (
                <div className="space-y-8">
                  {dossier.sections.map((section, idx) => (
                    <div key={idx} className="space-y-3">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-primary border-b pb-1">
                        {section.title}
                      </h3>
                      <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                        {section.content}
                      </div>
                    </div>
                  ))}
                  <div className="pt-6 mt-6 border-t text-xs text-gray-400 text-center font-mono">
                    <p>GENERATED BY SHANAKHT AI CORE</p>
                    <p>TIMESTAMP: {new Date(dossier.generatedAt).toISOString()}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">Dossier generation failed or not found.</div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
