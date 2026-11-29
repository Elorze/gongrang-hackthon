import express, { Request, Response } from 'express';
import {
  BountyServiceError,
  adminGrantPoints,
  getMyPoints,
  listAdminUsersWithBalances,
} from '../services/bountyPointsService';
import {
  claimPendingPayout,
  getPoolStatus,
  previewManualRiceBinding,
  saveManualRiceBinding,
} from '../services/ricePayoutService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const auth = require('../middleware/auth');

const router = express.Router();

function handleError(res: Response, err: unknown): void {
  if (err instanceof BountyServiceError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  console.error('[points] error:', (err as Error)?.message || err);
  res.status(500).json({ error: '积分服务暂时不可用，请稍后重试' });
}

function requireAdmin(req: Request, res: Response): boolean {
  if (req.user?.role !== 'admin') {
    res.status(403).json({ error: '仅管理员可执行此操作', code: 'ADMIN_REQUIRED' });
    return false;
  }
  return true;
}

router.get('/me', auth, async (req: Request, res: Response) => {
  try {
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 50;
    const data = await getMyPoints(req.userId!, limit);
    res.json(data);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/pool', auth, async (_req: Request, res: Response) => {
  try {
    const poolStatus = await getPoolStatus();
    res.json({ pool: poolStatus });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/binding/preview', auth, async (req: Request, res: Response) => {
  try {
    const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier : '';
    const preview = await previewManualRiceBinding(identifier);
    res.json({ preview });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/binding', auth, async (req: Request, res: Response) => {
  try {
    const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier : '';
    const result = await saveManualRiceBinding(req.userId!, identifier);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/payouts/:id/claim', auth, async (req: Request, res: Response) => {
  try {
    const result = await claimPendingPayout(req.userId!, req.params.id);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/admin/users', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 30;
    const users = await listAdminUsersWithBalances(q, limit);
    res.json({ users });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/admin/grant', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const { targetUserId, amount, note } = req.body || {};
    const result = await adminGrantPoints({
      adminUserId: req.userId!,
      targetUserId,
      amount,
      note,
    });
    res.status(201).json(result);
  } catch (err) {
    handleError(res, err);
  }
});

export = router;
