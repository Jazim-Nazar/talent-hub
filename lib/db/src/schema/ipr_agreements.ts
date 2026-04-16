import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { projectsTable } from "./projects";
import { studentsTable } from "./students";

export const iprAgreementsTable = pgTable("ipr_agreements", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projectsTable.id),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  agreementText: text("agreement_text").notNull(),
  signedByStudent: boolean("signed_by_student").notNull().default(false),
  signedByCompany: boolean("signed_by_company").notNull().default(false),
  studentSignedAt: timestamp("student_signed_at", { withTimezone: true }),
  companySignedAt: timestamp("company_signed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertIprAgreementSchema = createInsertSchema(iprAgreementsTable).omit({ id: true, createdAt: true });
export type InsertIprAgreement = z.infer<typeof insertIprAgreementSchema>;
export type IprAgreement = typeof iprAgreementsTable.$inferSelect;
