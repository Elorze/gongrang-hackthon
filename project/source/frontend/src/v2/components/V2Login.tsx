import React, { useEffect, useId, useState } from 'react';
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import V2OAuthButtons from './V2OAuthButtons';
import V2AuthBrand from './V2AuthBrand';
import { pathOfLocation, safeNextPath } from '../utils/safeNextPath';
import { forgetInviteOAuthStart } from '../utils/pendingInvite';
import V2AuthNotice from './V2AuthNotice';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { trackPublic } from '../utils/usageEvents';
import { StickerBadge } from '../community/StickerDecor';
import {
  DEMO_GUEST_EMAIL,
  DEMO_GUEST_PASSWORD,
  DEMO_MEMBER_EMAIL,
  DEMO_MEMBER_PASSWORD,
  enterDemoGuestSession,
  markRealLoginSession,
} from '../utils/demoGuest';
import { notifyDemoGuestChanged } from '../hooks/useDemoGuest';

interface LocationState {
  from?: { pathname?: string; search?: string; hash?: string };
}

// Error codes the backend OAuth callback can bounce back with (as
// ?oauthError=). Anything unlisted falls through to the generic line.
const OAUTH_ERROR_KEYS: Record<string, string> = {
  invitation_required: 'auth.login.oauthErrors.invitationRequired',
  invitation_invalid: 'auth.login.oauthErrors.invitationInvalid',
  email_unverified: 'auth.login.oauthErrors.emailUnverified',
  provider_denied: 'auth.login.oauthErrors.providerDenied',
  state_invalid: 'auth.login.oauthErrors.stateInvalid',
  exchange_failed: 'auth.login.oauthErrors.exchangeFailed',
  provider_error: 'auth.login.oauthErrors.providerError',
  bot_account: 'auth.login.oauthErrors.botAccount',
  team_only: 'auth.login.oauthErrors.teamOnly',
};

