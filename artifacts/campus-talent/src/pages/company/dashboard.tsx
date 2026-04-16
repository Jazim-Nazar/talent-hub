import { useParams } from "wouter";
import { useGetCompanyDashboard } from "@workspace/api-client-react";
import { CompanyLayout } from "@/components/layout";
import { PageHeader, StatusBadge, LoadingState, EmptyState } from "@/components/shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { format } from "date-fns";
import { Briefcase, Users, FileCheck, Plus, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function CompanyDashboard() {
  const { id } = useParams<{ id: string }>();
  const companyId = parseInt(id || "0", 10);
  
  const { data: dashboard, isLoading } = useGetCompanyDashboard(companyId, {
    query: { enabled: !!companyId }
  });

  if (isLoading) return <CompanyLayout companyId={id!}><LoadingState message="Loading dashboard..." /></CompanyLayout>;
  
  if (!dashboard) {
    return <CompanyLayout companyId={id!}><EmptyState title="Company not found" description="Unable to load dashboard data." /></CompanyLayout>;
  }

  const { company, projects, pendingSubmissions } = dashboard;

  return (
    <CompanyLayout companyId={id!}>
      <PageHeader 
        title={company.name} 
        description={`Industry: ${company.industry}`}
      >
        <Link href={`/company/${id}/projects/new`}>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Post New Project
          </Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{dashboard.totalProjects}</div>
            <div className="text-xs text-muted-foreground mt-1">{dashboard.completedProjects} completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{dashboard.activeStudents}</div>
            <div className="text-xs text-muted-foreground mt-1">Working on your projects</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600 dark:text-amber-500">{pendingSubmissions.length}</div>
            <div className="text-xs text-muted-foreground mt-1">Submissions awaiting your feedback</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
            <Briefcase className="h-5 w-5" /> Your Projects
          </h2>
          {projects.length === 0 ? (
            <EmptyState 
              title="No projects yet" 
              description="Create a project to start engaging with campus talent."
              action={
                <Link href={`/company/${id}/projects/new`}>
                  <Button variant="outline">Post Project</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {projects.map(project => (
                <Card key={project.id} className="hover:border-primary/30 transition-colors">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start gap-4">
                      <CardTitle className="text-lg leading-tight">{project.title}</CardTitle>
                      <StatusBadge status={project.status} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {project.description}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {project.requiredSkills.slice(0, 3).map(skill => (
                        <Badge key={skill} variant="secondary" className="font-normal">{skill}</Badge>
                      ))}
                      {project.requiredSkills.length > 3 && (
                        <span className="text-muted-foreground">+{project.requiredSkills.length - 3} more</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
            <FileCheck className="h-5 w-5" /> Pending Submissions
          </h2>
          {pendingSubmissions.length === 0 ? (
            <EmptyState 
              title="No pending reviews" 
              description="All caught up! Students haven't submitted any new work recently."
            />
          ) : (
            <div className="space-y-4">
              {pendingSubmissions.map(sub => (
                <Card key={sub.id} className="border-amber-200 dark:border-amber-900/50">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-semibold">{sub.title}</h4>
                        <div className="text-sm text-muted-foreground mt-0.5">{sub.projectTitle}</div>
                      </div>
                      <StatusBadge status={sub.status} />
                    </div>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{sub.description}</p>
                    
                    <div className="flex items-center justify-between border-t pt-3">
                      <div className="text-sm font-medium flex items-center gap-2">
                        <Users className="h-4 w-4" /> {sub.studentName}
                      </div>
                      {sub.fileUrl && (
                        <a href={sub.fileUrl} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1">
                          View Work <ExternalLink className="h-3 w-3" />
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
    </CompanyLayout>
  );
}
