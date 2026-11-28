import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../utils/axiosConfig';
import { useAuth } from '../../context/AuthContext';

export default function V2SemiComplete() {
  const fired = useRef(false);
  const [failed, setFailed] = useState(false);
  const [review,setReview] = useState<{label:string;next:string} | null>(null);
  const { signInWithToken } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    axios.post('/api/auth/semi/exchange', {}, { withCredentials: true }).then(res => {
      const { token, next } = res.data as { token?: string; next?: string };
      if (!token || !next || (next !== '/v2' && !/^\/v2\/pods\/[a-f0-9]{24}$/.test(next))) throw new Error('Invalid completion');
      signInWithToken(token);
      const intent = res.data.intent;
      if (intent === 'garden-reply' || intent === 'garden-claim') {
        setReview({label:intent === 'garden-reply' ? '回复 · 阳台种植' : '认领 · 阳台种植', next});
        return;
      }
      navigate(next, { replace: true });
    }).catch(() => setFailed(true));
  }, [signInWithToken, navigate]);
  if (review) return <main><h1>{review.label}</h1><p>这是你在公开演示中选择的操作。没有发送回复或认领任务。演示话题不是空间内的真实讨论。</p><button onClick={()=>navigate(review.next,{replace:true})}>进入社区</button></main>;
  return <main><h1>{failed ? '登录未完成，请从 Semi 登录入口重试' : '正在进入共壤社区…'}</h1><p>不需要再次注册。空间与私密内容仍按原生成员权限开放。</p></main>;
}
