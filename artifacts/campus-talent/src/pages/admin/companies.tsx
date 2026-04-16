import { useListCompanies } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { PageHeader, LoadingState, EmptyState } from "@/components/shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Plus, Mail, Globe, MapPin } from "lucide-react";
import { Link } from "wouter";

export default function AdminCompanies() {
  const { data: companies, isLoading } = useListCompanies();

  return (
    <AdminLayout>
      <PageHeader title="Companies" description="Manage industry partners.">
        <Link href="/admin/companies/register">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Register Company
          </Button>
        </Link>
      </PageHeader>

      {isLoading ? (
        <LoadingState message="Loading companies..." />
      ) : !companies || companies.length === 0 ? (
        <EmptyState 
          title="No companies found" 
          description="There are no companies registered yet." 
          action={
            <Link href="/admin/companies/register">
              <Button variant="outline">Register the first company</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((company) => (
            <Card key={company.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-md bg-blue-500/10 flex items-center justify-center shrink-0">
                    <Building2 className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{company.name}</CardTitle>
                    <CardDescription>{company.industry}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {company.description}
                </p>
                
                <div className="space-y-2 text-sm pt-2 border-t">
                  <div className="flex items-center gap-2 text-foreground">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    {company.email}
                  </div>
                  {company.website && (
                    <div className="flex items-center gap-2 text-foreground">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <a href={company.website} target="_blank" rel="noreferrer" className="hover:underline text-primary">
                        {new URL(company.website).hostname}
                      </a>
                    </div>
                  )}
                </div>

                <Link href={`/company/${company.id}`} className="mt-4 block">
                  <Button variant="outline" className="w-full">View Portal as Company</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
