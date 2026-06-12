import { useState, useMemo } from "react";
import { useListEntities, useGetEntityGraph } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { Search } from "lucide-react";
import ReactFlow, { Background, Controls, MiniMap, useNodesState, useEdgesState } from "reactflow";
import "reactflow/dist/style.css";
import { Label } from "@/components/ui/label";

const NODE_COLORS: Record<string, string> = {
  Person: "#01411C",
  Vehicle: "#f59e0b",
  Property: "#0ea5e9",
  Meter: "#8b5cf6",
  TaxReturn: "#14b8a6",
  Phone: "#ec4899",
  Business: "#6366f1",
  BankAccount: "#0d9488",
  TravelRecord: "#d97706"
};

export default function Graph() {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [selectedEntityId, setSelectedEntityId] = useState<number | null>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);

  const { data: listData } = useListEntities({ 
    q: search.length > 2 ? search : undefined,
    risk_band: riskFilter !== "all" ? riskFilter as any : undefined,
    limit: 20
  });

  const { data: graphData } = useGetEntityGraph(selectedEntityId!, {
    query: { enabled: !!selectedEntityId } as any
  });

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useMemo(() => {
    if (graphData) {
      setNodes(graphData.nodes.map((n, i) => ({
        id: n.id,
        position: { x: Math.random() * 400, y: Math.random() * 400 }, // basic random layout
        data: { label: n.label, properties: n.properties, type: n.type },
        style: { 
          background: NODE_COLORS[n.type] || '#ccc',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          padding: '10px',
          fontWeight: 'bold',
          width: 150
        }
      })));
      setEdges(graphData.edges.map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.relationship,
        animated: true
      })));
    } else {
      setNodes([]);
      setEdges([]);
    }
  }, [graphData, setNodes, setEdges]);

  const onNodeClick = (_: any, node: any) => {
    setSelectedNode(node);
  };

  return (
    <div className="flex h-[calc(100vh-6rem)] w-full">
      {/* Left Panel */}
      <div className="w-80 border-r border-gray-200 bg-white flex flex-col">
        <div className="p-4 border-b space-y-4">
          <h2 className="font-bold text-lg">Entities</h2>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input 
              placeholder="Search entities..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={riskFilter} onValueChange={setRiskFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Risks" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Risks</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 overflow-auto p-2 space-y-2">
          {(listData?.entities ?? []).map(entity => (
            <div 
              key={entity.id}
              onClick={() => setSelectedEntityId(entity.id)}
              className={`p-3 rounded-md cursor-pointer border transition-colors ${
                selectedEntityId === entity.id 
                  ? 'border-primary bg-primary/5' 
                  : 'border-transparent hover:bg-gray-50'
              }`}
            >
              <div className="font-medium text-sm truncate">{entity.canonicalName}</div>
              <div className="text-xs text-gray-500 mt-1">{entity.cnic}</div>
              <div className="mt-2">
                <RiskBadge level={entity.riskBand} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Graph Area */}
      <div className="flex-1 relative bg-gray-50">
        {selectedEntityId ? (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            fitView
          >
            <Background />
            <Controls />
            <MiniMap />
          </ReactFlow>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            Select an entity to view its knowledge graph
          </div>
        )}
      </div>

      {/* Right Panel */}
      {selectedNode && (
        <div className="w-80 border-l border-gray-200 bg-white flex flex-col shadow-lg z-10">
          <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
            <h3 className="font-bold text-lg">{selectedNode.data.type}</h3>
            <button onClick={() => setSelectedNode(null)} className="text-gray-400 hover:text-gray-600">×</button>
          </div>
          <div className="p-4 flex-1 overflow-auto">
            <div className="space-y-4">
              <div>
                <Label className="text-xs text-gray-500 uppercase tracking-wider">Label</Label>
                <div className="font-medium mt-1">{selectedNode.data.label}</div>
              </div>
              
              <div className="pt-4 border-t">
                <Label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">Properties</Label>
                <dl className="space-y-2">
                  {Object.entries(selectedNode.data.properties || {}).map(([k, v]) => (
                    <div key={k} className="bg-gray-50 p-2 rounded">
                      <dt className="text-xs text-gray-500 font-mono mb-1">{k}</dt>
                      <dd className="text-sm break-words">{String(v)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
