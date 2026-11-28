"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchComplaintById,
  updateComplaintStatus,
} from "@/lib/api/complaints";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { SkeletonDetail } from "@/components/shared/Skeletons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2, ImageIcon, ExternalLink } from "lucide-react";
import Image from "next/image";

interface ComplaintAttachment {
  id: string;
  url: string;
  fileType: string;
  stage: string;
}

export default function StaffComplaintDetail() {
  const { id } = useParams() as { id: string };
  const queryClient = useQueryClient();
  const [resolutionNote, setResolutionNote] = useState("");

  const {
    data: complaint,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["complaint", id],
    queryFn: () => fetchComplaintById(id),
  });

  const updateMutation = useMutation({
    mutationFn: ({ status, note }: { status: string; note?: string }) =>
      updateComplaintStatus(id, status, note),

    onMutate: async ({ status, note }) => {
      await queryClient.cancelQueries({
        queryKey: ["complaint", id],
      });

      const previousComplaint = queryClient.getQueryData(["complaint", id]);

      queryClient.setQueryData(["complaint", id], (old: any) => {
        if (!old) return old;

        return {
          ...old,
          status,
          resolutionNote: note || old.resolutionNote,
        };
      });

      return { previousComplaint };
    },

    onError: (err: any, newStatus, context) => {
      queryClient.setQueryData(["complaint", id], context?.previousComplaint);

      toast.error(err.message || "Failed to update status");
    },

    onSuccess: (data) => {
      toast.success(`Complaint marked as ${data.status}`);
      setResolutionNote("");
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["complaint", id],
      });
    },
  });

  if (isLoading) return <SkeletonDetail />;

  if (error) {
    return <div className="text-destructive">Failed to load complaint.</div>;
  }

  if (!complaint) {
    return <div>Complaint not found.</div>;
  }

  const isAssigned = complaint.status === "ASSIGNED";
  const isInProgress = complaint.status === "IN_PROGRESS";

  // Citizen-uploaded images only
  const citizenImages: ComplaintAttachment[] = (
    complaint.attachments || []
  ).filter(
    (attachment: ComplaintAttachment) =>
      attachment.fileType === "IMAGE" &&
      ["BEFORE", "SUBMISSION"].includes(attachment.stage),
  );

  const handleStatusChange = (newStatus: string) => {
    if (newStatus === "RESOLVED" && !resolutionNote.trim()) {
      toast.error("Resolution note is required to resolve a complaint.");
      return;
    }

    updateMutation.mutate({
      status: newStatus,
      note: newStatus === "RESOLVED" ? resolutionNote : undefined,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={complaint.title}
        description={`Ref: ${complaint.referenceCode} - Reported on ${format(
          new Date(complaint.createdAt),
          "PP",
        )}`}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Complaint Details */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <p>{complaint.description}</p>

              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-2">Location</h4>

                <p className="text-muted-foreground">{complaint.address}</p>
              </div>
            </CardContent>
          </Card>

          {/* Citizen Uploaded Evidence */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Citizen Uploaded Evidence
                </CardTitle>

                <Badge variant="secondary">
                  {citizenImages.length}{" "}
                  {citizenImages.length === 1 ? "Image" : "Images"}
                </Badge>
              </div>
            </CardHeader>

            <CardContent>
              {citizenImages.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {citizenImages.map((image) => (
                    <a
                      key={image.id}
                      href={image.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative overflow-hidden rounded-lg border hover:shadow-md transition-all"
                    >
                      <Image
                      width={800}
                      height={400}
                        src={image.url}
                        alt="Citizen uploaded complaint evidence"
                        loading="lazy"
                        className="w-full h-56 object-cover transition-transform duration-300 group-hover:scale-105"
                        unoptimized
                      />

                      <div className="flex items-center justify-between p-3">
                        <span className="text-sm text-muted-foreground">
                          Complaint Evidence
                        </span>

                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <ImageIcon className="h-10 w-10 text-muted-foreground mb-3" />

                  <p className="font-medium">No images uploaded</p>

                  <p className="text-sm text-muted-foreground mt-1">
                    The citizen did not upload any images with this complaint.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Complaint Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Action</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {isAssigned && (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Mark this complaint as In Progress to begin work.
                  </p>

                  <Button
                    onClick={() => handleStatusChange("IN_PROGRESS")}
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending &&
                      updateMutation.variables?.status === "IN_PROGRESS" && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                    Start Work (In Progress)
                  </Button>
                </div>
              )}

              {isInProgress && (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Provide a resolution note to mark this complaint as
                    Resolved.
                  </p>

                  <Textarea
                    placeholder="Describe how the issue was resolved..."
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                    rows={4}
                  />

                  <Button
                    onClick={() => handleStatusChange("RESOLVED")}
                    disabled={
                      updateMutation.isPending || !resolutionNote.trim()
                    }
                  >
                    {updateMutation.isPending &&
                      updateMutation.variables?.status === "RESOLVED" && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                    Resolve Complaint
                  </Button>
                </div>
              )}

              {!isAssigned && !isInProgress && (
                <div className="text-muted-foreground text-sm">
                  This complaint is currently {complaint.status}. No actions
                  available.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resolution Note */}
          {complaint.resolutionNote && (
            <Card>
              <CardHeader>
                <CardTitle>Resolution Note</CardTitle>
              </CardHeader>

              <CardContent>
                <p>{complaint.resolutionNote}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Status and SLA */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status & SLA</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div>
                <span className="text-sm text-muted-foreground block mb-1">
                  Current Status
                </span>

                <Badge
                  variant={
                    complaint.status === "RESOLVED" ||
                    complaint.status === "CLOSED"
                      ? "default"
                      : "secondary"
                  }
                >
                  {complaint.status}
                </Badge>
              </div>

              <div>
                <span className="text-sm text-muted-foreground block mb-1">
                  SLA Deadline
                </span>

                <span
                  className={`font-medium ${
                    complaint.isSlaBreached ? "text-destructive" : ""
                  }`}
                >
                  {format(new Date(complaint.slaDeadline), "PPp")}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
