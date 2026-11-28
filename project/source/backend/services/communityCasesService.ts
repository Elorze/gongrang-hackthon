import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export const communityCaseAssets: Record<string, { mime: string; sha256: string }> = {
  'stanley-guava-copy.txt': { mime: 'text/plain; charset=utf-8', sha256: '38dae54fe9a0c13e5b078e8d954b894b1b1a2a08186efade4db1d432259ed207' },
  'gamma-guava-api.png': { mime: 'image/png', sha256: 'ae5aea230bdcce3d4d0d1ab6fa4ffecb1c7ca247add08c5fa8836eac3e5f6de4' },
  'gamma-guava-revision.png': { mime: 'image/png', sha256: '2b9b1ccf52ad5de4fc98889af4b5c193834b70aa4f68f611eb5946672a7b6628' },
  'hypit-guava-15s.mp4': { mime: 'video/mp4', sha256: '83a6729ea8c33e9c647daf30cac248d582e0c3cf28f361c631af5857eb36eb21' },
  'hypit-guava-poster.jpg': { mime: 'image/jpeg', sha256: 'b06635d8a64e2bb77d1ee98b6e5f5fdea76fe8867b7a01f28f37349c094d164c' },
  'gamma-guava-revision-384.webp': { mime: 'image/webp', sha256: '0bd5ce173190c306c682f0ef0a460bcb15625e33ca698bcedf385f4228cd1f23' },
  'gamma-guava-revision-768.webp': { mime: 'image/webp', sha256: '776807039cdd4a3a484d7bc216032a6e08ca1b3060e2a05251b5326f0cd67c97' },
};

// No static mount, no directory fallback. Resolve only fixed filenames, reject
// symlink parents and open the leaf without following links. Verify bytes before
// sending so a replaced file cannot turn this reader into a private-file oracle.
export function readCommunityCaseAsset(file: string): Buffer | null {
  if (!Object.prototype.hasOwnProperty.call(communityCaseAssets, file)) return null;
  return readApprovedFile(path.join(communityCasesRoot, 'assets', file), communityCaseAssets[file].sha256);
}
function readApprovedFile(leaf: string, sha256: string): Buffer | null {
  for (let dir = path.dirname(leaf); ; dir = path.dirname(dir)) {
    if (fs.lstatSync(dir).isSymbolicLink()) return null;
    if (dir === path.dirname(dir)) break;
  }
  const fd = fs.openSync(leaf, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW);
  try {
    if (!fs.fstatSync(fd).isFile()) return null;
    const bytes = fs.readFileSync(fd);
    if (crypto.createHash('sha256').update(bytes).digest('hex') !== sha256) return null;
    return bytes;
  } finally { fs.closeSync(fd); }
}

// Same module-relative layout in source and the self-contained release.
export const communityCasesRoot = path.resolve(__dirname, '../public/data/community-cases');
export function readCommunityCases() {
  const bytes = readApprovedFile(path.join(communityCasesRoot, 'public-cases.json'), '435f14f5ec00b065b4bc7f637ccb63bc7abf49c72b0bd84e0a57ab033c081427');
  if (!bytes) throw new Error('Approved case data unavailable');
  const data = JSON.parse(bytes.toString('utf8'));
  return { ...data, cases: data.cases.map((item: any) => ({ ...item, nativeContextRef: null, nativeTaskRef: null })) };
}
