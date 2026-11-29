import fs from 'fs';
import path from 'path';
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
  issueBountyBonus,
  listBounties,
  reviewBounty,
  submitBountyProof,
} from '../services/bountyPointsService';

import {
  buildSemiJumpUrls,
  isRicePayoutConfigured,
  resolveKnownPointId,
} from '../services/ricePayoutService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const auth = require('../middleware/auth');

const router = express.Router();

const DESIGN_LICENSE_DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const DESIGN_LICENSE_DISK_NAME = 'design-license-agreement.docx';
const DESIGN_LICENSE_DOWNLOAD_NAME = '既有设计成果授权协议.docx';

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

router.get('/templates/design-license', auth, (_req: Request, res: Response) => {
  const filePath = path.resolve(__dirname, '../assets/contracts', DESIGN_LICENSE_DISK_NAME);
  if (!fs.existsSync(filePath)) {
    res.status(500).json({ error: '服务端授权协议模板文件缺失，请联系管理员', code: 'TEMPLATE_MISSING' });
    return;
  }
  const encodedName = encodeURIComponent(DESIGN_LICENSE_DOWNLOAD_NAME);
  res.setHeader('Content-Type', DESIGN_LICENSE_DOCX_MIME);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${DESIGN_LICENSE_DISK_NAME}"; filename*=UTF-8''${encodedName}`,
  );
  res.sendFile(filePath, (err) => {
    if (err && !res.headersSent) {
      handleError(res, err);
    }
  });
});

router.get('/:id', auth, async (req: Request, res: Response) => {
  try {
    const [bounty, pointId] = await Promise.all([
      getBountyById(req.params.id),
      isRicePayoutConfigured() ? resolveKnownPointId().catch(() => null) : Promise.resolve(null),
    ]);
    res.json({
      bounty,
      riceMode: isRicePayoutConfigured(),
      semiUrls: buildSemiJumpUrls(pointId),
    });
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
    const { action, reviewNote, payoutAmount } = req.body || {};
    const result = await reviewBounty({
      bountyId: req.params.id,
      userId: req.userId!,
      action: action as ReviewAction,
      reviewNote,
      payoutAmount,
    });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/bonus', auth, async (req: Request, res: Response) => {
  try {
    const { amount, note } = req.body || {};
    const result = await issueBountyBonus({
      bountyId: req.params.id,
      userId: req.userId!,
      isAdmin: req.user?.role === 'admin',
      amount,
      note,
    });
    res.status(201).json(result);
  } catch (err) {
    handleError(res, err);
  }
});

export = router;
