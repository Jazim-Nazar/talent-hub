import { useState } from "react";
import { useParams } from "wouter";
import { 
  useGetProject,
  useUpdateProject,
  useListStudents,
  useCreateAssignment,
  useUpdateAssignment,
  useCreateIprAgreement,
  getGetProjectQueryKey,
  UpdateProjectBodyStatus,
  UpdateAssignmentBodyStatus
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { PageHeader, StatusBadge, LoadingState, EmptyState } from "@/components/shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Calendar, Building2, UserPlus, CheckCircle2, ShieldAlert } from "lucide-react";

export default function AdminProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const projectId = parseInt(id || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: project, isLoading } = useGetProject(projectId, {
    query: { enabled: !!projectId }
  });

  const { data: students } = useListStudents({ available: true });

  const updateProject = useUpdateProject();
  const createAssignment = useCreateAssignment();
  const updateAssignment = useUpdateAssignment();
  const createIpr = useCreateIprAgreement();

  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [role, setRole] = useState("");

  if (isLoading) {
    return <AdminLayout><LoadingState message="Loading project details..." /></AdminLayout>;
  }

  if (!project) {
    return <AdminLayout><EmptyState title="Project not found" description="This project may have been removed." /></AdminLayout>;
  }

  const handleStatusChange = (newStatus: UpdateProjectBodyStatus) => {
    updateProject.mutate(
      { id: projectId, data: { status: newStatus } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(projectId) });
          toast({ title: "Status Updated", description: `Project is now ${newStatus.replace('_', ' ')}.` });
        }
      }
    );
  };

  const handleAssignStudent = () => {
    if (!studentId || !role) return;

    createAssignment.mutate(
      { data: { projectId, studentId: parseInt(studentId), role } },
      {
        onSuccess: (assignment) => {
          // If project requires IPR, generate the agreement automatically
          if (project.iprRequired) {
            createIpr.mutate({
              data: {
                projectId,
                studentId: parseInt(studentId),
                agreementText: `STANDARD INTELLECTUAL PROPERTY RIGHTS AGREEMENT\n\nProject: ${project.title}\nCompany: ${project.companyName}\n\nBy signing below, the student agrees to assign all intellectual property rights for work created under this project to the company.`
              }
            });
          }
          
          queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(projectId) });
          toast({ title: "Student Assigned", description: "The student has been added to the project." });
          setAssignmentOpen(false);
          setStudentId("");
          setRole("");
        }
      }
    );
  };

  const handleAssignmentStatusChange = (assignmentId: number, status: UpdateAssignmentBodyStatus) => {
    updateAssignment.mutate(
      { id: assignmentId, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(projectId) });
          toast({ title: "Updated", description: "Assignment status updated." });
        }
      }
    );
  };

  return (
    <AdminLayout>
      <div className="mb-4">
        <PageHeader title={project.title}>
          <div className="flex items-center gap-3">
            <Select 
              value={project.status} 
              onValueChange={(val) => handleStatusChange(val as UpdateProjectBodyStatus)}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </PageHeader>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <StatusBadge status={project.status} />
              {project.iprRequired && (
                <Badge variant="outline" className="gap-1 bg-amber-50 text-amber-700 border-amber-200">
                  <ShieldAlert className="h-3 w-3" /> IPR Required
                </Badge>
              )}
            </div>
            
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground whitespace-pre-wrap mb-6">{project.description}</p>
            
            <div className="flex flex-wrap gap-2 mb-6">
              {project.requiredSkills.map(skill => (
                <Badge key={skill} variant="secondary">{skill}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Project Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-1">Company</div>
              <div className="flex items-center gap-2 font-medium">
                <Building2 className="h-4 w-4 text-primary" />
                {project.companyName}
              </div>
            </div>
            <Separator />
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-1">Deadline</div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                {project.deadline ? format(new Date(project.deadline), "MMMM d, yyyy") : "No deadline"}
              </div>
            </div>
            <Separator />
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-1">Created</div>
              <div>{format(new Date(project.createdAt), "MMMM d, yyyy")}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="assignments" className="w-full">
        <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent mb-6">
          <TabsTrigger value="assignments" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">
            Assigned Students ({project.assignments.length})
          </TabsTrigger>
          <TabsTrigger value="submissions" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">
            Submissions ({project.submissions.length})
          </TabsTrigger>
          {project.iprRequired && (
            <TabsTrigger value="ipr" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">
              IPR Agreements ({project.iprAgreements.length})
            </TabsTrigger>
          )}
        </TabsList>
        
        <TabsContent value="assignments" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Team Roster</h3>
            <Dialog open={assignmentOpen} onOpenChange={setAssignmentOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                  <UserPlus className="h-4 w-4" /> Add Student
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Assign Student to Project</DialogTitle>
                  <DialogDescription>
                    Select an available student and assign them a specific role.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Student</Label>
                    <Select value={studentId} onValueChange={setStudentId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a student" />
                      </SelectTrigger>
                      <SelectContent>
                        {students?.map(s => (
                          <SelectItem key={s.id} value={s.id.toString()}>
                            {s.name} - {s.skills.slice(0, 2).join(", ")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Project Role</Label>
                    <Input 
                      placeholder="e.g. Frontend Developer, Researcher" 
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setAssignmentOpen(false)}>Cancel</Button>
                  <Button onClick={handleAssignStudent} disabled={!studentId || !role || createAssignment.isPending}>
                    {createAssignment.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Assign to Project
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {project.assignments.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
                <UserPlus className="h-8 w-8 mb-4 text-muted" />
                <p>No students assigned yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {project.assignments.map(assignment => (
                <Card key={assignment.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-lg">{assignment.studentName}</div>
                      <div className="text-sm text-muted-foreground">{assignment.role}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      <StatusBadge status={assignment.status} />
                      <Select 
                        value={assignment.status} 
                        onValueChange={(val) => handleAssignmentStatusChange(assignment.id, val as UpdateAssignmentBodyStatus)}
                      >
                        <SelectTrigger className="w-[130px] h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="removed">Removed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="submissions">
          {project.submissions.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
                <CheckCircle2 className="h-8 w-8 mb-4 text-muted" />
                <p>No work submitted yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {project.submissions.map(sub => (
                <Card key={sub.id}>
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold text-lg">{sub.title}</h4>
                        <div className="text-sm text-muted-foreground">By {sub.studentName}</div>
                      </div>
                      <StatusBadge status={sub.status} />
                    </div>
                    <p className="text-sm my-4">{sub.description}</p>
                    {sub.fileUrl && (
                      <a href={sub.fileUrl} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline font-medium">
                        View Attached File
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {project.iprRequired && (
          <TabsContent value="ipr">
            {project.iprAgreements.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
                  <ShieldAlert className="h-8 w-8 mb-4 text-muted" />
                  <p>No IPR agreements generated yet.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {project.iprAgreements.map(ipr => (
                  <Card key={ipr.id}>
                    <CardContent className="p-5 flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Agreement with {ipr.studentName}</h4>
                        <div className="text-sm text-muted-foreground mt-1">
                          Generated {format(new Date(ipr.createdAt), "MMM d, yyyy")}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant={ipr.signedByStudent ? "default" : "outline"} className={ipr.signedByStudent ? "bg-green-100 text-green-800 hover:bg-green-100" : ""}>
                          Student: {ipr.signedByStudent ? "Signed" : "Pending"}
                        </Badge>
                        <Badge variant={ipr.signedByCompany ? "default" : "outline"} className={ipr.signedByCompany ? "bg-green-100 text-green-800 hover:bg-green-100" : ""}>
                          Company: {ipr.signedByCompany ? "Signed" : "Pending"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        )}
      </Tabs>
    </AdminLayout>
  );
}
