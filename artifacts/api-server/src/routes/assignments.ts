import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, assignmentsTable, studentsTable, projectsTable } from "@workspace/db";
import {
  ListAssignmentsQueryParams,
  ListAssignmentsResponse,
  CreateAssignmentBody,
  UpdateAssignmentParams,
  UpdateAssignmentBody,
  UpdateAssignmentResponse,
  DeleteAssignmentParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/assignments", async (req, res): Promise<void> => {
  const query = ListAssignmentsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.projectId) {
    conditions.push(eq(assignmentsTable.projectId, query.data.projectId));
  }
  if (query.data.studentId) {
    conditions.push(eq(assignmentsTable.studentId, query.data.studentId));
  }

  const assignments = await db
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
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(assignmentsTable.assignedAt);

  res.json(ListAssignmentsResponse.parse(assignments));
});

router.post("/assignments", async (req, res): Promise<void> => {
  const parsed = CreateAssignmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [assignment] = await db.insert(assignmentsTable).values({
    projectId: parsed.data.projectId,
    studentId: parsed.data.studentId,
    role: parsed.data.role,
    notes: parsed.data.notes ?? null,
    status: "pending",
  }).returning();

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, assignment.studentId));
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, assignment.projectId));

  const result = {
    ...assignment,
    studentName: student?.name ?? "",
    projectTitle: project?.title ?? "",
  };

  res.status(201).json(result);
});

router.put("/assignments/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateAssignmentParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateAssignmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
  if (parsed.data.role !== undefined) updateData.role = parsed.data.role;
  if (parsed.data.notes !== undefined) updateData.notes = parsed.data.notes ?? null;

  const [assignment] = await db.update(assignmentsTable)
    .set(updateData)
    .where(eq(assignmentsTable.id, params.data.id))
    .returning();

  if (!assignment) {
    res.status(404).json({ error: "Assignment not found" });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, assignment.studentId));
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, assignment.projectId));

  const result = {
    ...assignment,
    studentName: student?.name ?? "",
    projectTitle: project?.title ?? "",
  };

  res.json(UpdateAssignmentResponse.parse(result));
});

router.delete("/assignments/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteAssignmentParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [assignment] = await db.delete(assignmentsTable)
    .where(eq(assignmentsTable.id, params.data.id))
    .returning();

  if (!assignment) {
    res.status(404).json({ error: "Assignment not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
