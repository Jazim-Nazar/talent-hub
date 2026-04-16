import { useParams, useLocation } from "wouter";
import { 
  useGetIprAgreement,
  useSignIprAgreement,
  getGetIprAgreementQueryKey,
  getGetStudentDashboardQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { StudentLayout } from "@/components/layout";
import { PageHeader, LoadingState, EmptyState } from "@/components/shared";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { PenTool, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function StudentIpr() {
  const { id, agreementId } = useParams<{ id: string, agreementId: string }>();
  const studentIdNum = parseInt(id || "0", 10);
  const agreementIdNum = parseInt(agreementId || "0", 10);
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: agreement, isLoading } = useGetIprAgreement(agreementIdNum, {
    query: { enabled: !!agreementIdNum }
  });

  const signIpr = useSignIprAgreement();

  const handleSign = () => {
    signIpr.mutate(
      { 
        id: agreementIdNum,
        data: { signedByStudent: true }
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetIprAgreementQueryKey(agreementIdNum) });
          queryClient.invalidateQueries({ queryKey: getGetStudentDashboardQueryKey(studentIdNum) });
          toast({ title: "Agreement Signed", description: "You have successfully signed the IPR agreement." });
          setLocation(`/student/${id}`);
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to sign agreement.", variant: "destructive" });
        }
      }
    );
  };

  if (isLoading) return <StudentLayout studentId={id!}><LoadingState message="Loading agreement..." /></StudentLayout>;
  
  if (!agreement) {
    return <StudentLayout studentId={id!}><EmptyState title="Not found" description="Agreement not found." /></StudentLayout>;
  }

  return (
    <StudentLayout studentId={id!}>
      <PageHeader title="Intellectual Property Rights Agreement" description={`For project: ${agreement.projectTitle}`} />
      
      <div className="max-w-3xl">
        <Card className="mb-6 border-primary/20 shadow-sm">
          <CardContent className="p-6 md:p-8">
            <div className="prose dark:prose-invert max-w-none mb-8">
              <h3 className="text-center text-xl font-bold uppercase tracking-widest mb-8">IPR Agreement</h3>
              <p className="whitespace-pre-wrap leading-relaxed font-serif text-lg text-foreground/90">
                {agreement.agreementText}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t pt-8 mt-8">
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Company Signature</div>
                {agreement.signedByCompany ? (
                  <div className="p-4 bg-muted/50 rounded-md border font-mono text-primary flex items-center justify-center h-16">
                    SIGNED {agreement.companySignedAt ? format(new Date(agreement.companySignedAt), "MM/dd/yyyy") : ""}
                  </div>
                ) : (
                  <div className="p-4 bg-muted/30 rounded-md border border-dashed flex items-center justify-center h-16 text-muted-foreground">
                    Pending
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Student Signature</div>
                {agreement.signedByStudent ? (
                  <div className="p-4 bg-muted/50 rounded-md border font-mono text-primary flex items-center justify-center h-16">
                    SIGNED {agreement.studentSignedAt ? format(new Date(agreement.studentSignedAt), "MM/dd/yyyy") : ""}
                  </div>
                ) : (
                  <div className="h-16 flex items-end border-b border-foreground/30">
                    <span className="text-muted-foreground text-sm mb-1 px-2 italic">Sign here...</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {!agreement.signedByStudent && (
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={() => setLocation(`/student/${id}`)}>
              Back to Dashboard
            </Button>
            <Button onClick={handleSign} disabled={signIpr.isPending} className="gap-2 min-w-[150px]">
              {signIpr.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenTool className="h-4 w-4" />}
              I Agree & Sign
            </Button>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
