import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Bookmark, FileText, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { supabase } from '../../utils/supabase.js';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const accountButtonRef = useRef(null);
  const location = useLocation();
  const { session, loading, profile } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [authError, setAuthError] = useState('');
  useEffect(() => {
    if (!accountOpen) return;
    function closeOnOutside(event) {
      if (!accountRef.current?.contains(event.target)) setAccountOpen(false);
    }
    document.addEventListener('pointerdown', closeOnOutside);
    return () => document.removeEventListener('pointerdown', closeOnOutside);
  }, [accountOpen]);
  async function handleSignOut() {
    setSigningOut(true);
    setAuthError('');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      closeMenu();
      setAccountOpen(false);
    } catch {
      setAuthError('Chưa thể đăng xuất. Vui lòng thử lại.');
    } finally { setSigningOut(false); }
  }
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape') {
        if (accountOpen) {
          setAccountOpen(false);
          accountButtonRef.current?.focus();
        } else if (menuOpen) {
          setMenuOpen(false);
          event.currentTarget.querySelector('.menu-toggle')?.focus();
        }
      }
    }}>
      <NavLink className="brand" to="/#hero" onClick={() => { closeMenu(); if (location.pathname === '/') window.scrollTo({ top: 0 }); }} aria-label="LearnSpace — Trang chủ">
        <img className="brand-logo" src="/logo.png" alt="LearnSpace" width="2160" height="720" />
      </NavLink>
      <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="primary-navigation" aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'} onClick={() => setMenuOpen(!menuOpen)}>
        <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
      </button>
      <nav id="primary-navigation" className={menuOpen ? 'primary-nav is-open' : 'primary-nav'} aria-label="Điều hướng chính">
        <NavLink to="/" end onClick={closeMenu}>Trang chủ</NavLink>
        <NavLink to="/about" onClick={closeMenu}>Giới thiệu</NavLink>
        <NavLink to="/topics" onClick={closeMenu}>Chủ đề</NavLink>
        <NavLink to="/courses" onClick={closeMenu}>Thư viện</NavLink>
        <NavLink to="/saved" onClick={closeMenu}>Đã lưu</NavLink>
        <NavLink to="/contribute" onClick={closeMenu}>Đóng góp</NavLink>
        {session?.user.app_metadata?.learnspace_role === 'admin' && <NavLink to="/moderation" onClick={closeMenu}>Kiểm duyệt</NavLink>}
      </nav>
      {session ? <div className="header-account" ref={accountRef}>
        {profile?.display_name?.trim() && <span className="account-short-name" title={profile.display_name}>{profile.display_name.trim().split(/\s+/).slice(-2).join(' ')}</span>}
        <button ref={accountButtonRef} className="account-toggle" type="button" aria-label="Tài khoản" aria-expanded={accountOpen} aria-controls="account-panel" onClick={() => setAccountOpen((open) => !open)}>
          <UserRound size={23} aria-hidden="true" />
        </button>
        {accountOpen && <div className="account-panel" id="account-panel">
          <div className="account-identity">
            <strong>{profile?.display_name || 'Tài khoản LearnSpace'}</strong>
            <span>{session.user.email}</span>
          </div>
          <div className="account-links">
            <NavLink to="/saved" onClick={() => setAccountOpen(false)}><Bookmark size={18} aria-hidden="true" /> Tài liệu đã lưu</NavLink>
            <NavLink to="/my-contributions" onClick={() => setAccountOpen(false)}><FileText size={18} aria-hidden="true" /> Tài liệu đã gửi</NavLink>
          </div>
          <div className="account-actions">
            <button type="button" disabled={signingOut} onClick={handleSignOut}><LogOut size={18} aria-hidden="true" /> {signingOut ? 'Đang thoát…' : 'Đăng xuất'}</button>
            {authError && <p role="alert">{authError}</p>}
          </div>
        </div>}
      </div> : <NavLink className="login-button" to="/auth/login" onClick={closeMenu}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.6" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <span>{loading ? 'Đang tải…' : 'Đăng nhập'}</span>
      </NavLink>}
    </header>
  );
}
