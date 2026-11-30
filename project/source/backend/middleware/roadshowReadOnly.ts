import { Request, Response, NextFunction } from 'express';

const GUEST_HEADER = 'x-gongrang-guest';

/**
 * Roadshow guest sessions send `X-Gongrang-Guest: 1`. Allow reads; refuse
 * claim/create/submit mutations so a demo JWT cannot write by hitting the API
 * directly. Formal password login does not send the header.
 */
export default function roadshowReadOnly(
  req: Request,
  res: Response,
  next: NextFunction,
): void | Response {
  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next();
  }

  if (String(req.header(GUEST_HEADER) || '') === '1') {
    return res.status(403).json({
      error: '游客仅可浏览。认领任务、发布需求、提交成果请先正式登录。',
      code: 'GUEST_READ_ONLY',
    });
  }

  return next();
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
module.exports = exports['default'];
Object.assign(module.exports, exports);
