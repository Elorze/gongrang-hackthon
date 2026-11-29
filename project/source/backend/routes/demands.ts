import express, { Request, Response } from 'express';
import { BountyServiceError } from '../services/bountyPointsService';
import {
  abandonEnterpriseDemand,
  claimEnterpriseDemand,
  getPublicDemandById,
  getPublicDemandsSummary,
  listPublicDemands,
  submitEnterpriseDemandProof,
} from '../services/enterpriseDemandService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const auth = require('../middleware/auth');

const router = express.Router();

function handleError(res: Response, err: unknown): void {
  if (err instanceof BountyServiceError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  console.error('[demands] error:', (err as Error)?.message || err);
  res.status(500).json({ error: '企业需求池服务暂时不可用，请稍后重试' });
}

router.get('/summary', auth, async (req: Request, res: Response) => {
  try {
    const summary = await getPublicDemandsSummary(req.userId!);
    res.json(summary);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/', auth, async (req: Request, res: Response) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const workMode = typeof req.query.workMode === 'string' ? req.query.workMode : undefined;
    const enterpriseId = typeof req.query.enterpriseId === 'string' ? req.query.enterpriseId : undefined;
    const scope = typeof req.query.scope === 'string' ? req.query.scope : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;
    const demands = await listPublicDemands({
      userId: req.userId!,
      status,
      workMode,
      enterpriseId,
      scope,
      q,
      limit,
    });
    res.json({ demands });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/:id', auth, async (req: Request, res: Response) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const demand = await getPublicDemandById(req.userId!, req.params.id, isAdmin);
    res.json({ demand });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/claim', auth, async (req: Request, res: Response) => {
  try {
    const demand = await claimEnterpriseDemand(req.userId!, req.params.id);
    res.json({ demand });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/abandon', auth, async (req: Request, res: Response) => {
  try {
    const demand = await abandonEnterpriseDemand(req.userId!, req.params.id);
    res.json({ demand });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/submit', auth, async (req: Request, res: Response) => {
  try {
    const { proofText, proofImages, proofLink } = req.body || {};
    const demand = await submitEnterpriseDemandProof(req.userId!, req.params.id, {
      proofText,
      proofImages,
      proofLink,
    });
    res.json({ demand });
  } catch (err) {
    handleError(res, err);
  }
});

export = router;
