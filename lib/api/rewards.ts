
export interface HillPointsTransaction {
  id: string;
  points: number;
  purpose: string;
  description?: string;
  complaintId?: string;
  status: "PENDING" | "CREDITED" | "REJECTED";
  createdAt: string;
}

export interface HillPointsResponse {
  summary: {
    balance: number;
    totalEarned: number;
    verifiedReports: number;
  };
  items: HillPointsTransaction[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export async function getHillPointsHistory(
  params: Record<string, string> = {}
): Promise<HillPointsResponse> {
  const searchParams = new URLSearchParams(params);

  const res = await fetch(
    `/api/proxy/rewards/history?${searchParams.toString()}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));

    throw new Error(
      error.message || "Failed to fetch HillPoints history"
    );
  }

  const result = await res.json();

  return result.data;
}
