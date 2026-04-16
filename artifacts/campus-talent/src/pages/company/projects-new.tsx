import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useParams, useLocation } from "wouter";
import { 
  useCreateProject, 
  getGetCompanyDashboardQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { CompanyLayout } from "@/components/layout";
import { PageHeader, TagInput } from "@/components/shared";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const projectSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  requiredSkills: z.array(z.string()).min(1, "At least one skill is required"),
  deadline: z.string().optional().or(z.literal("")),
  iprRequired: z.boolean().default(false),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

export default function CompanyCreateProject() {
  const { id } = useParams<{ id: string }>();
  const companyId = parseInt(id || "0", 10);
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createProject = useCreateProject();

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: "",
      description: "",
      requiredSkills: [],
      deadline: "",
      iprRequired: false,
    },
  });

  const onSubmit = (data: ProjectFormValues) => {
    const payload = {
      ...data,
      companyId,
      deadline: data.deadline || undefined,
    };

    createProject.mutate(
      { data: payload },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCompanyDashboardQueryKey(companyId) });
          toast({ title: "Success", description: "Project posted successfully." });
          setLocation(`/company/${id}`);
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to post project.", variant: "destructive" });
        },
      }
    );
  };

  return (
    <CompanyLayout companyId={id!}>
      <PageHeader title="Post a New Project" description="Define an opportunity for campus talent." />
      
      <div className="max-w-3xl">
        <Card>
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Market Research Analysis for Q3" {...field} />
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
                      <FormLabel>Project Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe the project scope, required deliverables, and context..." 
                          className="min-h-[150px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="requiredSkills"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Required Skills</FormLabel>
                        <FormControl>
                          <TagInput 
                            value={field.value} 
                            onChange={field.onChange} 
                            placeholder="e.g. Data Analysis, Python" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="deadline"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Deadline (Optional)</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="iprRequired"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm bg-muted/20">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">IPR Agreement Required</FormLabel>
                        <FormDescription>
                          Require assigned students to sign an Intellectual Property Rights agreement to ensure work belongs to your company.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-4 pt-4 border-t border-border">
                  <Button type="button" variant="outline" onClick={() => setLocation(`/company/${id}`)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createProject.isPending}>
                    {createProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Post Project
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </CompanyLayout>
  );
}
