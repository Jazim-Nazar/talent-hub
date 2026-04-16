import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, projectsTable, companiesTable, assignmentsTable, submissionsTable, iprAgreementsTable, studentsTable } from "@workspace/db";
import {
  ListProjectsQueryParams,
  ListProjectsResponse,
  CreateProjectBody,
  GetProjectParams,
  GetProjectResponse,
  UpdateProjectParams,
  UpdateProjectBody,
  UpdateProjectResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/projects", async (req, res): Promise<void> => {
  const query = ListProjectsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.status) {
    conditions.push(eq(projectsTable.status, query.data.status));
  }
  if (query.data.companyId) {
    conditions.push(eq(projectsTable.companyId, query.data.companyId));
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
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(projectsTable.createdAt);

  res.json(ListProjectsResponse.parse(projects));
});

router.post("/projects", async (req, res): Promise<void> => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [project] = await db.insert(projectsTable).values({
    companyId: parsed.data.companyId,
    title: parsed.data.title,
    description: parsed.data.description,
    requiredSkills: parsed.data.requiredSkills,
    deadline: parsed.data.deadline ?? null,
    iprRequired: parsed.data.iprRequired,
    status: "open",
  }).returning();

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, project.companyId));

  const result = {
    ...project,
    companyName: company?.name ?? "",
  };

  res.status(201).json(result);
});

router.get("/projects/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetProjectParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [projectRow] = await db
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
    .where(eq(projectsTable.id, params.data.id));

  if (!projectRow) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  const assignmentRows = await db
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
    .where(eq(assignmentsTable.projectId, params.data.id));

  const submissionRows = await db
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
    .where(eq(assignmentsTable.projectId, params.data.id));

  const iprRows = await db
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
    .where(eq(iprAgreementsTable.projectId, params.data.id));

  const result = {
    ...projectRow,
    assignments: assignmentRows,
    submissions: submissionRows,
    iprAgreements: iprRows,
  };

  res.json(GetProjectResponse.parse(result));
});

router.put("/projects/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateProjectParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) updateData.title = parsed.data.title;
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description;
  if (parsed.data.requiredSkills !== undefined) updateData.requiredSkills = parsed.data.requiredSkills;
  if (parsed.data.deadline !== undefined) updateData.deadline = parsed.data.deadline ?? null;
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
  if (parsed.data.iprRequired !== undefined) updateData.iprRequired = parsed.data.iprRequired;

  const [project] = await db.update(projectsTable)
    .set(updateData)
    .where(eq(projectsTable.id, params.data.id))
    .returning();

  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, project.companyId));

  const result = {
    ...project,
    companyName: company?.name ?? "",
  };

  res.json(UpdateProjectResponse.parse(result));
});

export default router;
