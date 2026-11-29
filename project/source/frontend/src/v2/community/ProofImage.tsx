import React, { useEffect, useState } from 'react';
import { normalizeUploadUrl } from '../../utils/apiBaseUrl';
import { getSignedAttachmentUrl } from '../../utils/signedAttachmentUrl';

export function useResolvedProofUrl(src: string | null | undefined): string {
  const [resolved, setResolved] = useState<string>(() => {
    if (!src) return '';
    return normalizeUploadUrl(src) || src;
  });

  useEffect(() => {
    let active = true;
    if (!src) {
      setResolved('');
      return;
    }
    const fallback = normalizeUploadUrl(src) || src;
    setResolved(fallback);

    if (src.includes('/api/uploads/')) {
      void getSignedAttachmentUrl(src).then((signed) => {
        if (active && signed) {
          setResolved(signed);
        }
      });
    }

    return () => {
      active = false;
    };
  }, [src]);

  return resolved;
}

interface ProofImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
}

export const ProofImage: React.FC<ProofImageProps> = ({ src, alt, ...rest }) => {
  const resolved = useResolvedProofUrl(src);
  return <img src={resolved} alt={alt || '交付截图'} {...rest} />;
};

export default ProofImage;
