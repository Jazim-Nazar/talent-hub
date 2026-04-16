import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PublicLayout } from "@/components/layout";
import { Building2, Shield, Users } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();
  const [studentId, setStudentId] = useState("");
  const [companyId, setCompanyId] = useState("");

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentId) setLocation(`/student/${studentId}`);
  };

  const handleCompanyLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (companyId) setLocation(`/company/${companyId}`);
  };

  return (
    <PublicLayout>
      <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden bg-muted/30">
        <div className="max-w-4xl w-full text-center space-y-4 mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
            Bridge the gap between <span className="text-primary">campus talent</span> and industry.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            A structured platform where students prove their skills on real work and companies find focused, motivated contributors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl z-10">
          <Card className="flex flex-col hover:shadow-md transition-shadow border-2 border-transparent hover:border-primary/10">
            <CardHeader>
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Student Access</CardTitle>
              <CardDescription>View your tasks, submit work, and sign agreements.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-end">
              <form onSubmit={handleStudentLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="studentId">Student ID</Label>
                  <Input 
                    id="studentId" 
                    placeholder="Enter numeric ID (e.g. 1)" 
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    type="number"
                    min="1"
                    required
                  />
                </div>
                <Button type="submit" className="w-full">Access Portal</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="flex flex-col hover:shadow-md transition-shadow border-2 border-transparent hover:border-primary/10">
            <CardHeader>
              <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-4">
                <Building2 className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle>Company Access</CardTitle>
              <CardDescription>Manage your projects and review student submissions.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-end">
              <form onSubmit={handleCompanyLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="companyId">Company ID</Label>
                  <Input 
                    id="companyId" 
                    placeholder="Enter numeric ID (e.g. 1)" 
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value)}
                    type="number"
                    min="1"
                    required
                  />
                </div>
                <Button type="submit" variant="secondary" className="w-full">Access Portal</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="flex flex-col hover:shadow-md transition-shadow border-2 border-transparent hover:border-primary/10">
            <CardHeader>
              <div className="h-12 w-12 rounded-lg bg-amber-500/10 flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-amber-600" />
              </div>
              <CardTitle>Admin Access</CardTitle>
              <CardDescription>Manage platform operations, users, and all projects.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-end">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="opacity-0">Hidden</Label>
                  <div className="h-10 border border-dashed rounded-md flex items-center justify-center text-sm text-muted-foreground bg-muted/50">
                    No ID required for demo
                  </div>
                </div>
                <Button onClick={() => setLocation('/admin')} variant="outline" className="w-full">Access Admin Portal</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
