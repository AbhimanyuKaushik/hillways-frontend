
"use client";

import { useQuery } from "@tanstack/react-query";
import { useUrlState } from "@/hooks/useUrlState";
import { DataTable } from "@/components/shared/DataTable";
import { Pagination } from "@/components/shared/Pagination";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { getHillPointsHistory } from "@/lib/api/rewards";

interface HillPointsTransaction {
  id: string;
  points: number;
  purpose: string;
  description?: string;
  complaintId?: string;
  status: "PENDING" | "CREDITED" | "REJECTED";
  createdAt: string;
}

export default function HillPointsPage() {
  const { searchParams, updateUrl } = useUrlState();

  const { data, isLoading } = useQuery({
    queryKey: ["hillpoints", searchParams.toString()],
    queryFn: () =>
      getHillPointsHistory(
        Object.fromEntries(searchParams.entries())
      ),
  });

  const columns = [
    {
      header: "Activity",
      cell: (p: HillPointsTransaction) =>
        p.purpose.replace(/_/g, " "),
    },
    {
      header: "Description",
      cell: (p: HillPointsTransaction) =>
        p.description || "HillPoints activity",
    },
    {
      header: "Complaint ID",
      cell: (p: HillPointsTransaction) =>
        p.complaintId || "—",
    },
    {
      header: "HillPoints",
      cell: (p: HillPointsTransaction) => (
        <span
          className={
            p.points >= 0
              ? "font-semibold text-green-600"
              : "font-semibold text-red-600"
          }
        >
          {p.points > 0 ? "+" : ""}
          {p.points} HP
        </span>
      ),
    },
    {
      header: "Status",
      cell: (p: HillPointsTransaction) => (
        <Badge
          variant={
            p.status === "CREDITED"
              ? "default"
              : p.status === "REJECTED"
                ? "destructive"
                : "secondary"
          }
        >
          {p.status}
        </Badge>
      ),
    },
    {
      header: "Date",
      cell: (p: HillPointsTransaction) =>
        format(new Date(p.createdAt), "MMM d, yyyy"),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My HillPoints"
        description="Earn rewards by reporting complaints and helping make our hills safer."
      />

      {/* HillPoints Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">
            Available HillPoints
          </p>
          <h2 className="mt-2 text-3xl font-bold text-primary">
            {data?.summary?.balance ?? 0} HP
          </h2>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">
            Total Points Earned
          </p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {data?.summary?.totalEarned ?? 0} HP
          </h2>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">
            Verified Reports
          </p>
          <h2 className="mt-2 text-3xl font-bold">
            {data?.summary?.verifiedReports ?? 0}
          </h2>
        </div>
      </div>

      {/* Transaction History */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">
          HillPoints History
        </h2>

        <DataTable
          columns={columns}
          data={data?.items || []}
          isLoading={isLoading}
          emptyMessage="No HillPoints activity yet. Report your first complaint to start earning rewards!"
        />

        {data?.meta && data.meta.totalPages > 1 && (
          <Pagination
            currentPage={data.meta.page}
            totalPages={data.meta.totalPages}
            onPageChange={(p) =>
              updateUrl({ page: p.toString() })
            }
          />
        )}
      </div>
    </div>
  );
}
