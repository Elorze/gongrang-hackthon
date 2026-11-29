import express, { Request, Response } from 'express';
import { BountyServiceError, ReviewAction } from '../services/bountyPointsService';
import {
  applyEnterpriseProfile,
  archiveEnterpriseDemand,
  createEnterpriseDemand,
  getEnterpriseOverview,
  getMyEnterpriseProfile,
  issueDemandBonus,
  listMyEnterpriseDemands,
  reviewEnterpriseDemandSubmission,
  submitEnterpriseDemandForReview,
  updateApprovedEnterpriseProfile,
  updateEnterpriseDemand,
  withdrawEnterpriseDemand,
} from '../services/enterpriseDemandService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const auth = require('../middleware/auth');

const router = express.Router();

function handleError(res: Response, err: unknown): void {
  if (err instanceof BountyServiceError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  console.error('[enterprise] error:', (err as Error)?.message || err);
  res.status(500).json({ error: '企业工作台服务暂时不可用，请稍后重试' });
}

router.get('/me', auth, async (req: Request, res: Response) => {
  try {
    const data = await getMyEnterpriseProfile(req.userId!);
    res.json(data);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/apply', auth, async (req: Request, res: Response) => {
  try {
    const enterprise = await applyEnterpriseProfile(req.userId!, req.body || {});
    res.status(201).json({ enterprise });
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/profile', auth, async (req: Request, res: Response) => {
  try {
    const enterprise = await updateApprovedEnterpriseProfile(req.userId!, req.body || {});
    res.json({ enterprise });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/overview', auth, async (req: Request, res: Response) => {
  try {
    const data = await getEnterpriseOverview(req.userId!);
    res.json(data);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/demands', auth, async (req: Request, res: Response) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const demands = await listMyEnterpriseDemands(req.userId!, status);
    res.json({ demands });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/demands', auth, async (req: Request, res: Response) => {
  try {
    const submitForReview = Boolean(req.body?.submitForReview);
    const result = await createEnterpriseDemand(req.userId!, req.body || {}, submitForReview);
    res.status(201).json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/demands/:id', auth, async (req: Request, res: Response) => {
  try {
    const demand = await updateEnterpriseDemand(req.userId!, req.params.id, req.body || {});
    res.json({ demand });
  } catch (err) {
    handleError(res, err);
  }
});

router.delete('/demands/:id', auth, async (req: Request, res: Response) => {
  try {
    await archiveEnterpriseDemand(req.userId!, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/demands/:id/submit-review', auth, async (req: Request, res: Response) => {
  try {
    const result = await submitEnterpriseDemandForReview(req.userId!, req.params.id);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/demands/:id/withdraw', auth, async (req: Request, res: Response) => {
  try {
    const result = await withdrawEnterpriseDemand(req.userId!, req.params.id);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/demands/:id/review', auth, async (req: Request, res: Response) => {
  try {
    const { action, reviewNote, payoutAmount } = req.body || {};
    const result = await reviewEnterpriseDemandSubmission(
      req.userId!,
      req.params.id,
      action as ReviewAction,
      reviewNote,
      payoutAmount,
    );
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/demands/:id/bonus', auth, async (req: Request, res: Response) => {
  try {
    const { amount, note } = req.body || {};
    const result = await issueDemandBonus({
      userId: req.userId!,
      isAdmin: req.user?.role === 'admin',
      demandId: req.params.id,
      amount,
      note,
    });
    res.status(201).json(result);
  } catch (err) {
    handleError(res, err);
  }
});

export = router;
