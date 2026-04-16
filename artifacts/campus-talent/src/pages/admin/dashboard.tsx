import { useGetAdminDashboard } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { PageHeader, StatusBadge, LoadingState, EmptyState } from "@/components/shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Building2, Briefcase, FileCheck, ClipboardList, PenTool } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

export default function AdminDashboard() {
  const { data: dashboard, isLoading, error } = useGetAdminDashboard();

  if (isLoading) {
    return (
      <AdminLayout>
        <LoadingState message="Loading dashboard data..." />
      </AdminLayout>
    );
  }

  if (error || !dashboard) {
    return (
      <AdminLayout>
        <PageHeader title="Admin Dashboard" />
        <div className="p-4 text-destructive bg-destructive/10 rounded-md">
          Failed to load dashboard data. Please try again.
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <PageHeader title="Platform Overview" description="At-a-glance metrics for the Campus Talent platform." />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{dashboard.totalStudents}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Companies</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{dashboard.totalCompanies}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{dashboard.activeProjects}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Out of {dashboard.totalProjects} total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Action Required</CardTitle>
            <FileCheck className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{dashboard.pendingSubmissions + dashboard.pendingIprAgreements}</div>
            <div className="flex gap-2 mt-1 text-xs text-muted-foreground">
              <span>{dashboard.pendingSubmissions} submissions</span>
              <span>•</span>
              <span>{dashboard.pendingIprAgreements} IPRs</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight">Recent Projects</h2>
            <Link href="/admin/projects" className="text-sm font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
          
          <div className="space-y-4">
            {dashboard.recentProjects.length === 0 ? (
              <EmptyState title="No projects yet" description="There are no projects on the platform." />
            ) : (
              dashboard.recentProjects.map((project) => (
                <Link key={project.id} href={`/admin/projects/${project.id}`}>
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer cursor-pointer">
                    <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{project.title}</h3>
                          <StatusBadge status={project.status} />
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          <Building2 className="h-3.5 w-3.5" />
                          {project.companyName}
                        </p>
                      </div>
                      <div className="text-sm text-muted-foreground shrink-0 text-left sm:text-right">
                        Created {format(new Date(project.createdAt), "MMM d, yyyy")}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-semibold tracking-tight">Quick Actions</h2>
          <Card>
            <CardContent className="p-4 space-y-2">
              <Link href="/admin/students/register" className="flex items-center gap-3 p-3 rounded-md hover:bg-muted transition-colors cursor-pointer">
                <div className="bg-primary/10 p-2 rounded-md text-primary">
                  <Users className="h-4 w-4" />
                </div>
                <div className="font-medium text-sm">Register Student</div>
              </Link>
              <Link href="/admin/companies/register" className="flex items-center gap-3 p-3 rounded-md hover:bg-muted transition-colors cursor-pointer">
                <div className="bg-blue-500/10 p-2 rounded-md text-blue-600">
                  <Building2 className="h-4 w-4" />
                </div>
                <div className="font-medium text-sm">Register Company</div>
              </Link>
              <Link href="/admin/projects/new" className="flex items-center gap-3 p-3 rounded-md hover:bg-muted transition-colors cursor-pointer">
                <div className="bg-emerald-500/10 p-2 rounded-md text-emerald-600">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div className="font-medium text-sm">Create Project</div>
              </Link>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Project Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dashboard.projectsByStatus.map((stat) => (
                  <div key={stat.status} className="flex items-center justify-between">
                    <StatusBadge status={stat.status} className="text-xs" />
                    <span className="font-medium">{stat.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
