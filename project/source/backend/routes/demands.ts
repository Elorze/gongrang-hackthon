import fs from 'fs';
import path from 'path';
import express, { Request, Response } from 'express';
import { BountyServiceError } from '../services/bountyPointsService';
import {
  abandonEnterpriseDemand,
  claimEnterpriseDemand,
  getPublicDemandById,
  getPublicDemandsSummary,
  listPublicDemands,
  resolveContractTemplateFile,
  resolveDemandContractDownload,
  submitEnterpriseDemandProof,
} from '../services/enterpriseDemandService';
import { getObjectStore } from '../services/objectStore';
import {
  buildSemiJumpUrls,
  isRicePayoutConfigured,
  resolveKnownPointId,
} from '../services/ricePayoutService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const auth = require('../middleware/auth');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const File = require('../models/File');

const router = express.Router();

const CONTRACT_CONTENT_TYPES: Record<string, string> = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  doc: 'application/msword',
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

function setContractDownloadHeaders(res: Response, fileName: string, contentType?: string): void {
  const ext = path.extname(fileName).slice(1).toLowerCase();
  const mime = contentType || CONTRACT_CONTENT_TYPES[ext] || 'application/octet-stream';
  const asciiFallback = fileName.replace(/[^\x20-\x7e]/g, '_').replace(/"/g, '') || `contract.${ext || 'bin'}`;
  res.setHeader('Content-Type', mime);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
  );
}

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

router.get('/contract-templates/:key', auth, async (req: Request, res: Response) => {
  try {
    const { descriptor, filePath } = resolveContractTemplateFile(req.params.key);
    setContractDownloadHeaders(res, descriptor.downloadName, descriptor.contentType);
    const stream = fs.createReadStream(filePath);
    stream.on('error', (err) => {
      console.error('[demands] template stream error:', err.message);
      if (!res.headersSent) {
        res.status(500).json({ error: '协议模板读取失败' });
      }
    });
    stream.pipe(res);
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
    const isAdmin = req.user?.role === 'admin';
    const demands = await listPublicDemands({
      userId: req.userId!,
      isAdmin,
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

router.get('/:id/contracts/:slot', auth, async (req: Request, res: Response) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const resolved = await resolveDemandContractDownload(
      req.userId!,
      isAdmin,
      req.params.id,
      req.params.slot,
    );

    if (resolved.templateFilePath) {
      setContractDownloadHeaders(res, resolved.attachment.fileName);
      const stream = fs.createReadStream(resolved.templateFilePath);
      stream.on('error', (err) => {
        console.error('[demands] contract template stream error:', err.message);
        if (!res.headersSent) {
          res.status(500).json({ error: '合同附件读取失败' });
        }
      });
      stream.pipe(res);
      return;
    }

    if (resolved.uploadFileName) {
      const store = getObjectStore();
      const obj = await store.get(resolved.uploadFileName);
      if (obj) {
        setContractDownloadHeaders(res, resolved.attachment.fileName);
        (obj.stream as unknown as { pipe: (dst: unknown) => void }).pipe(res);
        return;
      }
      const legacy = await File.findByFileName(resolved.uploadFileName);
      if (legacy && legacy.data && legacy.data.length > 0) {
        setContractDownloadHeaders(res, resolved.attachment.fileName);
        res.send(legacy.data);
        return;
      }
    }

    res.status(404).json({ error: '合同文件实体不存在或已被清理', code: 'CONTRACT_FILE_MISSING' });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/:id', auth, async (req: Request, res: Response) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const [demand, pointId] = await Promise.all([
      getPublicDemandById(req.userId!, req.params.id, isAdmin),
      isRicePayoutConfigured() ? resolveKnownPointId().catch(() => null) : Promise.resolve(null),
    ]);
    res.json({
      demand,
      riceMode: isRicePayoutConfigured(),
      semiUrls: buildSemiJumpUrls(pointId),
    });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/claim', auth, async (req: Request, res: Response) => {
  try {
    const { cooperationContract, agencyContract } = req.body || {};
    const demand = await claimEnterpriseDemand(req.userId!, req.params.id, {
      cooperationContract,
      agencyContract,
    });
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
