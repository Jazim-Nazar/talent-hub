import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useParams, useLocation } from "wouter";
import { 
  useCreateSubmission,
  getGetStudentDashboardQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { StudentLayout } from "@/components/layout";
import { PageHeader } from "@/components/shared";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const submissionSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  fileUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type SubmissionFormValues = z.infer<typeof submissionSchema>;

export default function StudentSubmit() {
  const { id, assignmentId } = useParams<{ id: string, assignmentId: string }>();
  const studentIdNum = parseInt(id || "0", 10);
  const assignmentIdNum = parseInt(assignmentId || "0", 10);
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createSubmission = useCreateSubmission();

  const form = useForm<SubmissionFormValues>({
    resolver: zodResolver(submissionSchema),
    defaultValues: {
      title: "",
      description: "",
      fileUrl: "",
    },
  });

  const onSubmit = (data: SubmissionFormValues) => {
    createSubmission.mutate(
      { 
        data: {
          assignmentId: assignmentIdNum,
          title: data.title,
          description: data.description,
          fileUrl: data.fileUrl || undefined
        }
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetStudentDashboardQueryKey(studentIdNum) });
          toast({ title: "Success", description: "Work submitted successfully." });
          setLocation(`/student/${id}`);
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to submit work.", variant: "destructive" });
        },
      }
    );
  };

  return (
    <StudentLayout studentId={id!}>
      <PageHeader title="Submit Work" description="Upload your project deliverables for review." />
      
      <div className="max-w-2xl">
        <Card>
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Submission Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Final Design Files v2" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Work Description & Notes</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe what you completed, any challenges, and notes for the reviewer..." 
                          className="min-h-[150px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="fileUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Deliverable Link (Figma, GitHub, Drive, etc.)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-4 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setLocation(`/student/${id}`)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createSubmission.isPending}>
                    {createSubmission.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Submit Work
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
