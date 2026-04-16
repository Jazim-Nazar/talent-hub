import { useParams } from "wouter";
import { useGetStudentDashboard } from "@workspace/api-client-react";
import { StudentLayout } from "@/components/layout";
import { PageHeader, StatusBadge, LoadingState, EmptyState } from "@/components/shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Link } from "wouter";
import { ClipboardList, UploadCloud, ShieldAlert, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function StudentDashboard() {
  const { id } = useParams<{ id: string }>();
  const studentId = parseInt(id || "0", 10);
  
  const { data: dashboard, isLoading } = useGetStudentDashboard(studentId, {
    query: { enabled: !!studentId }
  });

  if (isLoading) return <StudentLayout studentId={id!}><LoadingState message="Loading dashboard..." /></StudentLayout>;
  
  if (!dashboard) {
    return <StudentLayout studentId={id!}><EmptyState title="Dashboard not found" description="Unable to load dashboard data." /></StudentLayout>;
  }

  const { student, activeAssignments, recentSubmissions, pendingIprAgreements } = dashboard;

  return (
    <StudentLayout studentId={id!}>
      <PageHeader 
        title={`Welcome back, ${student.name.split(" ")[0]}`} 
        description={`${student.university} • Year ${student.year}`}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Projects Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{dashboard.totalProjectsCompleted}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Submissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{dashboard.totalSubmissions}</div>
          </CardContent>
        </Card>
      </div>

      {pendingIprAgreements.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold tracking-tight mb-4 flex items-center gap-2 text-amber-700">
            <ShieldAlert className="h-5 w-5" />
            Action Required: IPR Agreements
          </h2>
          <div className="grid gap-4">
            {pendingIprAgreements.map(ipr => (
              <Card key={ipr.id} className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900">
                <CardContent className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h4 className="font-semibold text-amber-900 dark:text-amber-400">Signature Required for {ipr.projectTitle}</h4>
                    <p className="text-sm text-amber-700 dark:text-amber-500 mt-1">You must sign the Intellectual Property Rights agreement before beginning work.</p>
                  </div>
                  <Link href={`/student/${studentId}/ipr/${ipr.id}`} className="w-full sm:w-auto">
                    <Button variant="default" className="w-full bg-amber-600 hover:bg-amber-700 text-white">Review & Sign</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold tracking-tight mb-4 flex items-center gap-2">
            <ClipboardList className="h-5 w-5" /> Active Assignments
          </h2>
          {activeAssignments.length === 0 ? (
            <EmptyState 
              title="No active assignments" 
              description="You don't have any ongoing project assignments at the moment."
              action={
                <Link href="/projects">
                  <Button variant="outline">Browse Projects</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {activeAssignments.map(assignment => (
                <Card key={assignment.id}>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{assignment.projectTitle}</CardTitle>
                      <StatusBadge status={assignment.status} />
                    </div>
                    <CardDescription>Role: {assignment.role}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        Assigned {format(new Date(assignment.assignedAt), "MMM d")}
                      </span>
                      <Link href={`/student/${studentId}/submit/${assignment.id}`}>
                        <Button size="sm" className="gap-2">
                          <UploadCloud className="h-4 w-4" /> Submit Work
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-semibold tracking-tight mb-4 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" /> Recent Submissions
          </h2>
          {recentSubmissions.length === 0 ? (
            <EmptyState 
              title="No submissions" 
              description="You haven't submitted any work yet."
            />
          ) : (
            <div className="space-y-4">
              {recentSubmissions.map(sub => (
                <Card key={sub.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="font-medium">{sub.title}</div>
                        <div className="text-xs text-muted-foreground mt-1">{sub.projectTitle}</div>
                      </div>
                      <StatusBadge status={sub.status} />
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center justify-between mt-3 pt-3 border-t">
                      <span>{format(new Date(sub.submittedAt), "MMM d, yyyy")}</span>
                      {sub.fileUrl && (
                        <a href={sub.fileUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline font-medium">
                          View File
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}
