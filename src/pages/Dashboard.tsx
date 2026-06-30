import { useMemo } from "react";
import { Link } from "wouter";
import { getPredictions } from "@/lib/storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Plus, AlertCircle, Users, Percent } from "lucide-react";

export default function Dashboard() {
  const predictions = useMemo(() => getPredictions(), []);

  const stats = useMemo(() => {
    if (!predictions.length) return { total: 0, highRisk: 0, avgProb: 0 };
    const highRisk = predictions.filter((p) => p.risk_level === "High").length;
    const avgProb = predictions.reduce((acc, curr) => acc + curr.churn_probability, 0) / predictions.length;
    return { total: predictions.length, highRisk, avgProb };
  }, [predictions]);

  const chartData = useMemo(() => {
    return predictions.slice(0, 10).reverse().map((p, i) => ({
      name: p.id.slice(0, 4),
      probability: p.churn_probability * 100
    }));
  }, [predictions]);

  if (!predictions.length) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center max-w-md mx-auto space-y-6">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary">
          <Activity className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight mb-2">No predictions yet</h2>
          <p className="text-muted-foreground text-sm">Run your first churn prediction to start seeing insights and history.</p>
        </div>
        <Link href="/predict" className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" /> New Prediction
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <Link href="/predict" className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" /> Predict
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card data-testid="stat-total">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Predictions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card data-testid="stat-high-risk">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">High Risk Customers</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.highRisk}</div>
          </CardContent>
        </Card>
        <Card data-testid="stat-avg-prob">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Churn Probability</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(stats.avgProb * 100).toFixed(1)}%</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Recent Predictions</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer ID</TableHead>
                  <TableHead>Risk Level</TableHead>
                  <TableHead>Probability</TableHead>
                  <TableHead>Outcome</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {predictions.slice(0, 5).map((p) => (
                  <TableRow key={p.id} data-testid={`row-prediction-${p.id}`}>
                    <TableCell className="font-mono text-xs">{p.id.slice(0, 8)}</TableCell>
                    <TableCell>
                      <Badge variant={p.risk_level === 'High' ? 'destructive' : p.risk_level === 'Medium' ? 'secondary' : 'default'} className={p.risk_level === 'Low' ? 'bg-green-500 hover:bg-green-600 text-white' : ''}>
                        {p.risk_level}
                      </Badge>
                    </TableCell>
                    <TableCell>{(p.churn_probability * 100).toFixed(1)}%</TableCell>
                    <TableCell>{p.prediction === "Churn" ? "Will Churn" : "Will Not Churn"}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{new Date(p.timestamp).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Probabilities</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '6px', border: '1px solid #e5e7eb' }} />
                <Bar dataKey="probability" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Ensure Activity is imported for the empty state
import { Activity } from "lucide-react";
