import express, { Request, Response } from 'express';
import {
  CctiServiceError,
  getAtlasDetail,
  getMyCctiProfile,
  submitMyCctiTest,
  updateMyCctiProfile,
} from '../services/cctiService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const auth = require('../middleware/auth');

const router = express.Router();

function handleError(res: Response, err: unknown): void {
  if (err instanceof CctiServiceError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  console.error('[ccti] error:', (err as Error)?.message || err);
  res.status(500).json({ error: 'CCTI 服务暂时不可用，请稍后重试' });
}

router.get('/me', auth, async (req: Request, res: Response) => {
  try {
    const data = await getMyCctiProfile(req.userId!);
    res.json(data);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/submit', auth, async (req: Request, res: Response) => {
  try {
    const result = await submitMyCctiTest(req.userId!, req.body || {});
    res.status(201).json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/profile', auth, async (req: Request, res: Response) => {
  try {
    const record = await updateMyCctiProfile(req.userId!, req.body || {});
    res.json({ record });
  } catch (err) {
    handleError(res, err);
  }
});

// Sample 320-node star atlas profile / edge detail lookup
router.get('/atlas/detail/:type/:id', (req: Request, res: Response) => {
  const { type, id } = req.params;
  const detail = getAtlasDetail(type, id);
  if (!detail) {
    res.status(404).json({ error: '未找到该节点或关系档案', code: 'NOT_FOUND' });
    return;
  }
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.json(detail);
});

export = router;
