import { useMemo } from "react";
import { getPredictions } from "@/lib/storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from "recharts";
import { AlertTriangle, Activity } from "lucide-react";

export default function Analytics() {
  const predictions = useMemo(() => getPredictions(), []);

  const riskData = useMemo(() => {
    const counts = { Low: 0, Medium: 0, High: 0 };
    predictions.forEach(p => { counts[p.risk_level as keyof typeof counts]++; });
    return [
      { name: 'Low Risk', count: counts.Low, fill: '#22c55e' },
      { name: 'Medium Risk', count: counts.Medium, fill: '#eab308' },
      { name: 'High Risk', count: counts.High, fill: '#ef4444' },
    ];
  }, [predictions]);

  const timelineData = useMemo(() => {
    return [...predictions].reverse().map(p => ({
      date: new Date(p.timestamp).toLocaleDateString(),
      probability: p.churn_probability * 100
    }));
  }, [predictions]);

  const highestRisk = useMemo(() => {
    if (!predictions.length) return null;
    return predictions.reduce((prev, curr) => (curr.churn_probability > prev.churn_probability) ? curr : prev);
  }, [predictions]);

  if (!predictions.length) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
        <Activity className="w-12 h-12 text-muted-foreground/30" />
        <div>
          <h2 className="text-xl font-medium mb-1">Insufficient Data</h2>
          <p className="text-muted-foreground text-sm">Run more predictions to unlock analytics.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground text-sm">Insights from prediction history.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle>Probability Over Time</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <defs>
                  <linearGradient id="colorProb" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ borderRadius: '6px' }} />
                <Area type="monotone" dataKey="probability" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorProb)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Risk Distribution</CardTitle>
            </CardHeader>
            <CardContent className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riskData} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{fill: 'transparent'}} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {riskData.map((entry, index) => (
                      <cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {highestRisk && (
             <Card className="border-destructive/30 bg-destructive/5">
               <CardHeader className="pb-2">
                 <CardTitle className="text-sm text-destructive flex items-center gap-2">
                   <AlertTriangle className="w-4 h-4" />
                   Highest Risk Case
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <div className="text-3xl font-bold">{(highestRisk.churn_probability * 100).toFixed(1)}%</div>
                 <p className="text-sm font-mono text-muted-foreground mt-1">ID: {highestRisk.id.slice(0, 8)}</p>
               </CardContent>
             </Card>
          )}
        </div>
      </div>
    </div>
  );
}
