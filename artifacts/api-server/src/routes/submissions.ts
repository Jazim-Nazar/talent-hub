import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, submissionsTable, assignmentsTable, studentsTable, projectsTable } from "@workspace/db";
import {
  ListSubmissionsQueryParams,
  ListSubmissionsResponse,
  CreateSubmissionBody,
  UpdateSubmissionParams,
  UpdateSubmissionBody,
  UpdateSubmissionResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/submissions", async (req, res): Promise<void> => {
  const query = ListSubmissionsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.assignmentId) {
    conditions.push(eq(submissionsTable.assignmentId, query.data.assignmentId));
  }
  if (query.data.projectId) {
    conditions.push(eq(assignmentsTable.projectId, query.data.projectId));
  }

  const submissions = await db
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
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(submissionsTable.submittedAt);

  res.json(ListSubmissionsResponse.parse(submissions));
});

router.post("/submissions", async (req, res): Promise<void> => {
  const parsed = CreateSubmissionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [submission] = await db.insert(submissionsTable).values({
    assignmentId: parsed.data.assignmentId,
    title: parsed.data.title,
    description: parsed.data.description,
    fileUrl: parsed.data.fileUrl ?? null,
    status: "submitted",
  }).returning();

  const [assignment] = await db.select().from(assignmentsTable).where(eq(assignmentsTable.id, submission.assignmentId));
  const [student] = assignment ? await db.select().from(studentsTable).where(eq(studentsTable.id, assignment.studentId)) : [];
  const [project] = assignment ? await db.select().from(projectsTable).where(eq(projectsTable.id, assignment.projectId)) : [];

  const result = {
    ...submission,
    projectId: assignment?.projectId ?? 0,
    projectTitle: project?.title ?? "",
    studentId: assignment?.studentId ?? 0,
    studentName: student?.name ?? "",
  };

  res.status(201).json(result);
});

router.put("/submissions/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateSubmissionParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateSubmissionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
  if (parsed.data.reviewNotes !== undefined) updateData.reviewNotes = parsed.data.reviewNotes ?? null;

  const [submission] = await db.update(submissionsTable)
    .set(updateData)
    .where(eq(submissionsTable.id, params.data.id))
    .returning();

  if (!submission) {
    res.status(404).json({ error: "Submission not found" });
    return;
  }

  const [assignment] = await db.select().from(assignmentsTable).where(eq(assignmentsTable.id, submission.assignmentId));
  const [student] = assignment ? await db.select().from(studentsTable).where(eq(studentsTable.id, assignment.studentId)) : [];
  const [project] = assignment ? await db.select().from(projectsTable).where(eq(projectsTable.id, assignment.projectId)) : [];

  const result = {
    ...submission,
    projectId: assignment?.projectId ?? 0,
    projectTitle: project?.title ?? "",
    studentId: assignment?.studentId ?? 0,
    studentName: student?.name ?? "",
  };

  res.json(UpdateSubmissionResponse.parse(result));
});

export default router;
