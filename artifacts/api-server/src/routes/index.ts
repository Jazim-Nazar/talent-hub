import { Router, type IRouter } from "express";
import healthRouter from "./health";
import studentsRouter from "./students";
import companiesRouter from "./companies";
import projectsRouter from "./projects";
import assignmentsRouter from "./assignments";
import submissionsRouter from "./submissions";
import iprRouter from "./ipr";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(studentsRouter);
router.use(companiesRouter);
router.use(projectsRouter);
router.use(assignmentsRouter);
router.use(submissionsRouter);
router.use(iprRouter);
router.use(dashboardRouter);

export default router;
