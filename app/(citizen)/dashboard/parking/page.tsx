"use client";

import { useState } from "react";
import {
  Activity,
  Car,
  Bike,
  Bus,
  ParkingSquare,
  CloudSun,
  CalendarDays,
  MapPin,
  Loader2,
  RefreshCw,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Gauge,
} from "lucide-react";
import { toast } from "sonner";

import {
  predictParking,
  getParkingLocations,
  type ParkingPredictionRequest,
  type VehicleType,
  type Season,
  type Weather,
  type TrafficLevel,
} from "@/lib/api/parking";

import { useQuery } from "@tanstack/react-query";

interface PredictionResult {
  occupancy: number;
  occupied: number;
  available: number;
  total: number;
}

function getResult(
  response: Record<string, unknown>,
  total: number,
): PredictionResult | null {
  const nested =
    response.data && typeof response.data === "object"
      ? (response.data as Record<string, unknown>)
      : {};

  const sources = [nested, response];

  const findNumber = (keys: string[]) => {
    for (const source of sources) {
      for (const key of keys) {
        const value = source[key];

        if (typeof value === "number" && Number.isFinite(value)) {
          return value;
        }
      }
    }

    return null;
  };

  let occupancy = findNumber([
    "occupancy_rate",
    "occupancy_percentage",
    "predicted_occupancy",
    "prediction",
  ]);

  if (occupancy === null) return null;

  // Support fractional (0.72) and percentage (72) predictions.
  if (occupancy >= 0 && occupancy <= 1) {
    occupancy *= 100;
  }

  if (occupancy < 0 || occupancy > 100) {
    return null;
  }

  const occupiedValue = findNumber([
    "occupied_spaces",
    "predicted_occupied_spaces",
  ]);

  const availableValue = findNumber([
    "available_spaces",
    "predicted_available_spaces",
  ]);

  const occupied =
    occupiedValue !== null
      ? Math.round(occupiedValue)
      : Math.round((occupancy / 100) * total);

  const available =
    availableValue !== null ? Math.round(availableValue) : total - occupied;

  return {
    occupancy: Math.round(occupancy * 10) / 10,
    occupied,
    available,
    total,
  };
}

const vehicleOptions: {
  value: VehicleType;
  label: string;
  icon: typeof Car;
}[] = [
  { value: "Car", label: "Car", icon: Car },
  { value: "Bike", label: "Bike", icon: Bike },
  { value: "Bus", label: "Bus", icon: Bus },
  { value: "Truck", label: "Truck", icon: Car },
  { value: "Other", label: "Other", icon: ParkingSquare },
];

const selectClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-primary/30 focus:border-primary";

const labelClass = "mb-2 block text-sm font-medium text-foreground";

function ResultCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  description: string;
  icon: typeof Car;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>
        <div className={`rounded-lg p-2 ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight">{value}</p>

      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

export default function SmartParkingPage() {
  const [parkingId, setParkingId] = useState("");

  const {
    data: parkingLocations = [],
    isLoading: isLoadingLocations,
    isError: isLocationsError,
    error: locationsError,
    refetch: refetchLocations,
  } = useQuery({
    queryKey: ["parking-locations"],
    queryFn: getParkingLocations,
    staleTime: 5 * 60 * 1000,
  });

  const selectedParking = parkingLocations.find(
    (parking) => parking.parkingCode === parkingId,
  );

  const totalSpaces = selectedParking
    ? String(selectedParking.totalSpaces)
    : "";

  const [vehicleType, setVehicleType] = useState<VehicleType>("Car");
  const [season, setSeason] = useState<Season>("Autumn");
  const [weather, setWeather] = useState<Weather>("Sunny");
  const [traffic, setTraffic] = useState<TrafficLevel>("Moderate");

  const [localEvent, setLocalEvent] = useState(false);
  const [holiday, setHoliday] = useState(false);

  const [parkingFee, setParkingFee] = useState("0");
  const [securityRating, setSecurityRating] = useState("3");
  const [cctvAvailable, setCctvAvailable] = useState(true);
  const [lightingAvailable, setLightingAvailable] = useState(true);

  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function handlePrediction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedParking) {
      toast.error("Please select a valid parking location.");
      return;
    }

    const capacity = selectedParking.totalSpaces;
    const fee = Number(parkingFee);
    const security = Number(securityRating);

    if (!Number.isInteger(capacity) || capacity <= 0) {
      toast.error("Enter a valid parking capacity.");
      return;
    }

    if (!Number.isFinite(fee) || fee < 0) {
      toast.error("Enter a valid parking fee.");
      return;
    }

    if (!Number.isFinite(security) || security < 0) {
      toast.error("Enter a valid security rating.");
      return;
    }

    const now = new Date();

    // JavaScript: Sunday = 0, Monday = 1, ..., Saturday = 6.
    // Convert to Monday = 0, ..., Sunday = 6.
    const weekdayNumber = (now.getDay() + 6) % 7;

    const payload: ParkingPredictionRequest = {
      parking_id: selectedParking.parkingCode,
      total_spaces: capacity,
      vehicle_type: vehicleType,

      day_of_week: now.toLocaleDateString("en-US", {
        weekday: "long",
      }),

      month: now.getMonth() + 1,
      season,

      is_weekend: [0, 6].includes(now.getDay()) ? 1 : 0,
      is_holiday: holiday ? 1 : 0,

      temperature_c: 20,

      local_event: localEvent ? "Local Event" : "None",

      traffic_level: traffic,

      parking_fee_per_hour: fee,
      security_rating: security,

      cctv_available: cctvAvailable ? 1 : 0,
      lighting_available: lightingAvailable ? 1 : 0,

      hour: now.getHours(),
      day: now.getDate(),
      weekday_number: weekdayNumber,
      year: now.getFullYear(),

      weather,
    };

    setLoading(true);
    setResult(null);

    try {
      const response = await predictParking(payload);

      const normalized = getResult(
        response as Record<string, unknown>,
        capacity,
      );

      if (!normalized) {
        throw new Error(
          "Prediction received, but no recognized occupancy value was returned. Check the backend response.",
        );
      }

      if (
        normalized.occupied < 0 ||
        normalized.available < 0 ||
        normalized.occupied + normalized.available !== capacity
      ) {
        throw new Error(
          "The backend returned inconsistent parking-space counts. Please verify the prediction response.",
        );
      }

      setResult(normalized);
      toast.success("Parking prediction generated!");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to generate prediction.",
      );
    } finally {
      setLoading(false);
    }
  }

  const occupancyColor =
    result && result.occupancy >= 80
      ? "text-red-500"
      : result && result.occupancy >= 60
        ? "text-amber-500"
        : "text-emerald-500";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-primary">
            <ParkingSquare className="h-4 w-4" />
            CityFix Smart Services
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Smart Parking
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Check estimated parking availability before travelling.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
          <Activity className="h-4 w-4 text-emerald-500" />
          ML-powered prediction
        </div>
      </div>

      {/* Information banner */}
      <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
        <Gauge className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

        <div>
          <p className="text-sm font-semibold">Plan your parking in advance</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Select a parking area and provide current conditions to estimate its
            occupancy using the trained ML model. Predictions are estimates, not
            guaranteed availability.
          </p>
        </div>
      </div>

      {/* Prediction form */}
      <form onSubmit={handlePrediction} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main form */}
          <div className="space-y-6 lg:col-span-2">
            {/* Parking details */}
            <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <MapPin className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-semibold">Parking details</h2>
                  <p className="text-xs text-muted-foreground">
                    Select your parking facility and vehicle.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Parking location ID</label>

                  <select
                    value={parkingId}
                    onChange={(e) => {
                      setParkingId(e.target.value);
                      setResult(null);
                    }}
                    className={selectClass}
                    required
                    disabled={isLoadingLocations || isLocationsError}
                  >
                    <option value="">
                      {isLoadingLocations
                        ? "Loading parking locations..."
                        : isLocationsError
                          ? "Unable to load locations"
                          : "Select parking location"}
                    </option>

                    {parkingLocations.map((parking) => (
                      <option key={parking.id} value={parking.parkingCode}>
                        {parking.parkingCode} - {parking.name}
                      </option>
                    ))}
                  </select>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Select an existing parking facility.
                  </p>

                  {isLocationsError && (
                    <div className="mt-2 flex items-center justify-between gap-2 text-xs text-destructive">
                      <span>
                        {locationsError instanceof Error
                          ? locationsError.message
                          : "Failed to load parking locations."}
                      </span>

                      <button
                        type="button"
                        onClick={() => refetchLocations()}
                        className="underline"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {!isLoadingLocations &&
                    !isLocationsError &&
                    parkingLocations.length === 0 && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        No active parking locations available.
                      </p>
                    )}

                </div>

                <div>
                  <label className={labelClass}>Total parking spaces</label>

                  <input
                    type="number"
                    value={totalSpaces}
                    className={`${selectClass} cursor-not-allowed`}
                    placeholder="Automatically populated"
                    readOnly
                    disabled={!selectedParking}
                  />

                  <p className="mt-1 text-xs text-muted-foreground">
                    Automatically fetched from the selected parking facility.
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <label className={labelClass}>Vehicle type</label>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {vehicleOptions.map((vehicle) => {
                    const Icon = vehicle.icon;
                    const selected = vehicleType === vehicle.value;

                    return (
                      <button
                        key={vehicle.value}
                        type="button"
                        onClick={() => setVehicleType(vehicle.value)}
                        aria-pressed={selected}
                        className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm transition ${
                          selected
                            ? "border-primary bg-primary/5 text-primary ring-1 ring-primary"
                            : "border-border hover:bg-muted"
                        }`}
                      >
                        <Icon className="h-6 w-6" />
                        <span className="font-medium">{vehicle.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Prediction context */}
            <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600">
                  <CloudSun className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-semibold">Prediction context</h2>
                  <p className="text-xs text-muted-foreground">
                    Provide environmental and traffic conditions.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Season</label>

                  <select
                    className={selectClass}
                    value={season}
                    onChange={(e) => setSeason(e.target.value as Season)}
                  >
                    <option value="Spring">Spring</option>
                    <option value="Summer">Summer</option>
                    <option value="Autumn">Autumn</option>
                    <option value="Winter">Winter</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Weather</label>

                  <select
                    className={selectClass}
                    value={weather}
                    onChange={(e) => setWeather(e.target.value as Weather)}
                  >
                    <option value="Sunny">Sunny</option>
                    <option value="Cloudy">Cloudy</option>
                    <option value="Rainy">Rainy</option>
                    <option value="Snowy">Snowy</option>
                    <option value="Foggy">Foggy</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Traffic conditions</label>

                  <select
                    className={selectClass}
                    value={traffic}
                    onChange={(e) => setTraffic(e.target.value as TrafficLevel)}
                  >
                    <option value="Low">Low</option>
                    <option value="Moderate">Moderate</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Parking fee per hour</label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={parkingFee}
                    onChange={(e) => setParkingFee(e.target.value)}
                    className={selectClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Security rating</label>

                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={securityRating}
                    onChange={(e) => setSecurityRating(e.target.value)}
                    className={selectClass}
                    placeholder="Enter security rating"
                    required
                  />
                </div>
              </div>

              {/* Facility features */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-3 rounded-lg border border-border p-3">
                  <input
                    type="checkbox"
                    checked={cctvAvailable}
                    onChange={(e) => setCctvAvailable(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span className="text-sm">CCTV available</span>
                </label>

                <label className="flex items-center gap-3 rounded-lg border border-border p-3">
                  <input
                    type="checkbox"
                    checked={lightingAvailable}
                    onChange={(e) => setLightingAvailable(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span className="text-sm">Lighting available</span>
                </label>
              </div>

              {/* Events */}
              <div className="mt-6 space-y-3 border-t border-border pt-5">
                <p className="text-sm font-medium">Special circumstances</p>

                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3">
                  <input
                    type="checkbox"
                    checked={localEvent}
                    onChange={(e) => setLocalEvent(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />

                  <CalendarDays className="h-4 w-4 text-muted-foreground" />

                  <span className="text-sm">Local event happening nearby</span>
                </label>

                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3">
                  <input
                    type="checkbox"
                    checked={holiday}
                    onChange={(e) => setHoliday(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />

                  <CalendarDays className="h-4 w-4 text-muted-foreground" />

                  <span className="text-sm">Public holiday</span>
                </label>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="font-semibold">Prediction summary</h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Your selected prediction parameters.
              </p>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Location</span>

                  <span className="font-medium">
                    {parkingId || "Not selected"}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Facility</span>
                  <span className="font-medium text-right">
                    {selectedParking?.name || "Not selected"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Vehicle</span>
                  <span className="font-medium">{vehicleType}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Capacity</span>

                  <span className="font-medium">{totalSpaces || "0"}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Traffic</span>

                  <span className="font-medium">{traffic}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Season</span>

                  <span className="font-medium">{season}</span>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="font-semibold">How it works</h3>

              <div className="mt-4 space-y-4">
                {[
                  "Select your parking facility.",
                  "Enter vehicle and environmental conditions.",
                  "Submit the information to the ML service.",
                  "View estimated parking occupancy.",
                ].map((item, index) => (
                  <div key={item} className="flex gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {index + 1}
                    </div>

                    <p className="pt-1 text-sm text-muted-foreground">{item}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !selectedParking || isLoadingLocations}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating prediction...
            </>
          ) : (
            <>
              <TrendingUp className="h-4 w-4" />
              Predict Parking Availability
            </>
          )}
        </button>
      </form>

      {/* Results */}
      {result && (
        <section className="space-y-5" aria-live="polite">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />

                <h2 className="text-xl font-bold">Prediction Results</h2>
              </div>

              <p className="mt-1 text-sm text-muted-foreground">
                Estimated occupancy for {parkingId}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setResult(null)}
              className="flex items-center gap-2 self-start text-sm text-primary hover:underline"
            >
              <RefreshCw className="h-4 w-4" />
              Clear results
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <ResultCard
              title="Estimated Occupancy"
              value={`${result.occupancy}%`}
              description="Predicted parking occupancy"
              icon={Gauge}
              color="bg-primary/10 text-primary"
            />

            <ResultCard
              title="Occupied Spaces"
              value={String(result.occupied)}
              description="Estimated occupied spaces"
              icon={Car}
              color="bg-amber-500/10 text-amber-600"
            />

            <ResultCard
              title="Available Spaces"
              value={String(result.available)}
              description="Estimated available spaces"
              icon={ParkingSquare}
              color="bg-emerald-500/10 text-emerald-600"
            />

            <ResultCard
              title="Total Capacity"
              value={String(result.total)}
              description="Total parking spaces"
              icon={Activity}
              color="bg-blue-500/10 text-blue-600"
            />
          </div>

          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">Parking occupancy level</h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  Estimated percentage of occupied spaces
                </p>
              </div>

              <span className={`text-2xl font-bold ${occupancyColor}`}>
                {result.occupancy}%
              </span>
            </div>

            <div
              className="mt-5 h-3 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={result.occupancy}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Estimated parking occupancy"
            >
              <div
                className="h-full rounded-full bg-primary transition-all duration-700"
                style={{ width: `${result.occupancy}%` }}
              />
            </div>

            <div className="mt-3 flex justify-between text-xs text-muted-foreground">
              <span>0% Occupied</span>
              <span>100% Occupied</span>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

            <p className="text-sm text-muted-foreground">
              These are machine-learning estimates, not live sensor readings.
              Actual parking availability may change before you arrive.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
