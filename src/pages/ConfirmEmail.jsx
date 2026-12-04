import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../utils/supabase.js';
import { confirmationErrorKind, confirmSignup } from '../lib/auth.js';
import '../auth.css';

export default function ConfirmEmail() {
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token_hash'));
  const [status, setStatus] = useState(token ? 'busy' : 'invalid');
  const [attempt, setAttempt] = useState(0);
  const pending = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) return;
    let active = true;
    if (!pending.current) pending.current = confirmSignup(supabase, token);
    pending.current.then(({ data, error }) => {
      if (!active) return;
      if (error) {
        if (confirmationErrorKind(error) === 'invalid') {
          window.history.replaceState(window.history.state, '', window.location.pathname);
          setStatus('invalid');
        } else {
          setStatus('error');
        }
        return;
      }
      window.history.replaceState(window.history.state, '', window.location.pathname);
      if (data?.session) navigate('/', { replace: true });
      else setStatus('no_session');
    }).catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, [token, navigate, attempt]);

  return <section className="auth-page auth-confirm-page" aria-labelledby="confirm-title">
    <div className="auth-panel">
      <p className="eyebrow">LEARNSPACE</p>
      <h1 id="confirm-title">{status === 'no_session' ? 'Email đã được xác nhận' : 'Xác nhận email'}</h1>
      {status === 'busy' && <p className="auth-description" role="status">Đang xác nhận email và đăng nhập…</p>}
      {status === 'no_session' && <div role="status">
        <p className="auth-description">Email đã được xác nhận nhưng chưa tạo được phiên đăng nhập. Vui lòng đăng nhập để tiếp tục.</p>
        <Link className="button-link auth-submit" to="/auth/login">Đăng nhập</Link>
      </div>}
      {status === 'invalid' && <>
        <p className="auth-notice" role="alert">Liên kết không còn hiệu lực hoặc đã được sử dụng. Nếu bạn đã xác nhận, hãy đăng nhập; nếu chưa, hãy thử đăng ký lại.</p>
        <Link className="button-link auth-submit" to="/auth/login">Đăng nhập</Link>
      </>}
      {status === 'error' && <>
        <p className="auth-notice" role="alert">Chưa thể xác nhận email. Vui lòng kiểm tra kết nối và thử lại.</p>
        <button className="auth-submit" type="button" onClick={() => { pending.current = null; setStatus('busy'); setAttempt((value) => value + 1); }}>Thử lại</button>
      </>}
    </div>
  </section>;
}
