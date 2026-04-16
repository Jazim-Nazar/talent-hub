import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminStudents from "@/pages/admin/students";
import RegisterStudent from "@/pages/admin/students-register";
import AdminCompanies from "@/pages/admin/companies";
import RegisterCompany from "@/pages/admin/companies-register";
import AdminProjects from "@/pages/admin/projects";
import CreateProject from "@/pages/admin/projects-new";
import AdminProjectDetail from "@/pages/admin/projects-detail";
import AdminAssignments from "@/pages/admin/assignments";

import StudentDashboard from "@/pages/student/dashboard";
import StudentSubmit from "@/pages/student/submit";
import StudentIpr from "@/pages/student/ipr";

import CompanyDashboard from "@/pages/company/dashboard";
import CompanyCreateProject from "@/pages/company/projects-new";

import PublicProjects from "@/pages/projects";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      
      {/* Admin Routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/students" component={AdminStudents} />
      <Route path="/admin/students/register" component={RegisterStudent} />
      <Route path="/admin/companies" component={AdminCompanies} />
      <Route path="/admin/companies/register" component={RegisterCompany} />
      <Route path="/admin/projects" component={AdminProjects} />
      <Route path="/admin/projects/new" component={CreateProject} />
      <Route path="/admin/projects/:id" component={AdminProjectDetail} />
      <Route path="/admin/assignments" component={AdminAssignments} />

      {/* Student Routes */}
      <Route path="/student/:id" component={StudentDashboard} />
      <Route path="/student/:id/submit/:assignmentId" component={StudentSubmit} />
      <Route path="/student/:id/ipr/:agreementId" component={StudentIpr} />

      {/* Company Routes */}
      <Route path="/company/:id" component={CompanyDashboard} />
      <Route path="/company/:id/projects/new" component={CompanyCreateProject} />

      {/* Public Routes */}
      <Route path="/projects" component={PublicProjects} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
