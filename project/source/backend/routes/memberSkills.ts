import express, { Request, Response } from 'express';
import {
  MemberSkillServiceError,
  deleteMyMemberSkill,
  getMemberSkillByUserId,
  getMyMemberSkill,
  listPublishedMemberSkills,
  updateMyMemberSkillStatus,
  upsertMyMemberSkill,
} from '../services/memberSkillService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const auth = require('../middleware/auth');

const router = express.Router();

function handleError(res: Response, err: unknown): void {
  if (err instanceof MemberSkillServiceError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  console.error('[member-skills] error:', (err as Error)?.message || err);
  res.status(500).json({ error: '成员技能服务暂时不可用，请稍后重试' });
}

router.get('/', auth, async (req: Request, res: Response) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const workMode = typeof req.query.workMode === 'string' ? req.query.workMode : undefined;
    const exchangeMode = typeof req.query.exchangeMode === 'string' ? req.query.exchangeMode : undefined;
    const availabilityStatus = typeof req.query.availabilityStatus === 'string'
      ? req.query.availabilityStatus
      : undefined;
    const tag = typeof req.query.tag === 'string' ? req.query.tag : undefined;
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;

    const skills = await listPublishedMemberSkills({
      q,
      workMode,
      exchangeMode,
      availabilityStatus,
      tag,
      limit,
    });
    res.json({ skills });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/me', auth, async (req: Request, res: Response) => {
  try {
    const skill = await getMyMemberSkill(req.userId!);
    res.json({ skill });
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/me', auth, async (req: Request, res: Response) => {
  try {
    const skill = await upsertMyMemberSkill(req.userId!, req.body || {});
    res.json({ skill });
  } catch (err) {
    handleError(res, err);
  }
});

router.patch('/me/status', auth, async (req: Request, res: Response) => {
  try {
    const { availabilityStatus, isPublished } = req.body || {};
    const skill = await updateMyMemberSkillStatus(req.userId!, {
      availabilityStatus,
      isPublished,
    });
    res.json({ skill });
  } catch (err) {
    handleError(res, err);
  }
});

router.delete('/me', auth, async (req: Request, res: Response) => {
  try {
    const result = await deleteMyMemberSkill(req.userId!);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/:userId', auth, async (req: Request, res: Response) => {
  try {
    const skill = await getMemberSkillByUserId(req.params.userId, req.userId!);
    res.json({ skill });
  } catch (err) {
    handleError(res, err);
  }
});

export = router;
