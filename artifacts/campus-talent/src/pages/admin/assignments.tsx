import { useListAssignments } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { PageHeader, StatusBadge, LoadingState, EmptyState } from "@/components/shared";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { Link } from "wouter";
import { User, Briefcase } from "lucide-react";

export default function AdminAssignments() {
  const { data: assignments, isLoading } = useListAssignments();

  return (
    <AdminLayout>
      <PageHeader title="All Assignments" description="View and monitor all student placements across projects." />

      {isLoading ? (
        <LoadingState message="Loading assignments..." />
      ) : !assignments || assignments.length === 0 ? (
        <EmptyState title="No assignments found" description="No students have been assigned to projects yet." />
      ) : (
        <div className="grid gap-4">
          {assignments.map((assignment) => (
            <Card key={assignment.id} className="hover:border-primary/20 transition-colors">
              <CardContent className="p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                  <div>
                    <div className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1.5">
                      <Briefcase className="h-4 w-4" /> Project
                    </div>
                    <Link href={`/admin/projects/${assignment.projectId}`}>
                      <div className="font-semibold text-primary hover:underline cursor-pointer">
                        {assignment.projectTitle}
                      </div>
                    </Link>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1.5">
                      <User className="h-4 w-4" /> Student
                    </div>
                    <Link href={`/student/${assignment.studentId}`}>
                      <div className="font-semibold hover:underline cursor-pointer">
                        {assignment.studentName}
                      </div>
                    </Link>
                    <div className="text-sm text-muted-foreground">
                      Role: {assignment.role}
                    </div>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 shrink-0 md:w-40 border-t md:border-t-0 pt-4 md:pt-0">
                  <StatusBadge status={assignment.status} />
                  <div className="text-xs text-muted-foreground">
                    Assigned {format(new Date(assignment.assignedAt), "MMM d, yyyy")}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