const V2Login: React.FC = () => {
  const { login, error: authError, loading, isAuthenticated } = useAuth();
  const { t } = useTranslation();
  useDocumentTitle('pageTitle.login');
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const passwordId = useId();

  // Where to land after sign-in, the same for password and OAuth: ?next= (the
  // invite redirect), else the page ProtectedRoute sent them from, with its
  // query and hash. A deep link like /v2/agents/byo?mode=hosted (the
  // re-engagement email's one link) used to lose its query on the password
  // path and everything on the OAuth path. Same-origin paths only.
  const destination = safeNextPath(new URLSearchParams(location.search).get('next'))
    || pathOfLocation((location.state as LocationState | null)?.from);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      markRealLoginSession();
      notifyDemoGuestChanged();
      navigate(destination || '/v2/home', { replace: true });
    } catch (err) {
      const e1 = err as { response?: { data?: { error?: string; msg?: string } }; message?: string };
      setLocalError(e1.response?.data?.error || e1.response?.data?.msg || e1.message || t('auth.login.errors.failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuestEnter = async () => {
    setLocalError(null);
    setSubmitting(true);
    try {
      await login(DEMO_GUEST_EMAIL, DEMO_GUEST_PASSWORD);
      enterDemoGuestSession();
      notifyDemoGuestChanged();
      navigate(destination || '/v2/home', { replace: true });
    } catch (err) {
      const e1 = err as { response?: { data?: { error?: string; msg?: string } }; message?: string };
      setLocalError(e1.response?.data?.error || e1.response?.data?.msg || e1.message || '游客进入失败，请稍后再试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoMemberEnter = async () => {
    setLocalError(null);
    setSubmitting(true);
    try {
      await login(DEMO_MEMBER_EMAIL, DEMO_MEMBER_PASSWORD);
      markRealLoginSession();
      notifyDemoGuestChanged();
      navigate(destination || '/v2/home', { replace: true });
    } catch (err) {
      const e1 = err as { response?: { data?: { error?: string; msg?: string } }; message?: string };
      setLocalError(e1.response?.data?.error || e1.response?.data?.msg || e1.message || '演示成员登录失败，请稍后再试');
    } finally {
      setSubmitting(false);
    }
  };

  const params = new URLSearchParams(location.search);
  const oauthErrorCode = params.get('oauthError');
  const oauthError = oauthErrorCode
    ? t(OAUTH_ERROR_KEYS[oauthErrorCode] || OAUTH_ERROR_KEYS.provider_error)
    : null;

  // D286 Q1: why a provider sign-in bounced, as a fixed reason.
  useEffect(() => {
    if (!oauthErrorCode) return;
    trackPublic('register-error', oauthErrorCode === 'provider_denied' ? 'oauth-denied'
      : (oauthErrorCode.startsWith('invitation_') ? 'invite-required' : 'other'));
  }, [oauthErrorCode]);

  useEffect(() => {
    // Provider-side failures redirect here without reaching V2OAuthComplete.
    // Keep the invite for a retry, but make sure a later ordinary login cannot
    // be mistaken for the failed invite-bearing signup.
    if (oauthErrorCode) forgetInviteOAuthStart();
  }, [oauthErrorCode]);

  // Silent guest login / concurrent auth can finish while this card is mounted.
  // Bounce into the app instead of leaving a signed-in person on the form.
  // Keep this after every hook so we never change hook order between renders.
  if (!loading && isAuthenticated) {
    return <Navigate to={destination || '/v2/home'} replace />;
  }

  const errorMessage = localError || authError || oauthError;

  // Only a failed password sign-in marks the fields; a provider error is about
  // the provider, not what was typed.
  const fieldsBad = Boolean(localError) || undefined;

  // Order follows the d215 signin frame: providers, "or", the email form, then
  // one line to sign up. Errors sit at the top, under the title.
  return (
    <div className="v2-login">
      <div className="v2-login__stage">
        <StickerBadge
          name="sprout-countryside"
          width={86}
          rotate={8}
          className="sym-login-sticker sym-login-sticker--tr"
          title="在乡村长出来"
        />
        <StickerBadge
          name="starburst"
          width={42}
          rotate={-14}
          className="sym-login-sticker sym-login-sticker--star"
        />
        <StickerBadge
          name="mycelium-net"
          width={82}
          rotate={-7}
          className="sym-login-sticker sym-login-sticker--bl"
          title="菌丝网络"
        />
        <form className="v2-login__card v2-login__card--stack" onSubmit={handleSubmit}>
        <V2AuthBrand />
        <h1 className="v2-login__title">{t('auth.login.title')}</h1>

        {errorMessage && (
          <V2AuthNotice>{errorMessage}</V2AuthNotice>
        )}

        <V2OAuthButtons next={destination || undefined} separator="after" />

        <label className="v2-login__field">
          <span className="v2-login__label">{t('auth.fields.email')}</span>
          <input
            className="v2-login__input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={fieldsBad}
            required
          />
        </label>

        {/* Not a <label> wrapper: the row holds a link, and a link inside a
            label would also focus the field. */}
        <div className="v2-login__field">
          <div className="v2-login__label-row">
            <label className="v2-login__label" htmlFor={passwordId}>{t('auth.fields.password')}</label>
            <Link to="/v2/forgot-password" className="v2-login__link">{t('auth.login.forgotPassword')}</Link>
          </div>
          <input
            id={passwordId}
            className="v2-login__input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={fieldsBad}
            required
          />
        </div>

        <button
          type="submit"
          className="v2-login__submit"
          disabled={submitting || loading}
        >
          {submitting ? t('auth.login.signingIn') : t('auth.login.submit')}
        </button>

        <button
          type="button"
          className="v2-login__submit v2-login__submit--ghost"
          disabled={submitting || loading}
          onClick={() => { void handleDemoMemberEnter(); }}
          data-testid="demo-member-enter"
        >
          演示成员一键登录
        </button>

        <button
          type="button"
          className="v2-login__submit v2-login__submit--ghost"
          disabled={submitting || loading}
          onClick={() => { void handleGuestEnter(); }}
          data-testid="demo-guest-enter"
        >
          游客进入演示
        </button>

        <p className="v2-login__hint" style={{ marginTop: 4 }}>
          路演演示可点「演示成员一键登录」；游客无需账号，仅可浏览全部页面，认领任务 / 发布 / 提交需正式登录。
        </p>

        <p className="v2-login__alt">
          {t('auth.login.newToCommonly')}
          {' '}
          <Link to="/v2/register" className="v2-login__link">{t('auth.login.createAccount')}</Link>
        </p>
      </form>
      </div>
    </div>
  );
};

export default V2Login;
