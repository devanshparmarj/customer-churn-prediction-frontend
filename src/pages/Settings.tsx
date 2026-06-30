import { useState, useEffect } from "react";
import { getApiBaseUrl, setApiBaseUrl, clearPredictions, getPredictions, DEFAULT_API_FALLBACK } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Database, Trash2, Info } from "lucide-react";

export default function Settings() {
  const { toast } = useToast();
  const [apiUrl, setApiUrl] = useState("");
  const [modelVersion, setModelVersion] = useState("Unknown");

  useEffect(() => {
    setApiUrl(getApiBaseUrl());
    const preds = getPredictions();
    if (preds.length > 0) {
      setModelVersion(preds[0].model_version || "Unknown");
    }
  }, []);

  const handleSaveUrl = () => {
    setApiBaseUrl(apiUrl);
    toast({ title: "Settings Saved", description: "API Base URL updated." });
  };

  const handleClear = () => {
    clearPredictions();
    setModelVersion("Unknown");
    toast({ title: "Data Cleared", description: "All local prediction history has been deleted." });
  };

  return (
    <div className="max-w-2xl space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm">Manage configuration and local data.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>API Configuration</CardTitle>
          <CardDescription>Configure the connection to the predictive model backend.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="apiUrl">Base URL</Label>
            <div className="flex gap-2">
              <Input 
                id="apiUrl" 
                value={apiUrl} 
                onChange={(e) => setApiUrl(e.target.value)} 
                placeholder={DEFAULT_API_FALLBACK}
                data-testid="input-api-url"
              />
              <Button onClick={handleSaveUrl} data-testid="button-save-settings">Save</Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Leave empty to use the default: <code className="font-mono bg-muted px-1 rounded">{DEFAULT_API_FALLBACK}</code>
            </p>
          </div>

          <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-300">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>
              Your FastAPI backend must have CORS enabled for this origin. Add{" "}
              <code className="font-mono bg-amber-100 dark:bg-amber-900 px-1 rounded">CORSMiddleware</code>{" "}
              to your FastAPI app with <code className="font-mono bg-amber-100 dark:bg-amber-900 px-1 rounded">allow_origins=["*"]</code>{" "}
              (or your Replit preview domain) to allow browser requests.
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm pt-4 border-t">
            <Database className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Active Model Version:</span>
            <span className="font-mono font-medium">{modelVersion}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/20">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>Destructive actions for local storage.</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" data-testid="button-clear-history">
                <Trash2 className="w-4 h-4 mr-2" />
                Clear Prediction History
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your local prediction history and clear the dashboard data.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleClear} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete History
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
