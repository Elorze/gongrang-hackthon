// Cover-style optical framing. Portrait rotates the artwork's long axis upright;
// never stretch the canvas or multiply distance by inverse portrait aspect.
export const introDistance=aspect=>aspect<.8?1120:850;
