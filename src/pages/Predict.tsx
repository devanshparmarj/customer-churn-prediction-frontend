import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import api from "@/lib/api";
import { savePrediction } from "@/lib/storage";
import { StoredPrediction } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2 } from "lucide-react";

const YES_NO = ["Yes", "No"] as const;
const YES_NO_NPS = ["Yes", "No", "No phone service"] as const;
const YES_NO_NIS = ["Yes", "No", "No internet service"] as const;

const formSchema = z.object({
  gender:            z.enum(["Male", "Female"],                    { required_error: "Required" }),
  senior_citizen:    z.enum(["0", "1"],                            { required_error: "Required" }),
  partner:           z.enum(YES_NO,                                { required_error: "Required" }),
  dependents:        z.enum(YES_NO,                                { required_error: "Required" }),
  tenure:            z.coerce.number().min(0, "Must be >= 0"),
  phone_service:     z.enum(YES_NO,                                { required_error: "Required" }),
  multiple_lines:    z.enum(YES_NO_NPS,                            { required_error: "Required" }),
  internet_service:  z.enum(["DSL", "Fiber optic", "No"],          { required_error: "Required" }),
  online_security:   z.enum(YES_NO_NIS,                            { required_error: "Required" }),
  online_backup:     z.enum(YES_NO_NIS,                            { required_error: "Required" }),
  device_protection: z.enum(YES_NO_NIS,                            { required_error: "Required" }),
  tech_support:      z.enum(YES_NO_NIS,                            { required_error: "Required" }),
  streaming_tv:      z.enum(YES_NO_NIS,                            { required_error: "Required" }),
  streaming_movies:  z.enum(YES_NO_NIS,                            { required_error: "Required" }),
  contract:          z.enum(["Month-to-month", "One year", "Two year"], { required_error: "Required" }),
  paperless_billing: z.enum(YES_NO,                                { required_error: "Required" }),
  payment_method:    z.enum([
    "Electronic check",
    "Mailed check",
    "Bank transfer (automatic)",
    "Credit card (automatic)",
  ], { required_error: "Required" }),
  monthly_charges:   z.coerce.number().min(0),
  total_charges:     z.coerce.number().min(0),
});

type FormValues = z.infer<typeof formSchema>;

