import express, { Request, Response } from 'express';
import { BountyServiceError, listRecentPlatformLedger } from '../../services/bountyPointsService';
import { CctiServiceError, getAdminCctiStats } from '../../services/cctiService';
import {
  adminFallbackReviewDemand,
  adminReviewDemand,
  adminReviewEnterprise,
  adminTakedownDemand,
  adminUpdateEnterpriseStatus,
  getAdminOpsOverview,
  issueDemandBonus,
  listAdminDemands,
  listAdminEnterprises,
} from '../../services/enterpriseDemandService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const auth = require('../../middleware/auth');

const router = express.Router();

function requireAdmin(req: Request, res: Response): boolean {
  if (req.user?.role !== 'admin') {
    res.status(403).json({ error: '仅平台管理员可执行此操作', code: 'ADMIN_REQUIRED' });
    return false;
  }
  return true;
}

function handleError(res: Response, err: unknown): void {
  if (err instanceof BountyServiceError || err instanceof CctiServiceError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  console.error('[admin/ops] error:', (err as Error)?.message || err);
  res.status(500).json({ error: '运营后台服务暂时不可用，请稍后重试' });
}

router.get('/overview', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const overview = await getAdminOpsOverview();
    res.json(overview);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/enterprises', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const enterprises = await listAdminEnterprises(status, q);
    res.json({ enterprises });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/enterprises/:id/review', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const { action, note } = req.body || {};
    if (action !== 'approve' && action !== 'reject') {
      res.status(400).json({ error: '无效的审核动作', code: 'INVALID_ACTION' });
      return;
    }
    const enterprise = await adminReviewEnterprise(req.params.id, req.userId!, action, note);
    res.json({ enterprise });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/enterprises/:id/status', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const { status, note } = req.body || {};
    if (status !== 'disabled' && status !== 'approved') {
      res.status(400).json({ error: '无效的状态目标', code: 'INVALID_STATUS' });
      return;
    }
    const result = await adminUpdateEnterpriseStatus(req.params.id, req.userId!, status, note);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/demands', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const demands = await listAdminDemands(status, q);
    res.json({ demands });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/demands/:id/review', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const { action, note } = req.body || {};
    if (action !== 'approve' && action !== 'reject') {
      res.status(400).json({ error: '无效的审核动作', code: 'INVALID_ACTION' });
      return;
    }
    const demand = await adminReviewDemand(req.userId!, req.params.id, action, note);
    res.json({ demand });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/demands/:id/takedown', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const { note } = req.body || {};
    const demand = await adminTakedownDemand(req.userId!, req.params.id, note);
    res.json({ demand });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/demands/:id/fallback-review', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const { action, reviewNote, payoutAmount } = req.body || {};
    if (action !== 'approve' && action !== 'reject_resubmit') {
      res.status(400).json({ error: '无效的代验收动作', code: 'INVALID_ACTION' });
      return;
    }
    const demand = await adminFallbackReviewDemand(req.userId!, req.params.id, action, reviewNote, payoutAmount);
    res.json({ demand });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/demands/:id/bonus', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const { amount, note } = req.body || {};
    const result = await issueDemandBonus({
      userId: req.userId!,
      isAdmin: true,
      demandId: req.params.id,
      amount,
      note,
    });
    res.status(201).json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/ledger', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 60;
    const ledger = await listRecentPlatformLedger(limit);
    res.json({ ledger });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/ccti/stats', auth, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const data = await getAdminCctiStats();
    res.json(data);
  } catch (err) {
    handleError(res, err);
  }
});

export = router;
