'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { CONFIG } from '@/lib/config';
import { NAV, TOP_LINKS } from '@/lib/helpers';

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [first, ...rest] = CONFIG.brand.split(' ');

  return (
    <>
      <a className="visually-hidden-focusable btn btn-light" href="#content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="container-fluid d-flex align-items-center gap-3">
          <Link className="brand me-auto" href="/">
            <i aria-hidden="true" />
            <span>
              {first}
              <small>{rest.join(' ')}</small>
            </span>
          </Link>
          <nav className="top-links d-none d-xl-flex me-auto" aria-label="Main">
            {TOP_LINKS.map(([href, label]) => (
              <Link
                key={href}
                className={pathname === href ? 'active' : ''}
                href={href}
              >
                {label}
              </Link>
            ))}
          </nav>
          <Link className="login-link d-none d-sm-flex" href="/login">
            Member login <b aria-hidden="true">→</b>
          </Link>
          <button
            className="menu-btn"
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            ☰
          </button>
        </div>
      </header>

      {menuOpen && (
        <div
          className="offcanvas-backdrop-react"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <div
        className={`offcanvas offcanvas-end ${menuOpen ? 'show' : ''}`}
        tabIndex={-1}
        aria-label="Menu"
        style={{ visibility: menuOpen ? 'visible' : 'hidden' }}
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title">Menu</h5>
          <button
            type="button"
            className="btn-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close"
          />
        </div>
        <div className="offcanvas-body">
          <ul className="navbar-nav">
            {NAV.map(([href, label]) => (
              <li className="nav-item" key={href}>
                <Link
                  className={`nav-link ${pathname === href ? 'active' : ''}`}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            className="btn btn-accent mt-3"
            href="/register"
            onClick={() => setMenuOpen(false)}
          >
            Join Now
          </Link>
        </div>
      </div>
    </>
  );
}
