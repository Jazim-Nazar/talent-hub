import { Router, type IRouter } from "express";
import { eq, count, and } from "drizzle-orm";
import { db, studentsTable, companiesTable, projectsTable, assignmentsTable, submissionsTable, iprAgreementsTable } from "@workspace/db";
import {
  GetAdminDashboardResponse,
  GetStudentDashboardParams,
  GetStudentDashboardResponse,
  GetCompanyDashboardParams,
  GetCompanyDashboardResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/admin", async (_req, res): Promise<void> => {
  const [studentCount] = await db.select({ count: count() }).from(studentsTable);
  const [companyCount] = await db.select({ count: count() }).from(companiesTable);
  const [projectCount] = await db.select({ count: count() }).from(projectsTable);

  const allProjects = await db
    .select({
      id: projectsTable.id,
      companyId: projectsTable.companyId,
      companyName: companiesTable.name,
      title: projectsTable.title,
      description: projectsTable.description,
      requiredSkills: projectsTable.requiredSkills,
      deadline: projectsTable.deadline,
      status: projectsTable.status,
      iprRequired: projectsTable.iprRequired,
      createdAt: projectsTable.createdAt,
    })
    .from(projectsTable)
    .innerJoin(companiesTable, eq(projectsTable.companyId, companiesTable.id))
    .orderBy(projectsTable.createdAt);

  const activeProjects = allProjects.filter((p) => p.status === "in_progress").length;
  const openProjects = allProjects.filter((p) => p.status === "open").length;
  const completedProjects = allProjects.filter((p) => p.status === "completed").length;

  const [assignmentCount] = await db.select({ count: count() }).from(assignmentsTable);

  const pendingSubmissions = await db
    .select({ count: count() })
    .from(submissionsTable)
    .where(eq(submissionsTable.status, "submitted"));

  const pendingIpr = await db
    .select({ count: count() })
    .from(iprAgreementsTable)
    .where(eq(iprAgreementsTable.signedByStudent, false));

  const statusGroups = [
    { status: "open", count: openProjects },
    { status: "in_progress", count: activeProjects },
    { status: "completed", count: completedProjects },
    { status: "cancelled", count: allProjects.filter((p) => p.status === "cancelled").length },
  ];

  const result = {
    totalStudents: Number(studentCount?.count ?? 0),
    totalCompanies: Number(companyCount?.count ?? 0),
    totalProjects: Number(projectCount?.count ?? 0),
    activeProjects,
    openProjects,
    completedProjects,
    totalAssignments: Number(assignmentCount?.count ?? 0),
    pendingSubmissions: Number(pendingSubmissions[0]?.count ?? 0),
    pendingIprAgreements: Number(pendingIpr[0]?.count ?? 0),
    recentProjects: allProjects.slice(-5).reverse(),
    projectsByStatus: statusGroups,
  };

  res.json(GetAdminDashboardResponse.parse(result));
});

router.get("/dashboard/student/:studentId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.studentId) ? req.params.studentId[0] : req.params.studentId;
  const params = GetStudentDashboardParams.safeParse({ studentId: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.studentId));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const activeAssignments = await db
    .select({
      id: assignmentsTable.id,
      projectId: assignmentsTable.projectId,
      projectTitle: projectsTable.title,
      studentId: assignmentsTable.studentId,
      studentName: studentsTable.name,
      role: assignmentsTable.role,
      status: assignmentsTable.status,
      notes: assignmentsTable.notes,
      assignedAt: assignmentsTable.assignedAt,
    })
    .from(assignmentsTable)
    .innerJoin(studentsTable, eq(assignmentsTable.studentId, studentsTable.id))
    .innerJoin(projectsTable, eq(assignmentsTable.projectId, projectsTable.id))
    .where(and(
      eq(assignmentsTable.studentId, params.data.studentId),
      eq(assignmentsTable.status, "active")
    ));

  const recentSubmissions = await db
    .select({
      id: submissionsTable.id,
      assignmentId: submissionsTable.assignmentId,
      projectId: assignmentsTable.projectId,
      projectTitle: projectsTable.title,
      studentId: assignmentsTable.studentId,
      studentName: studentsTable.name,
      title: submissionsTable.title,
      description: submissionsTable.description,
      fileUrl: submissionsTable.fileUrl,
      status: submissionsTable.status,
      reviewNotes: submissionsTable.reviewNotes,
      submittedAt: submissionsTable.submittedAt,
    })
    .from(submissionsTable)
    .innerJoin(assignmentsTable, eq(submissionsTable.assignmentId, assignmentsTable.id))
    .innerJoin(studentsTable, eq(assignmentsTable.studentId, studentsTable.id))
    .innerJoin(projectsTable, eq(assignmentsTable.projectId, projectsTable.id))
    .where(eq(assignmentsTable.studentId, params.data.studentId))
    .orderBy(submissionsTable.submittedAt);

  const pendingIprAgreements = await db
    .select({
      id: iprAgreementsTable.id,
      projectId: iprAgreementsTable.projectId,
      projectTitle: projectsTable.title,
      studentId: iprAgreementsTable.studentId,
      studentName: studentsTable.name,
      agreementText: iprAgreementsTable.agreementText,
      signedByStudent: iprAgreementsTable.signedByStudent,
      signedByCompany: iprAgreementsTable.signedByCompany,
      studentSignedAt: iprAgreementsTable.studentSignedAt,
      companySignedAt: iprAgreementsTable.companySignedAt,
      createdAt: iprAgreementsTable.createdAt,
    })
    .from(iprAgreementsTable)
    .innerJoin(studentsTable, eq(iprAgreementsTable.studentId, studentsTable.id))
    .innerJoin(projectsTable, eq(iprAgreementsTable.projectId, projectsTable.id))
    .where(and(
      eq(iprAgreementsTable.studentId, params.data.studentId),
      eq(iprAgreementsTable.signedByStudent, false)
    ));

  const [completedCount] = await db
    .select({ count: count() })
    .from(assignmentsTable)
    .where(and(
      eq(assignmentsTable.studentId, params.data.studentId),
      eq(assignmentsTable.status, "completed")
    ));

  const [subCount] = await db
    .select({ count: count() })
    .from(submissionsTable)
    .innerJoin(assignmentsTable, eq(submissionsTable.assignmentId, assignmentsTable.id))
    .where(eq(assignmentsTable.studentId, params.data.studentId));

  const result = {
    student,
    activeAssignments,
    recentSubmissions: recentSubmissions.slice(-5).reverse(),
    pendingIprAgreements,
    totalProjectsCompleted: Number(completedCount?.count ?? 0),
    totalSubmissions: Number(subCount?.count ?? 0),
  };

  res.json(GetStudentDashboardResponse.parse(result));
});

