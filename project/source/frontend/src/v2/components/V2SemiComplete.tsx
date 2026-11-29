import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from '../../utils/axiosConfig';
import { useAuth } from '../../context/AuthContext';
import { safeNextPath } from '../utils/safeNextPath';

export default function V2SemiComplete() {
  const fired = useRef(false);
  const [failed, setFailed] = useState(false);
  const [review, setReview] = useState<{ label: string; next: string } | null>(null);
  const { signInWithToken } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;

    const code = searchParams.get('code') || '';
    const nextHint = safeNextPath(searchParams.get('next')) || '/v2';

    const finish = (token: string, nextPath: string, intent?: string) => {
      signInWithToken(token);
      if (intent === 'garden-reply' || intent === 'garden-claim') {
        setReview({
          label: intent === 'garden-reply' ? '回复 · 阳台种植' : '认领 · 阳台种植',
          next: nextPath,
        });
        return;
      }
      navigate(nextPath, { replace: true });
    };

    // OAuth2+PKCE completion (preferred): one-time code in the query string.
    if (code) {
      axios.post('/api/auth/semi/exchange', { code }, { withCredentials: true })
        .then((res) => {
          const token = (res.data as { token?: string })?.token;
          const next = safeNextPath((res.data as { next?: string })?.next) || nextHint;
          if (!token) throw new Error('Invalid completion');
          finish(token, next);
        })
        .catch(() => setFailed(true));
      return;
    }

    // Legacy HMAC bridge completion (cookie + empty exchange).
    axios.post('/api/auth/semi/exchange', {}, { withCredentials: true })
      .then((res) => {
        const { token, next, intent } = res.data as { token?: string; next?: string; intent?: string };
        if (!token || !next || (next !== '/v2' && !/^\/v2\/pods\/[a-f0-9]{24}$/.test(next))) {
          throw new Error('Invalid completion');
        }
        finish(token, next, intent);
      })
      .catch(() => setFailed(true));
  }, [searchParams, signInWithToken, navigate]);

  if (review) {
    return (
      <main>
        <h1>{review.label}</h1>
        <p>这是你在公开演示中选择的操作。没有发送回复或认领任务。演示话题不是空间内的真实讨论。</p>
        <button type="button" onClick={() => navigate(review.next, { replace: true })}>进入社区</button>
      </main>
    );
  }
  return (
    <main>
      <h1>{failed ? '登录未完成，请从 Semi 登录入口重试' : '正在进入共壤社区…'}</h1>
      <p>不需要再次注册。空间与私密内容仍按原生成员权限开放。</p>
    </main>
  );
}
