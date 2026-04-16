import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, iprAgreementsTable, studentsTable, projectsTable } from "@workspace/db";
import {
  ListIprAgreementsQueryParams,
  ListIprAgreementsResponse,
  CreateIprAgreementBody,
  GetIprAgreementParams,
  GetIprAgreementResponse,
  SignIprAgreementParams,
  SignIprAgreementBody,
  SignIprAgreementResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/ipr-agreements", async (req, res): Promise<void> => {
  const query = ListIprAgreementsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.projectId) {
    conditions.push(eq(iprAgreementsTable.projectId, query.data.projectId));
  }
  if (query.data.studentId) {
    conditions.push(eq(iprAgreementsTable.studentId, query.data.studentId));
  }

  const agreements = await db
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
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(iprAgreementsTable.createdAt);

  res.json(ListIprAgreementsResponse.parse(agreements));
});

router.post("/ipr-agreements", async (req, res): Promise<void> => {
  const parsed = CreateIprAgreementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [agreement] = await db.insert(iprAgreementsTable).values({
    projectId: parsed.data.projectId,
    studentId: parsed.data.studentId,
    agreementText: parsed.data.agreementText,
    signedByStudent: false,
    signedByCompany: false,
  }).returning();

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, agreement.studentId));
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, agreement.projectId));

  const result = {
    ...agreement,
    studentName: student?.name ?? "",
    projectTitle: project?.title ?? "",
  };

  res.status(201).json(result);
});

router.get("/ipr-agreements/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetIprAgreementParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [agreement] = await db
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
    .where(eq(iprAgreementsTable.id, params.data.id));

  if (!agreement) {
    res.status(404).json({ error: "IPR agreement not found" });
    return;
  }

  res.json(GetIprAgreementResponse.parse(agreement));
});

router.put("/ipr-agreements/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = SignIprAgreementParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SignIprAgreementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.signedByStudent !== undefined) {
    updateData.signedByStudent = parsed.data.signedByStudent;
    if (parsed.data.signedByStudent) {
      updateData.studentSignedAt = new Date();
    }
  }
  if (parsed.data.signedByCompany !== undefined) {
    updateData.signedByCompany = parsed.data.signedByCompany;
    if (parsed.data.signedByCompany) {
      updateData.companySignedAt = new Date();
    }
  }

  const [agreement] = await db.update(iprAgreementsTable)
    .set(updateData)
    .where(eq(iprAgreementsTable.id, params.data.id))
    .returning();

  if (!agreement) {
    res.status(404).json({ error: "IPR agreement not found" });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, agreement.studentId));
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, agreement.projectId));

  const result = {
    ...agreement,
    studentName: student?.name ?? "",
    projectTitle: project?.title ?? "",
  };

  res.json(SignIprAgreementResponse.parse(result));
});

export default router;
