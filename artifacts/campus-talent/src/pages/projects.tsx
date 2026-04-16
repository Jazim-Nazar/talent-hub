import { useListProjects } from "@workspace/api-client-react";
import { PublicLayout } from "@/components/layout";
import { LoadingState, EmptyState } from "@/components/shared";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Calendar, FileText } from "lucide-react";
import { format } from "date-fns";

export default function PublicProjects() {
  const { data: projects, isLoading } = useListProjects({ status: "open" });

  return (
    <PublicLayout>
      <div className="bg-primary/5 py-12 md:py-16 px-4 md:px-8 border-b border-border">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">Open Project Board</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Browse current opportunities posted by our industry partners. These projects are open for student assignment.
          </p>
        </div>
      </div>

      <div className="p-4 md:p-8 max-w-5xl mx-auto w-full flex-1">
        {isLoading ? (
          <LoadingState message="Loading available projects..." />
        ) : !projects || projects.length === 0 ? (
          <EmptyState 
            title="No open projects" 
            description="There are currently no projects open for assignment. Check back soon!" 
          />
        ) : (
          <div className="grid gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <CardHeader className="bg-muted/30 pb-4">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <CardTitle className="text-xl mb-2">{project.title}</CardTitle>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-medium">
                        <div className="flex items-center gap-1.5 text-primary">
                          <Building2 className="h-4 w-4" />
                          {project.companyName}
                        </div>
                        {project.deadline && (
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-4 w-4" />
                            {format(new Date(project.deadline), "MMM d, yyyy")}
                          </div>
                        )}
                        {project.iprRequired && (
                          <div className="flex items-center gap-1.5 text-amber-600">
                            <FileText className="h-4 w-4" />
                            IPR Required
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="py-6">
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Project Description</h4>
                  <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed">
                    {project.description}
                  </p>
                </CardContent>
                <CardFooter className="border-t bg-muted/10 py-4 flex flex-wrap gap-2">
                  <div className="w-full text-sm font-semibold text-muted-foreground mb-1">Looking for skills in:</div>
                  {project.requiredSkills.map(skill => (
                    <Badge key={skill} variant="secondary" className="px-3 py-1 font-medium">{skill}</Badge>
                  ))}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
