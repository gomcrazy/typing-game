import { Router, type IRouter } from "express";
import healthRouter from "./health";
import paymentRouter from "./payment";
import wordsRouter from "./words";
import leaderboardRouter from "./leaderboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(paymentRouter);
router.use(wordsRouter);
router.use(leaderboardRouter);

export default router;
