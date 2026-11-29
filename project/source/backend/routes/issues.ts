import express, { Request, Response } from 'express';
import {
  IssueServiceError,
  addActionFeedback,
  claimActionItem,
  completeActionItem,
  createActionItem,
  createConcern,
  createIssue,
  createProposal,
  getIssueDetail,
  getMyIssuesAndActions,
  listIssues,
  recordDecision,
  recordReviewAndArchive,
  releaseActionItem,
  respondConcern,
  reviseProposal,
  toggleProposalDefer,
  updateIssueProblem,
  upsertProposalStance,
} from '../services/communityIssueService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const auth = require('../middleware/auth');

const router = express.Router();

function handleError(res: Response, err: unknown): void {
  if (err instanceof IssueServiceError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  console.error('[issues] error:', (err as Error)?.message || err);
  res.status(500).json({ error: '公共议事服务暂时不可用，请稍后重试' });
}

router.get('/', auth, async (req: Request, res: Response) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;
    const issues = await listIssues({ status, q, limit });
    res.json({ issues });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/my', auth, async (req: Request, res: Response) => {
  try {
    const data = await getMyIssuesAndActions(req.userId!);
    res.json(data);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/', auth, async (req: Request, res: Response) => {
  try {
    const {
      title,
      summary,
      verifiedFacts,
      discussionScope,
      stakeholders,
      initialProposalTitle,
      initialProposalDescription,
    } = req.body || {};
    const detail = await createIssue({
      convenerId: req.userId!,
      title,
      summary,
      verifiedFacts,
      discussionScope,
      stakeholders,
      initialProposalTitle,
      initialProposalDescription,
    });
    res.status(201).json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/:id', auth, async (req: Request, res: Response) => {
  try {
    const detail = await getIssueDetail(req.params.id, req.userId!);
    res.json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.patch('/:id', auth, async (req: Request, res: Response) => {
  try {
    const { summary, verifiedFacts, discussionScope, stakeholders } = req.body || {};
    const detail = await updateIssueProblem({
      issueId: req.params.id,
      userId: req.userId!,
      summary,
      verifiedFacts,
      discussionScope,
      stakeholders,
    });
    res.json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/proposals', auth, async (req: Request, res: Response) => {
  try {
    const { title, description } = req.body || {};
    const detail = await createProposal({
      issueId: req.params.id,
      authorId: req.userId!,
      title,
      description,
    });
    res.status(201).json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/proposals/:proposalId/revise', auth, async (req: Request, res: Response) => {
  try {
    const { title, description, revisionNote, adoptedConcernIds, adoptionResponse } = req.body || {};
    const detail = await reviseProposal({
      issueId: req.params.id,
      proposalId: req.params.proposalId,
      userId: req.userId!,
      title,
      description,
      revisionNote,
      adoptedConcernIds,
      adoptionResponse,
    });
    res.status(201).json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/proposals/:proposalId/defer', auth, async (req: Request, res: Response) => {
  try {
    const { deferred, deferReason } = req.body || {};
    const detail = await toggleProposalDefer({
      issueId: req.params.id,
      proposalId: req.params.proposalId,
      userId: req.userId!,
      deferred: Boolean(deferred),
      deferReason,
    });
    res.json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/:id/proposals/:proposalId/stance', auth, async (req: Request, res: Response) => {
  try {
    const { understood, stance } = req.body || {};
    const detail = await upsertProposalStance({
      issueId: req.params.id,
      proposalId: req.params.proposalId,
      userId: req.userId!,
      understood,
      stance,
    });
    res.json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/concerns', auth, async (req: Request, res: Response) => {
  try {
    const { proposalId, isAnonymous, kind, content } = req.body || {};
    const detail = await createConcern({
      issueId: req.params.id,
      authorId: req.userId!,
      proposalId,
      isAnonymous,
      kind,
      content,
    });
    res.status(201).json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/concerns/:concernId/respond', auth, async (req: Request, res: Response) => {
  try {
    const { responseText, adoptedProposalId } = req.body || {};
    const detail = await respondConcern({
      issueId: req.params.id,
      concernId: req.params.concernId,
      userId: req.userId!,
      responseText,
      adoptedProposalId,
    });
    res.json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/decisions', auth, async (req: Request, res: Response) => {
  try {
    const { proposalId, title, conditions, nextReviewDate } = req.body || {};
    const detail = await recordDecision({
      issueId: req.params.id,
      userId: req.userId!,
      proposalId,
      title,
      conditions,
      nextReviewDate,
    });
    res.status(201).json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/review', auth, async (req: Request, res: Response) => {
  try {
    const { outcome, conclusion, archive } = req.body || {};
    const detail = await recordReviewAndArchive({
      issueId: req.params.id,
      userId: req.userId!,
      outcome,
      conclusion,
      archive,
    });
    res.json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/actions', auth, async (req: Request, res: Response) => {
  try {
    const { title, description, conditions } = req.body || {};
    const detail = await createActionItem({
      issueId: req.params.id,
      userId: req.userId!,
      title,
      description,
      conditions,
    });
    res.status(201).json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/actions/:actionId/claim', auth, async (req: Request, res: Response) => {
  try {
    const { note } = req.body || {};
    const detail = await claimActionItem({
      issueId: req.params.id,
      actionId: req.params.actionId,
      userId: req.userId!,
      note,
    });
    res.json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/actions/:actionId/release', auth, async (req: Request, res: Response) => {
  try {
    const { reason } = req.body || {};
    const detail = await releaseActionItem({
      issueId: req.params.id,
      actionId: req.params.actionId,
      userId: req.userId!,
      reason,
    });
    res.json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/actions/:actionId/complete', auth, async (req: Request, res: Response) => {
  try {
    const { summary } = req.body || {};
    const detail = await completeActionItem({
      issueId: req.params.id,
      actionId: req.params.actionId,
      userId: req.userId!,
      summary,
    });
    res.json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/actions/:actionId/feedback', auth, async (req: Request, res: Response) => {
  try {
    const { content } = req.body || {};
    const detail = await addActionFeedback({
      issueId: req.params.id,
      actionId: req.params.actionId,
      userId: req.userId!,
      content,
    });
    res.json(detail);
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = router;
export default router;
