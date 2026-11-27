
export type VehicleType =
  | "Car"
  | "Bike"
  | "Bus"
  | "Truck"
  | "Other";
export type Season = "Spring" | "Summer" | "Autumn" | "Winter";
export type Weather = "Sunny" | "Cloudy" | "Rainy" | "Snowy" | "Foggy";
export type TrafficLevel = "Low" | "Moderate" | "High";

export interface ParkingPredictionRequest {
  parking_id: string;
  total_spaces: number;
  vehicle_type: VehicleType;
  day_of_week: string;
  month: number;
  season: Season;
  is_weekend: number;
  is_holiday: number;
  temperature_c: number;
  local_event: string;
  traffic_level: TrafficLevel;
  parking_fee_per_hour: number;
  security_rating: number;
  cctv_available: number;
  lighting_available: number;
  hour: number;
  day: number;
  weekday_number: number;
  year: number;
  weather?: Weather;
}

export interface ParkingPredictionResponse {
  success?: boolean;
  message?: string;
  data?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface ParkingLocation {
  id: string;
  parkingCode: string;
  name: string;
  totalSpaces: number;
  vehicleTypes: string[];
  parkingFeePerHour: number;
  securityRating: number;
  cctvAvailable: boolean;
  lightingAvailable: boolean;
}

export const getParkingLocations = async (): Promise<ParkingLocation[]> => {
  const response = await fetch('/api/proxy/parking/locations', {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message || 'Unable to fetch parking locations');
  }

  const result = await response.json();
  return result.data as ParkingLocation[];
};


export async function predictParking(
  payload: ParkingPredictionRequest,
): Promise<ParkingPredictionResponse> {
  const response = await fetch("/api/proxy/parking/predict", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    cache: "no-store",
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok || result.success === false) {
    const validationErrors = Array.isArray(result.errors)
      ? result.errors
          .map(
            (error: { field?: string; message?: string }) =>
              `${error.field ?? "Field"}: ${error.message ?? "Invalid value"}`,
          )
          .join("\n")
      : "";

    throw new Error(
      validationErrors ||
        result.message ||
        "Failed to generate parking prediction.",
    );
  }

  return result as ParkingPredictionResponse;
}
