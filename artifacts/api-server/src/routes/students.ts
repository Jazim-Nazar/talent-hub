import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, studentsTable } from "@workspace/db";
import {
  ListStudentsQueryParams,
  ListStudentsResponse,
  CreateStudentBody,
  GetStudentParams,
  GetStudentResponse,
  UpdateStudentParams,
  UpdateStudentBody,
  UpdateStudentResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students", async (req, res): Promise<void> => {
  const query = ListStudentsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let dbQuery = db.select().from(studentsTable).$dynamic();

  if (query.data.available !== undefined) {
    dbQuery = dbQuery.where(eq(studentsTable.available, query.data.available));
  }

  const students = await dbQuery.orderBy(studentsTable.createdAt);

  let result = students;
  if (query.data.skill) {
    const skillLower = query.data.skill.toLowerCase();
    result = students.filter((s) =>
      s.skills.some((sk) => sk.toLowerCase().includes(skillLower))
    );
  }

  res.json(ListStudentsResponse.parse(result));
});

router.post("/students", async (req, res): Promise<void> => {
  const parsed = CreateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db.insert(studentsTable).values({
    name: parsed.data.name,
    email: parsed.data.email,
    university: parsed.data.university,
    year: parsed.data.year,
    skills: parsed.data.skills,
    equipment: parsed.data.equipment,
    bio: parsed.data.bio,
    portfolioUrl: parsed.data.portfolioUrl ?? null,
    available: true,
  }).returning();

  res.status(201).json(GetStudentResponse.parse(student));
});

router.get("/students/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetStudentParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(GetStudentResponse.parse(student));
});

router.put("/students/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateStudentParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db.update(studentsTable)
    .set({
      name: parsed.data.name,
      email: parsed.data.email,
      university: parsed.data.university,
      year: parsed.data.year,
      skills: parsed.data.skills,
      equipment: parsed.data.equipment,
      bio: parsed.data.bio,
      portfolioUrl: parsed.data.portfolioUrl ?? null,
    })
    .where(eq(studentsTable.id, params.data.id))
    .returning();

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(UpdateStudentResponse.parse(student));
});

export default router;
