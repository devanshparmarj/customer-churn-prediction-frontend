export interface PredictionRequest {
  gender: "Male" | "Female";
  senior_citizen: number;
  partner: "Yes" | "No";
  dependents: "Yes" | "No";
  tenure: number;
  phone_service: "Yes" | "No";
  multiple_lines: "Yes" | "No" | "No phone service";
  internet_service: "DSL" | "Fiber optic" | "No";
  online_security: "Yes" | "No" | "No internet service";
  online_backup: "Yes" | "No" | "No internet service";
  device_protection: "Yes" | "No" | "No internet service";
  tech_support: "Yes" | "No" | "No internet service";
  streaming_tv: "Yes" | "No" | "No internet service";
  streaming_movies: "Yes" | "No" | "No internet service";
  contract: "Month-to-month" | "One year" | "Two year";
  paperless_billing: "Yes" | "No";
  payment_method:
    | "Electronic check"
    | "Mailed check"
    | "Bank transfer (automatic)"
    | "Credit card (automatic)";
  monthly_charges: number;
  total_charges: number;
}

export interface PredictionResponse {
  prediction: string;
  churn_probability: number;
  risk_level: string;
  model_version: string;
  status: string;
}

export interface StoredPrediction extends PredictionResponse {
  id: string;
  timestamp: string;
  request: PredictionRequest;
}
