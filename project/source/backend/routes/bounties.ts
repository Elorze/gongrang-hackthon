import express, { Request, Response } from 'express';
import {
  BountyServiceError,
  ReviewAction,
  abandonBounty,
  cancelBounty,
  claimBounty,
  createBounty,
  getBountyById,
  getBountySummary,
  listBounties,
  reviewBounty,
  submitBountyProof,
} from '../services/bountyPointsService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const auth = require('../middleware/auth');

const router = express.Router();

function handleError(res: Response, err: unknown): void {
  if (err instanceof BountyServiceError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  console.error('[bounties] error:', (err as Error)?.message || err);
  res.status(500).json({ error: '任务服务暂时不可用，请稍后重试' });
}

router.get('/summary', auth, async (req: Request, res: Response) => {
  try {
    const summary = await getBountySummary(req.userId!);
    res.json(summary);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/', auth, async (req: Request, res: Response) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const scope = typeof req.query.scope === 'string' ? req.query.scope : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;
    const bounties = await listBounties({
      userId: req.userId!,
      status,
      scope,
      q,
      limit,
    });
    res.json({ bounties });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/:id', auth, async (req: Request, res: Response) => {
  try {
    const bounty = await getBountyById(req.params.id);
    res.json({ bounty });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/', auth, async (req: Request, res: Response) => {
  try {
    const { title, description, tags, rewardAmount, deadline, podId } = req.body || {};
    const result = await createBounty({
      creatorId: req.userId!,
      title,
      description,
      tags,
      rewardAmount,
      deadline,
      podId,
    });
    res.status(201).json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/cancel', auth, async (req: Request, res: Response) => {
  try {
    const result = await cancelBounty({
      bountyId: req.params.id,
      userId: req.userId!,
    });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/claim', auth, async (req: Request, res: Response) => {
  try {
    const bounty = await claimBounty({
      bountyId: req.params.id,
      userId: req.userId!,
    });
    res.json({ bounty });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/abandon', auth, async (req: Request, res: Response) => {
  try {
    const bounty = await abandonBounty({
      bountyId: req.params.id,
      userId: req.userId!,
    });
    res.json({ bounty });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/submit', auth, async (req: Request, res: Response) => {
  try {
    const { proofText, proofImages, proofLink } = req.body || {};
    const bounty = await submitBountyProof({
      bountyId: req.params.id,
      userId: req.userId!,
      proofText,
      proofImages,
      proofLink,
    });
    res.json({ bounty });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/review', auth, async (req: Request, res: Response) => {
  try {
    const { action, reviewNote } = req.body || {};
    const result = await reviewBounty({
      bountyId: req.params.id,
      userId: req.userId!,
      action: action as ReviewAction,
      reviewNote,
    });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

export = router;
