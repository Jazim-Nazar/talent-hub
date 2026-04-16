import { useState } from "react";
import { useListStudents } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { PageHeader, LoadingState, EmptyState } from "@/components/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, UserPlus, Mail, GraduationCap, MapPin } from "lucide-react";
import { Link } from "wouter";

export default function AdminStudents() {
  const [skillFilter, setSkillFilter] = useState("");
  const { data: students, isLoading } = useListStudents({ skill: skillFilter || undefined });

  return (
    <AdminLayout>
      <PageHeader title="Students" description="Manage registered students and their skills.">
        <Link href="/admin/students/register">
          <Button className="gap-2">
            <UserPlus className="h-4 w-4" />
            Register Student
          </Button>
        </Link>
      </PageHeader>

      <Card className="mb-6">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Filter by skill (e.g. React, Python)"
              className="pl-9"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
            />
          </div>
          {skillFilter && (
            <Button variant="ghost" onClick={() => setSkillFilter("")}>
              Clear Filter
            </Button>
          )}
        </CardContent>
      </Card>

      {isLoading ? (
        <LoadingState message="Loading students..." />
      ) : !students || students.length === 0 ? (
        <EmptyState 
          title="No students found" 
          description={skillFilter ? `No students found with skill "${skillFilter}".` : "There are no students registered yet."} 
          action={
            <Link href="/admin/students/register">
              <Button variant="outline">Register the first student</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((student) => (
            <Card key={student.id}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{student.name}</CardTitle>
                  <Badge variant={student.available ? "default" : "secondary"}>
                    {student.available ? "Available" : "Unavailable"}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                  <GraduationCap className="h-3.5 w-3.5" />
                  {student.university}, Year {student.year}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" />
                    {student.email}
                  </div>
                </div>
                
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase mb-2">Skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {student.skills.slice(0, 5).map(skill => (
                      <Badge key={skill} variant="secondary" className="font-normal text-xs">{skill}</Badge>
                    ))}
                    {student.skills.length > 5 && (
                      <Badge variant="outline" className="font-normal text-xs">+{student.skills.length - 5} more</Badge>
                    )}
                    {student.skills.length === 0 && <span className="text-xs text-muted-foreground">No skills listed</span>}
                  </div>
                </div>

                <Link href={`/student/${student.id}`}>
                  <Button variant="outline" className="w-full" size="sm">View Portal as Student</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
