import express from 'express';
import { readCommunityCases, readCommunityCaseAsset, communityCaseAssets } from '../services/communityCasesService';
const router = express.Router();
router.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; sandbox");
  res.set('Cache-Control', 'public, max-age=0, must-revalidate');
  // All public identifiers are literal ASCII; reject encoded or compound paths
  // before Express parameter decoding (including malformed percent escapes).
  const rawPath = req.url.split('?')[0];
  if (rawPath !== '/' && !/^\/assets\/[a-z0-9-]+\.(txt|png|jpg|mp4|webp)$/.test(rawPath)) {
    res.status(404).json({ error: 'Not found' }); return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.set('Allow', 'GET, HEAD').status(405).json({ error: 'Read only' }); return;
  }
  next();
});
router.get('/', (_req, res) => {
  try { res.json(readCommunityCases()); }
  catch { res.status(503).json({ error: 'Approved case data unavailable' }); }
});
router.get('/assets/:file', (req, res) => {
  let bytes: Buffer | null;
  try { bytes = readCommunityCaseAsset(req.params.file); } catch { bytes = null; }
  if (!bytes) { res.status(404).json({ error: 'Not found' }); return; }
  const file = req.params.file;
  res.set('Content-Type', communityCaseAssets[file].mime);
  res.set('Content-Length', String(bytes.length));
  res.set('Accept-Ranges', 'bytes');
  if (req.query.download === '1') res.set('Content-Disposition', `attachment; filename="${file}"`);
  // RFC Range applies to GET, not HEAD. Single-range only; malformed and
  // multipart requests are refused explicitly rather than silently full-read.
  if (req.method === 'GET' && req.headers.range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    let start = 0; let end = bytes.length - 1; let valid = !!match;
    if (match && (match[1] || match[2])) {
      if (!match[1]) {
        const suffix = Number(match[2]);
        valid = Number.isSafeInteger(suffix) && suffix > 0;
        start = Math.max(0, bytes.length - suffix);
      } else {
        start = Number(match[1]); end = match[2] ? Number(match[2]) : end;
        valid = Number.isSafeInteger(start) && Number.isSafeInteger(end) && start <= end && start < bytes.length;
        end = Math.min(end, bytes.length - 1);
      }
    } else valid = false;
    if (!valid) { res.status(416).set('Content-Range', `bytes */${bytes.length}`).set('Content-Length', '0').end(); return; }
    res.status(206).set('Content-Range', `bytes ${start}-${end}/${bytes.length}`).set('Content-Length', String(end - start + 1)).end(bytes.subarray(start, end + 1));
    return;
  }
  if (req.method === 'HEAD') res.end(); else res.end(bytes);
});
export = router;