function SelectField({
  control,
  name,
  label,
  options,
}: {
  control: any;
  name: keyof FormValues;
  label: string;
  options: readonly string[];
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <Select onValueChange={field.onChange} value={field.value as string}>
            <FormControl>
              <SelectTrigger data-testid={`select-${name}`}>
                <SelectValue placeholder="Select" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {options.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function riskBadgeClass(level: string) {
  if (level === "High")   return "bg-red-500 hover:bg-red-600 text-white";
  if (level === "Medium") return "bg-orange-500 hover:bg-orange-600 text-white";
  return "bg-green-500 hover:bg-green-600 text-white";
}

export default function NewPrediction() {
  const { toast } = useToast();
  const [result, setResult] = useState<StoredPrediction | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gender:            undefined,
      senior_citizen:    undefined,
      partner:           undefined,
      dependents:        undefined,
      tenure:            0,
      phone_service:     undefined,
      multiple_lines:    undefined,
      internet_service:  undefined,
      online_security:   undefined,
      online_backup:     undefined,
      device_protection: undefined,
      tech_support:      undefined,
      streaming_tv:      undefined,
      streaming_movies:  undefined,
      contract:          undefined,
      paperless_billing: undefined,
      payment_method:    undefined,
      monthly_charges:   0,
      total_charges:     0,
    },
  });

  const onSubmit = async (data: FormValues) => {
    const payload = {
      gender:            data.gender,
      senior_citizen:    Number(data.senior_citizen),
      partner:           data.partner,
      dependents:        data.dependents,
      tenure:            data.tenure,
      phone_service:     data.phone_service,
      multiple_lines:    data.multiple_lines,
      internet_service:  data.internet_service,
      online_security:   data.online_security,
      online_backup:     data.online_backup,
      device_protection: data.device_protection,
      tech_support:      data.tech_support,
      streaming_tv:      data.streaming_tv,
      streaming_movies:  data.streaming_movies,
      contract:          data.contract,
      paperless_billing: data.paperless_billing,
      payment_method:    data.payment_method,
      monthly_charges:   data.monthly_charges,
      total_charges:     data.total_charges,
    };

    console.log("Prediction Payload:", payload);

    try {
      const res = await api.post("/predict", payload);

      const prediction: StoredPrediction = {
        ...res.data,
        id:        crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        request:   payload,
      };

      savePrediction(prediction);
      setResult(prediction);

      toast({
        title: "Prediction Complete",
        description: "Customer churn risk successfully analyzed.",
      });
    } catch (error: any) {
      console.error("API Error response:", error.response?.data);

      let description = error.message || "Failed to connect to API";

      if (error.response?.status === 422) {
        const detail = error.response.data?.detail;
        if (Array.isArray(detail)) {
          description = detail
            .map((e: any) => {
              const field = Array.isArray(e.loc) ? e.loc.join(" → ") : String(e.loc);
              return `${field}: ${e.msg}`;
            })
            .join("\n");
        } else if (typeof detail === "string") {
          description = detail;
        } else {
          description = JSON.stringify(error.response.data);
        }
      } else if (error.response?.data?.message) {
        description = error.response.data.message;
      }

      toast({
        variant: "destructive",
        title: error.response?.status === 422
          ? `Validation Error (422)`
          : "API Error",
        description,
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Run Prediction</h1>
        <p className="text-muted-foreground text-sm">
          Enter customer features to estimate churn probability.
        </p>
      </div>

      {result && (
        <Card className="border-primary/20 shadow-sm bg-primary/5" data-testid="prediction-result">
          <CardHeader>
            <CardTitle>Prediction Result</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  Outcome
                </span>
                <p className="font-semibold text-lg" data-testid="result-prediction">
                  {result.prediction === "Churn" ? "Will Churn" : "Will Not Churn"}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  Risk Level
                </span>
                <div>
                  <Badge className={riskBadgeClass(result.risk_level)} data-testid="result-risk-level">
                    {result.risk_level}
                  </Badge>
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  Model
                </span>
                <p className="font-mono text-sm" data-testid="result-model-version">
                  {result.model_version}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  Status
                </span>
                <p className="text-sm capitalize" data-testid="result-status">
                  {result.status}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Churn Probability</span>
                <span className="font-bold" data-testid="result-churn-probability">
                  {(result.churn_probability * 100).toFixed(1)}%
                </span>
              </div>
              <Progress value={result.churn_probability * 100} className="h-2" />
            </div>

            <Button variant="outline" size="sm" onClick={() => setResult(null)}>
              Run Another Prediction
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-8"
              data-testid="prediction-form"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                {/* Column 1 — Identity & Billing */}
                <div className="space-y-4">
                  <h3 className="font-medium text-sm border-b pb-2">Identity & Billing</h3>

                  <SelectField control={form.control} name="gender"    label="Gender"    options={["Male", "Female"]} />
                  <SelectField control={form.control} name="partner"   label="Partner"   options={YES_NO} />
                  <SelectField control={form.control} name="dependents" label="Dependents" options={YES_NO} />
                  <SelectField control={form.control} name="senior_citizen" label="Senior Citizen" options={["0", "1"]} />
                  <SelectField control={form.control} name="paperless_billing" label="Paperless Billing" options={YES_NO} />
                  <SelectField control={form.control} name="payment_method" label="Payment Method" options={[
                    "Electronic check",
                    "Mailed check",
                    "Bank transfer (automatic)",
                    "Credit card (automatic)",
                  ]} />
                  <SelectField control={form.control} name="contract" label="Contract" options={["Month-to-month", "One year", "Two year"]} />

                  <FormField control={form.control} name="tenure" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tenure (months)</FormLabel>
                      <FormControl>
                        <Input type="number" min={0} {...field} data-testid="input-tenure" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="monthly_charges" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Charges ($)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" min={0} {...field} data-testid="input-monthly-charges" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="total_charges" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Charges ($)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" min={0} {...field} data-testid="input-total-charges" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {/* Column 2 — Phone & Internet */}
                <div className="space-y-4">
                  <h3 className="font-medium text-sm border-b pb-2">Phone & Internet</h3>

                  <SelectField control={form.control} name="phone_service"    label="Phone Service"    options={YES_NO} />
                  <SelectField control={form.control} name="multiple_lines"   label="Multiple Lines"   options={YES_NO_NPS} />
                  <SelectField control={form.control} name="internet_service" label="Internet Service" options={["DSL", "Fiber optic", "No"]} />
                </div>

                {/* Column 3 — Add-on Services */}
                <div className="space-y-4">
                  <h3 className="font-medium text-sm border-b pb-2">Add-on Services</h3>

                  <SelectField control={form.control} name="online_security"   label="Online Security"   options={YES_NO_NIS} />
                  <SelectField control={form.control} name="online_backup"     label="Online Backup"     options={YES_NO_NIS} />
                  <SelectField control={form.control} name="device_protection" label="Device Protection" options={YES_NO_NIS} />
                  <SelectField control={form.control} name="tech_support"      label="Tech Support"      options={YES_NO_NIS} />
                  <SelectField control={form.control} name="streaming_tv"      label="Streaming TV"      options={YES_NO_NIS} />
                  <SelectField control={form.control} name="streaming_movies"  label="Streaming Movies"  options={YES_NO_NIS} />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={form.formState.isSubmitting}
                data-testid="button-submit"
              >
                {form.formState.isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Calculate Risk
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