router.get("/dashboard/company/:companyId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.companyId) ? req.params.companyId[0] : req.params.companyId;
  const params = GetCompanyDashboardParams.safeParse({ companyId: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, params.data.companyId));
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }

  const projects = await db
    .select({
      id: projectsTable.id,
      companyId: projectsTable.companyId,
      companyName: companiesTable.name,
      title: projectsTable.title,
      description: projectsTable.description,
      requiredSkills: projectsTable.requiredSkills,
      deadline: projectsTable.deadline,
      status: projectsTable.status,
      iprRequired: projectsTable.iprRequired,
      createdAt: projectsTable.createdAt,
    })
    .from(projectsTable)
    .innerJoin(companiesTable, eq(projectsTable.companyId, companiesTable.id))
    .where(eq(projectsTable.companyId, params.data.companyId))
    .orderBy(projectsTable.createdAt);

  const projectIds = projects.map((p) => p.id);

  let activeStudents = 0;
  if (projectIds.length > 0) {
    const activeAssignmentCounts = await Promise.all(
      projectIds.map((pid) =>
        db.select({ count: count() }).from(assignmentsTable).where(and(
          eq(assignmentsTable.projectId, pid),
          eq(assignmentsTable.status, "active")
        ))
      )
    );
    activeStudents = activeAssignmentCounts.reduce((sum, r) => sum + Number(r[0]?.count ?? 0), 0);
  }

  let pendingSubmissions: Array<{
    id: number;
    assignmentId: number;
    projectId: number;
    projectTitle: string;
    studentId: number;
    studentName: string;
    title: string;
    description: string;
    fileUrl: string | null;
    status: string;
    reviewNotes: string | null;
    submittedAt: Date;
  }> = [];

  if (projectIds.length > 0) {
    const allSubs = await Promise.all(
      projectIds.map((pid) =>
        db
          .select({
            id: submissionsTable.id,
            assignmentId: submissionsTable.assignmentId,
            projectId: assignmentsTable.projectId,
            projectTitle: projectsTable.title,
            studentId: assignmentsTable.studentId,
            studentName: studentsTable.name,
            title: submissionsTable.title,
            description: submissionsTable.description,
            fileUrl: submissionsTable.fileUrl,
            status: submissionsTable.status,
            reviewNotes: submissionsTable.reviewNotes,
            submittedAt: submissionsTable.submittedAt,
          })
          .from(submissionsTable)
          .innerJoin(assignmentsTable, eq(submissionsTable.assignmentId, assignmentsTable.id))
          .innerJoin(studentsTable, eq(assignmentsTable.studentId, studentsTable.id))
          .innerJoin(projectsTable, eq(assignmentsTable.projectId, projectsTable.id))
          .where(and(
            eq(assignmentsTable.projectId, pid),
            eq(submissionsTable.status, "submitted")
          ))
      )
    );
    pendingSubmissions = allSubs.flat();
  }

  const result = {
    company,
    projects,
    activeStudents,
    totalProjects: projects.length,
    completedProjects: projects.filter((p) => p.status === "completed").length,
    pendingSubmissions,
  };

  res.json(GetCompanyDashboardResponse.parse(result));
});

export default router;
