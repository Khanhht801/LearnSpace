import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { supabase } from '../../utils/supabase.js';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { session, loading, profile } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [authError, setAuthError] = useState('');
  async function handleSignOut() {
    setSigningOut(true);
    setAuthError('');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      closeMenu();
    } catch {
      setAuthError('Chưa thể đăng xuất. Vui lòng thử lại.');
    } finally { setSigningOut(false); }
  }
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        event.currentTarget.querySelector('.menu-toggle')?.focus();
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
      {session ? <div className="header-account">
        <span className="header-account-name" title={profile?.display_name || session.user.email}>{profile?.display_name || 'Đã đăng nhập'}</span>
        <button className="login-button" type="button" disabled={signingOut} onClick={handleSignOut}>{signingOut ? 'Đang thoát…' : 'Đăng xuất'}</button>
        {authError && <span role="alert">{authError}</span>}
      </div> : <NavLink className="login-button" to="/auth/login" onClick={closeMenu}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.6" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <span>{loading ? 'Đang tải…' : 'Đăng nhập'}</span>
      </NavLink>}
    </header>
  );
}
