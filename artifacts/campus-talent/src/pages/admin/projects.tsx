import { useState } from "react";
import { useListProjects, ListProjectsStatus } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { PageHeader, StatusBadge, LoadingState, EmptyState } from "@/components/shared";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Building2, Calendar, FileText } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function AdminProjects() {
  const [statusFilter, setStatusFilter] = useState<ListProjectsStatus | "all">("all");
  
  const { data: projects, isLoading } = useListProjects(
    statusFilter !== "all" ? { status: statusFilter } : {}
  );

  return (
    <AdminLayout>
      <PageHeader title="Projects" description="Manage all active and past projects.">
        <Link href="/admin/projects/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create Project
          </Button>
        </Link>
      </PageHeader>

      <div className="mb-6 w-full sm:w-[250px]">
        <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val as any)}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <LoadingState message="Loading projects..." />
      ) : !projects || projects.length === 0 ? (
        <EmptyState 
          title="No projects found" 
          description={statusFilter !== "all" ? `No projects with status "${statusFilter}".` : "There are no projects created yet."}
          action={
            <Link href="/admin/projects/new">
              <Button variant="outline">Create the first project</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {projects.map((project) => (
            <Card key={project.id} className="hover:border-primary/50 transition-colors">
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between">
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                      <Link href={`/admin/projects/${project.id}`}>
                        <h3 className="text-xl font-bold hover:text-primary transition-colors cursor-pointer">{project.title}</h3>
                      </Link>
                      <StatusBadge status={project.status} />
                      {project.iprRequired && (
                        <Badge variant="outline" className="gap-1 border-amber-200 text-amber-700 bg-amber-50">
                          <FileText className="h-3 w-3" /> IPR Required
                        </Badge>
                      )}
                    </div>
                    
                    <p className="text-muted-foreground line-clamp-2 max-w-3xl">
                      {project.description}
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="h-4 w-4" />
                        {project.companyName}
                      </div>
                      {project.deadline && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4" />
                          Due: {format(new Date(project.deadline), "MMM d, yyyy")}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-3 shrink-0 md:w-48">
                    <div className="flex flex-wrap gap-1">
                      {project.requiredSkills.slice(0, 3).map(skill => (
                        <Badge key={skill} variant="secondary" className="text-xs font-normal">{skill}</Badge>
                      ))}
                      {project.requiredSkills.length > 3 && (
                        <Badge variant="outline" className="text-xs font-normal">+{project.requiredSkills.length - 3}</Badge>
                      )}
                    </div>
                    
                    <Link href={`/admin/projects/${project.id}`} className="w-full">
                      <Button variant="secondary" className="w-full">Manage Project</Button>
                    </Link>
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
