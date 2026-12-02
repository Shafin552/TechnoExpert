import './style.css';
import './extra.css';
import './premium.css';
import './admin.css';
import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

function normalizeUrl(value = '') {
  const url = String(value || '').trim();
  if (!url || url === '#') return '';
  if (/^(https?:\/\/|mailto:|tel:|#)/i.test(url) || /^\/(?!\/)/.test(url)) return url;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*|\?\S*|#\S*)?$/i.test(url)) return `https://${url}`;
  return '';
}
function safeUrl(value = '') { return normalizeUrl(value) || '#'; }
const externalLink = url => /^https?:/i.test(String(url || '')) ? { target: '_blank', rel: 'noopener noreferrer' } : {};

function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const range = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(range > 0 ? Math.min(100, Math.round(window.scrollY / range * 100)) : 0);
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update) };
  }, []);
  return <div className="react-scroll-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>;
}

function PointerMotion() {
  const cursor = useRef(null), trail = useRef([]);
  useEffect(() => {
    const finePointer = window.matchMedia('(pointer:fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;
    let x = -100, y = -100, smoothX = -100, smoothY = -100, frame = 0, visible = false;
    const trailX = [-100, -100, -100], trailY = [-100, -100, -100];
    const root = document.documentElement;
    const tick = () => {
      smoothX += (x - smoothX) * .16; smoothY += (y - smoothY) * .16;
      if (cursor.current) cursor.current.style.transform = `translate3d(${smoothX}px,${smoothY}px,0)`;
      let stillChasing = Math.abs(x - smoothX) > .25 || Math.abs(y - smoothY) > .25;
      trailX.forEach((_, index) => {
        const leadX = index ? trailX[index - 1] : smoothX, leadY = index ? trailY[index - 1] : smoothY;
        trailX[index] += (leadX - trailX[index]) * (.34 - index * .06); trailY[index] += (leadY - trailY[index]) * (.34 - index * .06);
        const bead = trail.current[index]; if (bead) bead.style.transform = `translate3d(${trailX[index]}px,${trailY[index]}px,0)`;
        if (Math.abs(leadX - trailX[index]) > .25 || Math.abs(leadY - trailY[index]) > .25) stillChasing = true;
      });
      if (stillChasing) frame = requestAnimationFrame(tick); else frame = 0;
    };
    const move = event => {
      x = event.clientX; y = event.clientY;
      if (!visible) { visible = true; root.classList.add('pointer-motion-active') }
      const interactive = event.target instanceof Element && event.target.closest('a,button,summary,input,textarea,select,[role="button"]');
      root.classList.toggle('pointer-hover', Boolean(interactive));
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const down = () => root.classList.add('pointer-pressed');
    const up = () => root.classList.remove('pointer-pressed');
    const leave = () => { visible = false; root.classList.remove('pointer-motion-active', 'pointer-hover', 'pointer-pressed') };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('blur', leave); document.documentElement.removeEventListener('pointerleave', leave); root.classList.remove('pointer-motion-active', 'pointer-hover', 'pointer-pressed') };
  }, []);
  return <div className="pointer-motion" aria-hidden="true">{[0, 1, 2].map(index => <i className={`pointer-trail pointer-trail-${index + 1}`} key={index} ref={node => trail.current[index] = node} />)}<span className="pointer-cursor" ref={cursor}><span className="pointer-cursor-shell" /></span></div>;
}

const NAV_ICONS = {
  code: '<path d="M9 8 4.5 12 9 16"/><path d="m15 8 4.5 4L15 16"/><path class="ni-slide" d="m13.2 6.4-2.4 11.2"/>',
  cap: '<path d="m3 9.6 9-4.2 9 4.2-9 4.2-9-4.2Z"/><path d="M6.8 11.4v4.1c0 1.7 2.5 2.8 5.2 2.8s5.2-1.1 5.2-2.8v-4.1"/><path class="ni-slide" d="M21 9.6v4.8"/>',
  lesson: '<circle cx="12" cy="12" r="8.6"/><path class="ni-play" d="M10.2 8.6 15.6 12l-5.4 3.4Z"/>',
  bubble: '<path d="M4 7.2A2.7 2.7 0 0 1 6.7 4.5h10.6A2.7 2.7 0 0 1 20 7.2v6.6a2.7 2.7 0 0 1-2.7 2.7H10l-5.2 4v-4.4A2.7 2.7 0 0 1 4 13.8Z"/><circle class="ni-blink" cx="9" cy="10.5" r=".85" fill="currentColor" stroke="none"/><circle class="ni-blink ni-d2" cx="12" cy="10.5" r=".85" fill="currentColor" stroke="none"/><circle class="ni-blink ni-d3" cx="15" cy="10.5" r=".85" fill="currentColor" stroke="none"/>',
  server: '<rect x="4" y="4.2" width="16" height="6.4" rx="2"/><rect x="4" y="13.4" width="16" height="6.4" rx="2"/><circle class="ni-blink" cx="7.6" cy="7.4" r=".85" fill="currentColor" stroke="none"/><circle class="ni-blink ni-d2" cx="7.6" cy="16.6" r=".85" fill="currentColor" stroke="none"/><path class="ni-fade" d="M11 7.4h5.4M11 16.6h5.4"/>',
  cloud: '<path d="M7.4 18.4a3.9 3.9 0 0 1-.3-7.8 5.6 5.6 0 0 1 10.6-1.2 3.5 3.5 0 0 1 .5 7Z"/><path class="ni-fade" d="M9.4 15.4h5.4"/>',
  globe: '<circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8"/><ellipse class="ni-fade" cx="12" cy="12" rx="3.6" ry="8.4"/>',
  cart: '<path d="M2.8 4.2h2.3l2.3 10a1.7 1.7 0 0 0 1.7 1.3h8.1a1.7 1.7 0 0 0 1.7-1.3L20.8 8H6"/><circle class="ni-bounce" cx="9.6" cy="19.1" r="1.25"/><circle class="ni-bounce ni-d2" cx="17.4" cy="19.1" r="1.25"/>',
  store: '<path d="M4.2 9.6V19a1.2 1.2 0 0 0 1.2 1.2h13.2A1.2 1.2 0 0 0 19.8 19V9.6"/><path class="ni-pulse" d="M3 9.6 4.9 4.2h14.2L21 9.6Z"/><path d="M9.6 20.2v-4.8h4.8v4.8"/>',
  heart: '<path class="ni-pulse" d="M12 20.2c-1.7-1.2-7.2-4.7-7.2-9.2A4.1 4.1 0 0 1 12 8.2a4.1 4.1 0 0 1 7.2 2.8c0 4.5-5.5 8-7.2 9.2Z"/>',
  phone: '<rect x="7" y="3.2" width="10" height="17.6" rx="2.6"/><path d="M10.4 6h3.2"/><circle class="ni-blink" cx="12" cy="17.6" r="1" fill="currentColor" stroke="none"/>',
  megaphone: '<path d="M3.8 10.4v3.2a1.6 1.6 0 0 0 1.6 1.6H8l7.2 4.2V5.4L8 9.6H5.4a1.6 1.6 0 0 0-1.6 1.6Z"/><path class="ni-wave" d="M17.8 9.4a4.2 4.2 0 0 1 0 5.2"/><path class="ni-wave ni-d2" d="M20.4 6.8a7.6 7.6 0 0 1 0 10.4"/>',
  shield: '<path d="M12 3.4 19 6v5.4c0 4.4-3.1 7-7 9.2-3.9-2.2-7-4.8-7-9.2V6Z"/><path class="ni-draw" d="m8.8 11.8 2.3 2.4 4.4-4.7"/>',
  headset: '<path d="M4.4 13.8v-1.6a7.6 7.6 0 0 1 15.2 0v1.6"/><path d="M4.4 13.2h1.8a1.1 1.1 0 0 1 1.1 1.1v3.3a1.1 1.1 0 0 1-1.1 1.1H5.2a1.1 1.1 0 0 1-1.1-1.1Z"/><path d="M19.6 13.2h-1.8a1.1 1.1 0 0 0-1.1 1.1v3.3a1.1 1.1 0 0 0 1.1 1.1h1a1.1 1.1 0 0 0 1.1-1.1Z"/><path class="ni-blink" d="M16.7 20.6h-3.2"/>',
  newspaper: '<rect x="4" y="4.8" width="16" height="14.4" rx="2.2"/><path class="ni-fade" d="M7.6 9h5.6M7.6 12.6h8.8M7.6 16h6"/><circle cx="17" cy="9" r="1" fill="currentColor" stroke="none"/>',
  chart: '<path d="M4 19.6h16"/><path class="ni-bar" d="M7 19.6v-4.8"/><path class="ni-bar ni-b2" d="M12 19.6v-9"/><path class="ni-bar ni-b3" d="M17 19.6v-13.2"/>',
  gear: '<circle cx="12" cy="12" r="2.9"/><path class="ni-spin" d="M12 3.6v2.1M12 18.3v2.1M3.6 12h2.1M18.3 12h2.1M6.1 6.1l1.5 1.5M16.4 16.4l1.5 1.5M17.9 6.1l-1.5 1.5M7.6 16.4l-1.5 1.5"/>',
  spark: '<path class="ni-pulse" d="m10.6 3.4 1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4L4.6 9.4l4.4-1.6Z"/><path class="ni-blink ni-d2" d="m17.8 14.2.9 2.5 2.5.9-2.5.9-.9 2.5-.9-2.5-2.5-.9 2.5-.9Z"/>',
  receipt: '<path d="M6.2 3.6h11.6v16.8l-2.9-1.7-2.9 1.7-2.9-1.7-2.9 1.7Z"/><path class="ni-fade" d="M9 8h6M9 11.4h6M9 14.8h3.6"/>',
  coin: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6v8.8"/><path class="ni-fade" d="M14.3 9.4c-.6-.8-1.4-1.2-2.3-1.2-1.4 0-2.4.8-2.4 2 0 2.6 4.8 1.4 4.8 4 0 1.2-1 2-2.4 2-.9 0-1.7-.4-2.3-1.2"/>'
};
const NAV_ICON_RULES = [
  [/health|medic|hospital|clinic|pharma/, 'heart'],
  [/e-?learning|e-learning|lesson|course/, 'lesson'],
  [/educat|school|schoolbee|learn|academy|training/, 'cap'],
  [/news|media|portal|progotee/, 'newspaper'],
  [/sms|messag|communicat|barta/, 'bubble'],
  [/value added|\bvas\b|mobivas/, 'spark'],
  [/marketplace|leomart/, 'store'],
  [/\bpos\b|receipt|billing/, 'receipt'],
  [/commerce|ecommerce|retail|dokaniz|shop/, 'cart'],
  [/recharge|flexiload|wallet|fintech|payment|mobiload/, 'coin'],
  [/mobile|android|ios|\bapps?\b/, 'phone'],
  [/marketing|seo|campaign|brand|growth/, 'megaphone'],
  [/security|surveillance|cctv|protect/, 'shield'],
  [/call center|call centre|support|helpdesk|consult/, 'headset'],
  [/hosting|domain|network/, 'globe'],
  [/data cent|datacent|server/, 'server'],
  [/infrastructure|cloud/, 'cloud'],
  [/erp|enterprise|resource planning|bondhon|analytics|\bdata\b/, 'chart'],
  [/ites|automation|it enable/, 'gear'],
  [/web|develop|code|engineer/, 'code']
];
const NAV_ICON_FALLBACK = ['spark', 'gear', 'chart', 'bubble', 'server', 'globe', 'shield', 'code'];
function iconKeyForText(value = '') {
  const text = String(value).toLowerCase();
  const match = NAV_ICON_RULES.find(([pattern]) => pattern.test(text));
  let hash = 0;
  for (const char of text) hash = (hash * 33 + char.charCodeAt(0)) | 0;
  return match ? match[1] : NAV_ICON_FALLBACK[Math.abs(hash) % NAV_ICON_FALLBACK.length];
}
function iconSvg(key) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">${NAV_ICONS[key] || NAV_ICONS.spark}</svg>`;
}
function navIconSvg(item = {}) {
  return iconSvg(iconKeyForText(`${item.title || ''} ${item.tag || ''} ${item.category || ''} ${item.slug || ''}`));
}
/* Each card backdrop borrows the same topic keyword map as the nav icons. */
const CARD_AURA_PALETTE = {
  heart: ['#ff6b9d', '#ff8a3d'], cap: ['#4f8dff', '#8b5cf6'], lesson: ['#6aa3ff', '#0fc9a0'],
  newspaper: ['#8b5cf6', '#377dff'], bubble: ['#3fc8ff', '#4f8dff'], spark: ['#ffb02e', '#e5399b'],
  store: ['#e5399b', '#8b5cf6'], receipt: ['#377dff', '#0fc9a0'], cart: ['#ff8a3d', '#e5399b'],
  coin: ['#ffb02e', '#ff6b3d'], phone: ['#4f8dff', '#3fc8ff'], megaphone: ['#e5399b', '#ff8a3d'],
  shield: ['#0fc9a0', '#377dff'], headset: ['#4f8dff', '#8b5cf6'], globe: ['#3fc8ff', '#377dff'],
  server: ['#4f8dff', '#0fc9a0'], cloud: ['#3fc8ff', '#6a6cff'], chart: ['#377dff', '#8b5cf6'],
  gear: ['#6a6cff', '#3fc8ff'], code: ['#377dff', '#0fc9a0']
};
const CARD_AURA_SELECTOR = '.service-card,.resource-card,.product-card,.team-card,.job-card,.module-cards article,.product-content-card,.service-feature-card,.service-package-card,.service-quote,.location-card,.home-projects article,.package-grid article';
function cardAuraMarkup(card) {
  const title = (card.querySelector('h3, b')?.textContent || '').trim();
  const tag = (card.querySelector('.eyebrow, small')?.textContent || '').trim();
  const key = card.matches('.service-quote') ? 'bubble' : iconKeyForText(`${title} ${tag}`);
  const [a, b] = CARD_AURA_PALETTE[key] || CARD_AURA_PALETTE.spark;
  let hash = 0;
  for (const char of title) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return `<span class="card-aura" aria-hidden="true" style="--aura-a:${a};--aura-b:${b};--aura-delay:${(Math.abs(hash) % 7) * -1.7}s"><i class="aura-blob aura-blob-1"></i><i class="aura-blob aura-blob-2"></i><i class="aura-ring"></i><span class="aura-glyph">${iconSvg(key)}</span></span>`;
}
function setupCardAuras() {
  document.querySelectorAll(CARD_AURA_SELECTOR).forEach(card => {
    if (card.querySelector(':scope > .card-aura')) return;
    card.insertAdjacentHTML('afterbegin', cardAuraMarkup(card));
  });
}

function ReactNavItem({ label, url, onNavigate }) {
  const href = String(url || '').replace(/\/$/, '');
  const normalized = String(label || '').toLowerCase();
  const pathname = window.location.pathname.replace(/\/$/, '') || '/';
  const collection = href === '/services' || normalized.includes('service') ? 'services' : href === '/products' || normalized.includes('product') ? 'products' : null;
  const active = pathname === href || pathname.startsWith(href + '/');
  if (!collection) return <a className={active ? 'nav-link-active' : ''} href={safeUrl(url)} aria-current={active ? 'page' : undefined} onClick={onNavigate}>{label}</a>;
  const root = `/${collection}`;
  const records = (content[collection] || []).filter(item => item.status === 'published');
  return <details className={`nav-dropdown ${active ? 'nav-link-active' : ''}`}>
    <summary aria-current={active ? 'page' : undefined}>{label}<span aria-hidden="true" /></summary>
    <div className="nav-dropdown-menu">
      <div className="nav-mega-head">
        <div>
          <span className="eyebrow"><i />{collection === 'services' ? 'WHAT WE DO' : 'WHAT WE MAKE'}</span>
          <b>{label}</b>
        </div>
        <a className="nav-dropdown-all" href={root} onClick={onNavigate}>View all {collection} <b aria-hidden="true">↗</b></a>
      </div>
      <div className="nav-mega-grid">
        {records.length ? records.map((item, index) => {
          const eyebrow = item.tag || item.category || '';
          return <a className="nav-dropdown-card" key={item.id || item.slug || item.title} style={{ '--i': index }} href={`${root}/${encodeURIComponent(item.slug || slug(item.title))}`} onClick={onNavigate}>
            <span className="nav-card-icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: navIconSvg(item) }} />
            <span className="nav-dropdown-card-title">{item.title}<b aria-hidden="true">↗</b></span>
            {eyebrow && <small>{eyebrow}</small>}
          </a>;
        }) : <span className="nav-dropdown-empty">No published {collection} yet.</span>}
      </div>
    </div>
  </details>;
}

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);
  const defaults = [['About', '/about'], ['Services', '/services'], ['Products', '/products'], ['Resources', '/resources'], ['Career', '/career'], ['Contact', '/contact']];
  const links = apiReady ? siteNav.map(item => [item.label, item.url]) : defaults;
  const closeMenu = () => setMenuOpen(false);
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 12); window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); return () => window.removeEventListener('scroll', onScroll) }, []);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const closeOthers = (keep, dropFocus) => nav.querySelectorAll('details.nav-dropdown[open]').forEach(node => {
      if (node === keep) return;
      node.open = false;
      if (dropFocus && node.contains(document.activeElement) && document.activeElement instanceof HTMLElement) document.activeElement.blur();
    });
    const dropdownFor = target => target instanceof Element ? target.closest('details.nav-dropdown') : null;
    const onToggle = event => { const node = event.target; if (node instanceof HTMLDetailsElement && node.open) closeOthers(node, false) };
    const onFocusIn = event => { const node = dropdownFor(event.target); if (node) closeOthers(node, false) };
    const onPointerOver = event => { if (window.matchMedia('(max-width:900px)').matches) return; const node = dropdownFor(event.target); if (node) closeOthers(node, true) };
    const onKeyDown = event => { if (event.key !== 'Escape') return; const open = nav.querySelector('details.nav-dropdown[open]'); if (!open) return; open.open = false; open.querySelector('summary')?.focus() };
    const onPointerDown = event => { if (event.target instanceof Element && !nav.contains(event.target)) closeOthers(null, true) };
    nav.addEventListener('toggle', onToggle, true);
    nav.addEventListener('focusin', onFocusIn);
    nav.addEventListener('pointerover', onPointerOver);
    nav.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => { nav.removeEventListener('toggle', onToggle, true); nav.removeEventListener('focusin', onFocusIn); nav.removeEventListener('pointerover', onPointerOver); nav.removeEventListener('keydown', onKeyDown); document.removeEventListener('pointerdown', onPointerDown, true) };
  }, []);
  return <>
    <a className="skip-to-content" href="#page-content">Skip to content</a>
    <ScrollProgress />
    <header className={`nav react-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <a className="brand" href="/" aria-label="TECHNOEXPERT home"><span className="brand-mark">T<span>·</span></span><span>TECHNO<span className="brand-light">EXPERT</span></span></a>
      <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}><span aria-hidden="true">{menuOpen ? '×' : '☰'}</span><small>{menuOpen ? 'Close' : 'Menu'}</small></button>
      <nav ref={navRef} className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
        {links.map(([label, url]) => <ReactNavItem key={`${label}-${url}`} label={label} url={url} onNavigate={closeMenu} />)}
      </nav>
      <a href="/contact" className="button button-small">{siteSettings.nav_cta || 'Start a project'} <span aria-hidden="true">↗</span></a>
    </header>
  </>;
}

const SOCIAL_NETWORKS = [
  { key: 'facebook', name: 'Facebook', hosts: /facebook\.com|fb\.com|fb\.me/i, words: /\b(facebook|fb)\b/i },
  { key: 'instagram', name: 'Instagram', hosts: /instagram\.com|instagr\.am/i, words: /\binstagram\b/i },
  { key: 'linkedin', name: 'LinkedIn', hosts: /linkedin\.com|lnkd\.in/i, words: /\blinked\s?in\b/i },
  { key: 'x', name: 'X', hosts: /(\/\/|www\.|\.)x\.com|twitter\.com|t\.co\b/i, words: /\b(x|twitter)\b/i },
  { key: 'youtube', name: 'YouTube', hosts: /youtube\.com|youtu\.be/i, words: /\byou\s?tube\b/i },
  { key: 'tiktok', name: 'TikTok', hosts: /tiktok\.com/i, words: /\btik\s?tok\b/i },
  { key: 'whatsapp', name: 'WhatsApp', hosts: /whatsapp\.com|wa\.me/i, words: /\bwhats\s?app\b/i },
  { key: 'github', name: 'GitHub', hosts: /github\.com/i, words: /\bgithub\b/i },
  { key: 'email', name: 'Email', hosts: /^mailto:/i, words: /\b(e-?mail)\b/i },
  { key: 'phone', name: 'Phone', hosts: /^tel:/i, words: /\b(phone|call|mobile)\b/i }
];
function socialNetwork(url, label) {
  const raw = String(url || '').trim(), name = String(label || '').trim();
  const byHost = SOCIAL_NETWORKS.find(network => network.hosts.test(raw));
  if (byHost) return byHost.key;
  const byName = SOCIAL_NETWORKS.find(network => network.words.test(name));
  return byName ? byName.key : '';
}
const socialName = key => (SOCIAL_NETWORKS.find(network => network.key === key) || {}).name || 'Social';
const SOCIAL_PATHS = {
  facebook: <path d="M14.4 4.4h-2.1a3.4 3.4 0 0 0-3.4 3.4v2.7H6.6v3h2.3v5.9h3.1v-5.9h2.4l.6-3h-3V7.9c0-.6.5-1.1 1.1-1.1h1.3Z" />,
  instagram: <><rect x="4" y="4" width="16" height="16" rx="4.6" /><circle cx="12" cy="12" r="3.6" /><circle cx="17" cy="7" r=".95" fill="currentColor" stroke="none" /></>,
  linkedin: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8.3 10.5v6.2" /><circle cx="8.3" cy="7.9" r=".95" fill="currentColor" stroke="none" /><path d="M11.9 16.7v-3.5a2.3 2.3 0 0 1 4.6 0v3.5" /></>,
  x: <><path d="M5.6 4.8 18.4 19.2" /><path d="M18.4 4.8 5.6 19.2" /></>,
  youtube: <><rect x="3" y="6" width="18" height="12" rx="3.4" /><path d="M10.7 9.7 15 12l-4.3 2.3Z" /></>,
  tiktok: <><path d="M14.3 4.3v9.5a3.4 3.4 0 1 1-3.4-3.4c.3 0 .6 0 .9.1" /><path d="M14.3 4.3c.4 2.5 2 4.2 4.4 4.5" /></>,
  whatsapp: <><path d="M20 11.6a8.1 8.1 0 0 1-12 7.2L3.9 20.2l1.4-4.1A8.1 8.1 0 1 1 20 11.6Z" /><path d="M9.2 9.2c-.3.8.1 2 1 2.9.9.9 2.1 1.3 2.9 1" /></>,
  github: <path d="M9 19.1c-3.4 1-3.4-1.7-4.8-2.1M14.8 21v-2.3c0-.8.2-1.3.6-1.7-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2.1 1-2.9-.2-.4-.5-1.3.1-2.8 0 0 .8-.2 2.8 1a10 10 0 0 1 5 0c2-1.2 2.8-1 2.8-1 .6 1.5.3 2.4.1 2.8.7.8 1 1.8 1 2.9 0 3.9-2.4 4.7-4.6 5 .4.4.6.9.6 1.7V21" />,
  email: <><rect x="3" y="5.6" width="18" height="12.8" rx="2.4" /><path d="m4.2 7.2 7.8 5.6 7.8-5.6" /></>,
  phone: <path d="M7.4 4 9.6 8 8 9.8a11.4 11.4 0 0 0 6.2 6.2l1.8-1.6 4 2.2-.6 2.2a2 2 0 0 1-2.2 1.5C10.7 19.6 4.4 13.3 3.8 6.4A2 2 0 0 1 5.2 4.2Z" />,
  link: <><path d="M10.6 13.4a3.4 3.4 0 0 0 4.8 0l3-3a3.4 3.4 0 0 0-4.8-4.8l-1.2 1.2" /><path d="M13.4 10.6a3.4 3.4 0 0 0-4.8 0l-3 3a3.4 3.4 0 0 0 4.8 4.8l1.2-1.2" /></>
};
function SocialIcon({ network = 'link' }) {
  return <svg className="social-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{SOCIAL_PATHS[network] || SOCIAL_PATHS.link}</svg>;
}
function SiteFooter() {
  const footerRef = useRef(null), [visible, setVisible] = useState(false);
  useEffect(() => { const node = footerRef.current; if (!node) return; if (!('IntersectionObserver' in window)) { setVisible(true); return } const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect() } }, { threshold: .08 }); observer.observe(node); return () => observer.disconnect() }, []);
  const groups = apiReady ? siteFooter.reduce((acc, item) => { if (!(item.label || item.value)) return acc; const group = item.section_id != null ? `group-${item.section_id}` : (item.section_title || 'Explore'); (acc[group] ||= []).push(item); return acc }, {}) : null;
  const footerGroups = Object.entries(groups || {}).filter(([, items]) => items.length).map(([key, items]) => ({ key, title: items[0].section_title || 'Explore', items }));
  const isSocialGroup = (title, items = []) => /social|follow/i.test(String(title || '')) || (items.length > 0 && items.every(item => socialNetwork(item.url, item.label || item.value)));
  const linkGroups = footerGroups.filter(group => !isSocialGroup(group.title, group.items));
  const socialGroups = footerGroups.filter(group => isSocialGroup(group.title, group.items));
  const footerLink = (item, index) => {
    const href = normalizeUrl(item.url), label = item.label || item.value || '', network = socialNetwork(item.url, label);
    const inner = <>{network && <SocialIcon network={network} />}{label}</>;
    return href ? <a key={`${item.url}-${index}`} href={href} {...externalLink(href)}>{inner}</a> : <span className="footer-link-static" key={`${item.url}-${index}`}>{inner}</span>;
  };
  return <footer ref={footerRef} className={`footer react-footer ${visible ? 'is-visible' : ''}`}>
    <span className="footer-ghost" aria-hidden="true">TECHNOEXPERT</span>
    <div className="footer-top">
      <div><a className="brand" href="/" aria-label="TECHNOEXPERT home"><span className="brand-mark">T<span>·</span></span><span>TECHNO<span className="brand-light">EXPERT</span></span></a><p>{siteSettings.footer_description || 'Engineering digital possibilities with clarity, care, and ambition.'}</p></div>
      {apiReady ? linkGroups.map(group => <div className="footer-links" key={group.key}><span>{group.title.toUpperCase()}</span>{group.items.map(footerLink)}</div>) : <><div className="footer-links"><span>EXPLORE</span><a href="/about">About us</a><a href="/services">Services</a><a href="/products">Products</a></div><div className="footer-links"><span>DISCOVER</span><a href="/resources">Resources</a><a href="/career">Career</a><a href="/contact">Contact</a></div><div className="footer-links"><span>LET’S TALK</span><a href="/contact">Start a conversation ↗</a><a href="/admin">Admin portal</a></div></>}
    </div>
    {socialGroups.map(group => <div className="footer-social" key={group.key}>
      <span className="footer-social-head">{group.title.toUpperCase()}</span>
      <div className="footer-social-links">{group.items.map((item, index) => {
        const href = normalizeUrl(item.url), label = item.label || item.value || '', network = socialNetwork(item.url, label) || 'link';
        const inner = <><SocialIcon network={network} /><span>{label || socialName(network)}</span></>;
        return href ? <a className="footer-social-link" key={`${item.url}-${index}`} href={href} {...externalLink(href)}>{inner}</a> : <span className="footer-social-link is-inactive" key={`${item.url}-${index}`}>{inner}</span>;
      })}</div>
    </div>)}
    <div className="footer-bottom"><span>© {new Date().getFullYear()} TECHNOEXPERT</span><span>{siteSettings.footer_note || 'BUILT FOR WHAT’S NEXT'} &nbsp; ↗</span></div>
  </footer>;
}

let updateReactPage = null, refreshReactChrome = null;
function ReactWebsite() {
  const [markup, setMarkup] = useState('');
  const [, refresh] = useState(0);
  updateReactPage = html => flushSync(() => setMarkup(html));
  refreshReactChrome = () => flushSync(() => refresh(value => value + 1));
  return <div className="site"><PointerMotion /><SiteHeader /><main id="page-content" className="react-page-content" dangerouslySetInnerHTML={{ __html: markup }} /><SiteFooter /></div>;
}

function InboxDetailDialog({ kind, item, onSaveStatus, onClose }) {
  const isInquiry = kind === 'inquiries';
  const statuses = isInquiry ? [['new', 'New'], ['assigned', 'Assigned'], ['in_progress', 'In progress'], ['closed', 'Closed'], ['spam', 'Spam']] : [['received', 'Received'], ['reviewing', 'Reviewing'], ['shortlisted', 'Shortlisted'], ['rejected', 'Rejected'], ['hired', 'Hired']];
  const [status, setStatus] = useState(String(item.status || ''));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const openedAt = useRef(Date.now());
  const when = item.created_at ? new Date(item.created_at).toLocaleString() : '—';
  const details = isInquiry
    ? [['Name', item.name || '—'], ['Email', item.email || '—', item.email ? `mailto:${item.email}` : ''], ['Interested in', item.interest || '—'], ['Received', when]]
    : [['Applicant', item.applicant_name || '—'], ['Email', item.email || '—', item.email ? `mailto:${item.email}` : ''], ['Phone', item.phone || '—'], ['Applied for', item.job_title || (item.job_id ? `Position #${item.job_id}` : '—')], ['Received', when]];
  const message = String((isInquiry ? item.message : item.cover_letter) || '').trim();
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = event => { if (event.key === 'Escape') onClose() };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown) };
  }, [onClose]);
  const submit = async event => {
    event.preventDefault();
    if (saving) return;
    if (status === String(item.status || '')) { onClose(); return }
    setSaving(true); setError('');
    try { await onSaveStatus(status); onClose() } catch (saveError) { setError(saveError.message || 'Unable to update this status.'); setSaving(false) }
  };
  return <div className="cms-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && Date.now() - openedAt.current > 400) onClose() }}>
    <section className="cms-modal cms-detail" role="dialog" aria-modal="true" aria-labelledby="cms-detail-title">
      <header className="cms-modal-header"><div><span className="eyebrow">{isInquiry ? 'WEBSITE INQUIRY' : 'JOB APPLICATION'} · {String(item.status || '').replace(/_/g, ' ').toUpperCase()}</span><h2 id="cms-detail-title">{isInquiry ? (item.name || 'Inquiry') : (item.applicant_name || 'Application')}</h2><p>Received {when}. This is everything submitted through the website.</p></div><button type="button" className="cms-modal-close" aria-label="Close" onClick={onClose}>×</button></header>
      <dl className="cms-detail-grid">{details.map(([label, value, href]) => <div key={label}><dt>{label}</dt><dd>{href ? <a href={href}>{value}</a> : value}</dd></div>)}</dl>
      <div className="cms-detail-message"><span>{isInquiry ? 'MESSAGE' : 'COVER NOTE'}</span><p>{message || 'Nothing was written.'}</p></div>
      {!isInquiry && Boolean(item.has_cv) && <p className="cms-detail-file"><a href={`${API}/admin/applications/${item.id}/cv`}>Download CV (PDF) ↗</a></p>}
      <form className="cms-modal-form" onSubmit={submit}>
        <div className="cms-modal-fields"><label className="cms-field wide"><span>Status</span><select value={status} onChange={event => setStatus(event.target.value)} required><option value="" disabled>Choose status</option>{statuses.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label></div>
        {error && <p className="cms-form-error" role="alert">{error}</p>}
        <footer className="cms-modal-actions"><button type="button" className="button button-quiet cms-cancel" onClick={onClose}>Close</button><button type="submit" className="button cms-save" disabled={saving}>{saving ? 'Saving…' : 'Update status'}</button></footer>
      </form>
    </section>
  </div>;
}

function CmsEditorDialog({ heading, fields, onSave, onClose, saveText, entityType, isExistingUser }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(field => [field.key, field.kind === 'check' ? Boolean(Number(field.value)) : field.kind === 'date' ? String(field.value ?? '').slice(0, 10) : String(field.value ?? '')])));
  const dirtyRef = useRef(false), openedAt = useRef(Date.now());
  const requestClose = () => { if (dirtyRef.current && !window.confirm('You have unsaved changes. Close the editor and discard them?')) return; onClose() };
  const requestCloseRef = useRef(requestClose);
  requestCloseRef.current = requestClose;
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState({});
  const [error, setError] = useState('');
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = event => { if (event.key === 'Escape') requestCloseRef.current() };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    document.querySelector('.cms-modal input,.cms-modal textarea,.cms-modal select')?.focus();
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown) };
  }, [onClose]);
  const setField = (key, value) => setValues(current => { dirtyRef.current = true; const next = { ...current, [key]: value }; if (key === 'map_url') { const point = coordinatesFromText(value); if (point) { if (!String(next.latitude ?? '').trim()) next.latitude = String(point.lat); if (!String(next.longitude ?? '').trim()) next.longitude = String(point.lng) } } return next });
  const uploadImage = async (fieldKey, file) => {
    if (!file) return;
    setUploading(current => ({ ...current, [fieldKey]: true }));
    setError('');
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('alt_text', String(values.title || values.name || values.organization_name || file.name));
      const uploaded = await api('/admin/media/upload', { method: 'POST', body });
      setField(fieldKey, uploaded.public_url || '');
    } catch (uploadError) {
      setError(uploadError.message || 'Unable to upload image. Please use PNG, JPEG, or WebP.');
    } finally {
      setUploading(current => ({ ...current, [fieldKey]: false }));
    }
  };
  const submit = async event => {
    event.preventDefault();
    if (saving) return;
    if (!event.currentTarget.reportValidity()) return;
    if (Object.values(uploading).some(Boolean)) { setError('Please wait for the image upload to finish.'); return }
    const payload = {};
    for (const field of fields) {
      const value = values[field.key];
      if (field.required && field.kind === 'image' && !String(value ?? '').trim()) { setError(`Please upload an image for ${field.label}.`); return }
      if (field.kind === 'check') payload[field.key] = value ? 1 : 0;
      else if (field.numeric) { const text = String(value ?? '').trim().replace(/\s+/g, '').replace(',', '.'); if (text === '') payload[field.key] = field.key === 'sort_order' ? 0 : null; else { const parsed = Number(text); if (!Number.isFinite(parsed)) { setError(`${field.label} must be a number.`); return } payload[field.key] = parsed } }
      else payload[field.key] = String(value ?? '').trim() === '' ? null : String(value).trim();
    }
    if (payload.content_json) { try { JSON.parse(payload.content_json) } catch { setError('Structured content must be valid JSON. Check the formatting and try again.'); return } }
    if (entityType === 'users') {
      if (payload.email) payload.email = payload.email.toLowerCase();
      if (!isExistingUser && String(payload.password || '').length < 12) { setError('Use a password with at least 12 characters.'); return }
      if (isExistingUser && !payload.password) delete payload.password;
    }
    setSaving(true); setError('');
    try { await onSave(payload); onClose() } catch (saveError) { setError(saveError.message || 'Unable to save this record. Please try again.'); setSaving(false) }
  };
  return <div className="cms-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && Date.now() - openedAt.current > 400) requestCloseRef.current() }}>
    <section className="cms-modal" role="dialog" aria-modal="true" aria-labelledby="cms-modal-title">
      <header className="cms-modal-header"><div><span className="eyebrow">CONTENT STUDIO</span><h2 id="cms-modal-title">{heading}</h2><p>Complete the fields below. Required fields are marked, and you can edit this content later.</p></div><button type="button" className="cms-modal-close" aria-label="Close editor" onClick={requestClose}>×</button></header>
      <form className="cms-modal-form" onSubmit={submit}>
        <div className="cms-modal-fields">{fields.map(field => {
          const id = `cms-${field.key}`;
          let control;
          if (field.kind === 'textarea') control = <textarea id={id} name={field.key} rows={field.key === 'body' || field.key === 'content_json' ? 8 : 4} required={field.required} placeholder={field.placeholder || `Write ${field.label.toLowerCase()}…`} value={values[field.key] ?? ''} onChange={event => setField(field.key, event.target.value)} />;
          else if (field.kind === 'select') control = <select id={id} name={field.key} required={field.required} value={values[field.key] ?? ''} onChange={event => setField(field.key, event.target.value)}><option value="" disabled={field.required}>Choose {field.label.toLowerCase()}</option>{(field.options || []).map(option => Array.isArray(option) ? { value: String(option[0]), label: String(option[1]) } : { value: String(option.value), label: String(option.label ?? option.value) }).map(option => <option key={`${field.key}-${option.value}`} value={option.value}>{option.label}</option>)}</select>;
          else if (field.kind === 'check') control = <span className="check-control"><input id={id} name={field.key} type="checkbox" checked={Boolean(values[field.key])} onChange={event => setField(field.key, event.target.checked)} /><small>Enable this option</small></span>;
          else if (field.kind === 'image') control = <div className="cms-image-field">{values[field.key] && <div className="cms-image-actions"><img className="cms-image-preview" src={safeUrl(values[field.key])} alt={field.label} /><button type="button" className="cms-image-remove" onClick={() => setField(field.key, '')}>Remove</button></div>}<input id={id} name={field.key} type="file" accept="image/png,image/jpeg,image/webp" disabled={Boolean(uploading[field.key])} onChange={event => { const file = event.target.files?.[0]; if (file) uploadImage(field.key, file); event.target.value = '' }} />{uploading[field.key] && <small className="cms-image-status">Uploading image…</small>}</div>;
          else if (field.kind === 'decimal') control = <input id={id} name={field.key} type="text" inputMode="decimal" required={field.required} placeholder={field.placeholder || '0.000000'} autoComplete="off" value={values[field.key] ?? ''} onChange={event => setField(field.key, event.target.value)} />;
          else control = <input id={id} name={field.key} type={field.kind === 'number' ? 'number' : (field.kind || 'text')} required={field.required} minLength={field.minLength} step={field.kind === 'number' ? 1 : undefined} placeholder={field.placeholder || ''} autoComplete="off" onWheel={event => { if (field.kind === 'number') event.currentTarget.blur() }} value={values[field.key] ?? ''} onChange={event => setField(field.key, event.target.value)} />;
          return <label className={`cms-field ${field.wide ? 'wide' : ''} ${field.kind === 'check' ? 'check-field' : ''}`} htmlFor={id} key={field.key}><span>{field.label}{field.required && <b className="required-mark">Required</b>}</span>{control}{field.hint && <small className="cms-field-hint">{field.hint}</small>}</label>;
        })}</div>
        {error && <p className="cms-form-error" role="alert">{error}</p>}
        <footer className="cms-modal-actions"><button type="button" className="button button-quiet cms-cancel" onClick={requestClose}>Cancel</button><button type="submit" className="button cms-save" disabled={saving || Object.values(uploading).some(Boolean)}>{saving ? 'Saving…' : saveText}</button></footer>
      </form>
    </section>
  </div>;
}

const seed = {
  services: [
    { title: 'Custom software', icon: '◈', description: 'Purpose-built platforms that bring your operations, people, and ideas into one clear system.', tag: 'ENGINEERED AROUND YOU' },
    { title: 'Web experiences', icon: '⌘', description: 'Fast, accessible web products designed to make complex things feel effortless.', tag: 'DIGITAL, REIMAGINED' },
    { title: 'Mobile applications', icon: '▣', description: 'Useful mobile experiences that stay close to the people and work that matter.', tag: 'MADE FOR EVERY DAY' },
    { title: 'Product engineering', icon: '✳', description: 'From first prototype to dependable platform, turn a promising idea into a product.', tag: 'IDEA TO IMPACT' }
  ],
  products: [
    { title: 'A better way to work', icon: '◌', description: 'Meet the next generation of thoughtful business software. Product details are coming soon.', tag: 'TECHNOEXPERT PRODUCT' }
  ],
  resources: [
    { title: 'Designing software around real work', category: 'INSIGHT', date: 'Ideas & engineering', description: 'Good software starts with understanding the people and processes behind a challenge.' },
    { title: 'A note from TECHNOEXPERT', category: 'COMPANY NEWS', date: 'Company update', description: 'We are shaping a more thoughtful digital home for our ideas, services, and products.' },
    { title: 'From complexity to clarity', category: 'INSIGHT', date: 'Product thinking', description: 'A practical perspective on building digital experiences people can understand and trust.' }
  ],
  team: [{ title: 'People who care about the details', description: 'A team of curious builders, designers, and problem-solvers. Team profiles will be introduced here.' }],
  jobs: [{ title: 'Build what comes next', category: 'OPEN INVITATION', description: 'We are always interested in meeting thoughtful people who care about useful technology.' }],
  industries: [], projects: [], feedback: [],
  faqs: [
    { title: 'What does TECHNOEXPERT build?', description: 'We help turn business challenges and promising ideas into software, digital products, and connected experiences.' },
    { title: 'How does a project usually begin?', description: 'We start with a conversation to understand your goals, users, constraints, and what a successful outcome should look like.' },
    { title: 'Can you work with an existing team?', description: 'Yes. We can shape a project around your existing people, systems, and ways of working.' }
  ]
};
const storeKey = 'technoexpert-content-v1';
let content = JSON.parse(localStorage.getItem(storeKey) || 'null') || structuredClone(seed);
let apiReady = false, siteNav = [], siteFooter = [], siteSettings = {}, siteAbout = [], siteJourney = [], siteCareer = [], siteSeo = null, siteLocations = [];
const path = location.pathname.replace(/\/$/, '') || '/';
const app = document.querySelector('#app');
const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api/v1' : 'http://localhost:4000/api/v1');
const safeHref = value => { const url = String(value || '').trim(); return /^(https?:\/\/|mailto:|tel:)/i.test(url) || (/^\/(?!\/)/.test(url)) ? esc(url) : '#' };
async function api(path, options = {}) { const headers = { ...(options.headers || {}) }; if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json'; if (!['GET', 'HEAD'].includes(options.method || 'GET')) { const csrf = document.cookie.split('; ').find(x => x.startsWith('te_csrf='))?.split('=')[1]; if (csrf) headers['x-csrf-token'] = decodeURIComponent(csrf) } const response = await fetch(`${API}${path}`, { credentials: 'include', ...options, headers }); if (!response.ok) { const result = await response.json().catch(() => ({})); const error = new Error(result.error?.message || result.message || `API request failed (${response.status})`); error.status = response.status; throw error } return response.status === 204 ? null : response.json(); }
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const link = (href, label, cls = '') => `<a class="${cls}" href="${href}">${label}</a>`;
function nav() { const defaults = [['About', '/about'], ['Services', '/services'], ['Products', '/products'], ['Resources', '/resources'], ['Career', '/career'], ['Contact', '/contact']]; const links = apiReady ? siteNav.map(x => [x.label, x.url]) : defaults; const menus = { services: { root: '/services', all: 'All services', empty: 'No published services yet.' }, products: { root: '/products', all: 'All products', empty: 'No published products yet.' } }; const items = links.map(([name, url]) => { const label = String(name || ''), href = String(url || '').replace(/\/$/, ''); const key = href === '/services' || label.toLowerCase().includes('service') ? 'services' : href === '/products' || label.toLowerCase().includes('product') ? 'products' : null; if (!key) return '<a href="' + safeHref(url) + '">' + esc(label) + '</a>'; const menu = menus[key], records = content[key].filter(x => x.status === 'published'); return '<details class="nav-dropdown"><summary>' + esc(label) + '<span aria-hidden="true"></span></summary><div class="nav-dropdown-menu"><a class="nav-dropdown-all" href="' + menu.root + '">' + menu.all + ' <b>↗</b></a>' + (records.length ? records.map((x, i) => '<a class="nav-dropdown-card" style="--i:' + i + '" href="' + menu.root + '/' + esc(x.slug || slug(x.title)) + '"><span class="nav-card-icon" aria-hidden="true">' + navIconSvg(x) + '</span><span class="nav-dropdown-card-title">' + esc(x.title) + '<b aria-hidden="true">↗</b></span>' + (x.tag || x.category ? '<small>' + esc(x.tag || x.category) + '</small>' : '') + '</a>').join('') : '<span class="nav-dropdown-empty">' + menu.empty + '</span>') + '</div></details>' }).join(''); return '<header class="nav"><a class="brand" href="/" aria-label="TECHNOEXPERT home"><span class="brand-mark">T<span>·</span></span><span>TECHNO<span class="brand-light">EXPERT</span></span></a><button class="menu-toggle" aria-label="Toggle navigation">☰</button><nav class="nav-links">' + items + '</nav>' + link('/contact', esc(siteSettings.nav_cta || 'Start a project'), 'button button-small') + '</header>' }
function footer() { const groups = apiReady ? siteFooter.reduce((acc, x) => { const key = x.section_title || 'Explore'; if (x.label || x.value) (acc[key] ||= ([])).push(x); return acc }, {}) : null; return `<footer class="footer"><div class="footer-top"><div><a class="brand" href="/"><span class="brand-mark">T<span>·</span></span><span>TECHNO<span class="brand-light">EXPERT</span></span></a><p>${esc(siteSettings.footer_description || 'Engineering digital possibilities with clarity, care, and ambition.')}</p></div>${apiReady ? Object.entries(groups || {}).map(([title, items]) => `<div class="footer-links"><span>${esc(title.toUpperCase())}</span>${items.map(x => `<a href="${safeHref(x.url)}">${esc(x.label || x.value || '')}</a>`).join('')}</div>`).join('') : `<div class="footer-links"><span>EXPLORE</span><a href="/about">About us</a><a href="/services">Services</a><a href="/products">Products</a></div><div class="footer-links"><span>DISCOVER</span><a href="/resources">Resources</a><a href="/career">Career</a><a href="/contact">Contact</a></div><div class="footer-links"><span>LET’S TALK</span><a href="/contact">Start a conversation ↗</a><a href="/admin">Admin portal</a></div>`}</div><div class="footer-bottom"><span>© ${new Date().getFullYear()} TECHNOEXPERT</span><span>${esc(siteSettings.footer_note || 'BUILT FOR WHAT’S NEXT')} &nbsp; ↗</span></div></footer>` }
function shell(body) { if (updateReactPage) updateReactPage(body); else app.innerHTML = `<div class="site">${nav()}<main>${body}</main>${footer()}</div>`; observeReveal(); setupPremium(); }
const revealEmpty = { service: 'Our services are being updated. Tell us what you need and we will show you how we can help.', product: 'Our products are still in development. Get in touch to hear what is coming next.', team: 'Team profiles will be published here soon.', resource: 'No resources have been published yet.' };
function cardMedia(x, kind) { const shot = x.hero_image_url || x.photo_url || x.image_url || ''; if (!shot) return ''; return `<span class="card-media ${kind}-media"><img src="${safeHref(shot)}" alt="${esc(x.title)}" loading="lazy"></span>` }
function reveal(items, klass = 'service-grid', kind = 'service') { if (!items.length) return `<div class="empty-state reveal">${revealEmpty[kind] || 'Nothing has been published here yet.'}</div>`; return `<div class="${klass}">${items.map((x, i) => `<a class="${kind}-card reveal" href="${kind === 'team' ? '/about' : `/${kind === 'resource' ? 'resources' : kind === 'product' ? 'products' : 'services'}/${esc(x.slug || slug(x.title))}`}">${cardMedia(x, kind)}<div class="card-top"><span class="card-index">0${i + 1}</span><span class="card-icon">${esc(x.icon || '↗')}</span></div><span class="eyebrow">${esc(x.tag || x.category || x.role || 'TECHNOEXPERT')}</span><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p><span class="card-arrow">Explore <b>↗</b></span></a>`).join('')}</div>` }
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
function hero(kicker, title, desc, cta = 'Explore our services', href = '/services', extra = '') { return `<section class="page-hero"><div class="hero-copy"><span class="eyebrow"><i></i>${kicker}</span><h1>${title}</h1><p>${desc}</p><div class="hero-actions">${link(href, cta, 'button')} ${link('/contact', 'Let’s talk ↗', 'text-link')}</div></div>${extra || visual()}</section>` }
function visual() { return `<div class="hero-art" aria-hidden="true"><div class="orb orb-one"></div><div class="orb orb-two"></div><div class="orbit orbit-a"></div><div class="orbit orbit-b"></div><div class="orbit-core"><span>TE</span></div><div class="floating-chip chip-a">SYSTEMS · 01</div><div class="floating-chip chip-b">IDEAS → IMPACT</div><div class="art-caption">DIGITAL, BY DESIGN</div></div>` }
function sectionIntro(kicker, title, desc = '') { return `<div class="section-intro reveal"><span class="eyebrow"><i></i>${kicker}</span><h2>${title}</h2>${desc ? `<p>${desc}</p>` : ''}</div>` }
function cta() { return `<section class="closing"><div class="closing-glow"></div><span class="eyebrow">HAVE A GOOD CHALLENGE?</span><h2>Your next big idea<br/><span>starts here.</span></h2><p>Tell us what you’re imagining. We’ll help you find a thoughtful way forward.</p>${link('/contact', 'Start a conversation ↗', 'button button-white')}</section>` }
function renderIndustries() { const items = content.industries || []; if (!items.length) return 'No industry records published yet.'; return [1, 2, 3, 4].map(rowNumber => { const rowItems = items.filter(x => (Number(x.display_row) || 1) === rowNumber); if (!rowItems.length) return ''; const repeatCount = Math.max(1, Math.ceil(8 / rowItems.length)); const repeated = Array.from({ length: repeatCount }, () => rowItems).flat(); const markup = repeated.map(x => `<span class="industry-logo-item" title="${esc(x.title)}">${x.logo_url ? `<img src="${safeHref(x.logo_url)}" alt="${esc(x.title)}" loading="lazy">` : `<b>${esc(x.title)}</b>`}</span>`).join(''); const dirClass = rowNumber === 2 ? 'is-rtl' : 'is-ltr'; return `<div class="industry-row ${dirClass}" data-row="${rowNumber}"><div class="industry-row-track"><div class="industry-row-group">${markup}</div><div class="industry-row-group" aria-hidden="true">${markup}</div></div></div>` }).join('') }
function home() { const featured = content.products.find(x => x.hero_image_url && x.status !== 'draft'); const badge = featured ? `<span class="mock-product-badge"><img src="${safeHref(featured.hero_image_url)}" alt="${esc(featured.title)}" loading="lazy"><b>${esc(featured.title)}</b></span>` : ''; shell(`${hero('INDEPENDENT DIGITAL PARTNER', 'Engineering<br/><span>digital possibilities.</span>', 'We turn ambitious ideas into thoughtful software, meaningful products, and better ways of doing business.', 'Explore what we do', '/services')}<section class="section section-services">${sectionIntro('WHAT WE BRING', 'Good ideas deserve<br/>great engineering.', 'From early thinking to the details that make it real, we create digital experiences built around people and purpose.')}${reveal(content.services.slice(0, 4))}</section><section class="section industries"><div>${sectionIntro('WHERE WE CAN HELP', 'Technology that moves<br/>your world forward.')}</div><div class="industry-cloud">${renderIndustries()}</div><p class="small-note">Our work is shaped by your context. Tell us about your industry and we’ll explore the possibilities together.</p></section><section class="product-feature"><div class="product-visual">${badge}<div class="mock-window"><div class="window-bar"><i></i><i></i><i></i><span>YOUR NEXT PRODUCT</span></div><div class="mock-content"><div class="mock-side"><b>TE.</b><i></i><i></i><i></i></div><div class="mock-main"><div class="mock-label">A CLEARER VIEW</div><div class="mock-heading"></div><div class="mock-row"><b></b><b></b><b></b></div><div class="mock-graph"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></div></div><span class="float-label">THOUGHTFUL BY DEFAULT ↗</span></div><div class="product-copy"><span class="eyebrow"><i></i>MADE BY TECHNOEXPERT</span><h2>Useful software.<br/><span>Real possibility.</span></h2><p>We’re creating products that make work feel clearer, smoother, and more human. Discover what we’re building.</p>${link('/products', 'Meet our products ↗', 'text-link')}</div></section><section class="section team-section">${sectionIntro('THE PEOPLE BEHIND THE WORK', 'Curiosity is our<br/>starting point.', 'A thoughtful team makes technology feel human. Meet the people and perspective behind TECHNOEXPERT.')}${reveal(content.team.slice(0, 3), 'team-grid', 'team')}</section><section class="work-band"><div><span class="eyebrow">FEATURED WORK</span><h2>Every challenge<br/>has its own shape.</h2><p>We believe the best work comes from listening closely and making the complex feel clear. Let’s make your next one count.</p>${link('/contact', 'Let’s build something meaningful ↗', 'text-link')}</div><div class="work-art"><div class="work-lines"></div><span>THOUGHTFUL<br/>BY DESIGN<span class="blue-dot">.</span></span><small>CONCEPT · CRAFT · CODE</small></div></section><section class="section feedback"><div class="quote-mark">“</div><span class="eyebrow">A NOTE ON GOOD PARTNERSHIP</span><blockquote>Great technology starts with a real understanding of what people need.</blockquote><p class="small-note">We’re building relationships and products around that belief.</p></section><section class="section resources-section">${sectionIntro('FRESH THINKING', 'Ideas move us forward.', 'Perspectives on technology, product thinking, and the work of making digital better.')}${reveal(content.resources.slice(0, 3), 'resource-grid', 'resource')}${link('/resources', 'All resources ↗', 'text-link')}</section><section class="section faq-section"><div>${sectionIntro('A FEW GOOD QUESTIONS', 'Let’s make things clear.')}</div>${content.faqs.length ? `<div class="faq-list">${content.faqs.map((f, i) => `<details class="faq-item"><summary><span>0${i + 1}</span>${esc(f.title)}<b>＋</b></summary><p>${esc(f.description)}</p></details>`).join('')}</div>` : `<div class="empty-state reveal">Answers to the questions we hear most often will be published here soon.</div>`}</section>${cta()}`) }
const JOURNEY_MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function journeyStamp(item) {
  const raw = String(item && item.year_label != null ? item.year_label : '').trim();
  if (!raw) return NaN;
  const iso = raw.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/);
  if (iso) return Number(iso[1]) + ((Number(iso[2]) || 1) - 1) / 12 + ((Number(iso[3]) || 1) - 1) / 365;
  const year = raw.match(/(1\d{3}|2\d{3})/);
  if (!year) return NaN;
  const month = JOURNEY_MONTHS.indexOf(raw.slice(0, 3).toLowerCase());
  return Number(year[1]) + (month >= 0 ? month / 12 : 0);
}
function journeyTimeline(items) {
  const defaults = [
    { year_label: '01', title: 'Start with people', description: 'Listen closely to understand the real challenge.' },
    { year_label: '02', title: 'Make a clear plan', description: 'Bring focus to what matters most.' },
    { year_label: '03', title: 'Build with care', description: 'Make useful technology that is ready to grow.' }
  ];
  const source = (Array.isArray(items) && items.length ? items : defaults).map((item, index) => ({ ...(item || {}), stamp: journeyStamp(item), order: index }));
  const dated = source.length > 1 && source.every(x => Number.isFinite(x.stamp));
  const stops = dated ? [...source].sort((a, b) => a.stamp - b.stamp || a.order - b.order) : source;
  const span = dated ? stops[stops.length - 1].stamp - stops[0].stamp : 0;
  const floor = dated ? Math.max(span * 0.06, 0.05) : 1;
  const steps = stops.slice(1).map((stop, index) => dated ? Math.max(stop.stamp - stops[index].stamp, floor) : 1);
  const total = steps.reduce((sum, step) => sum + step, 0) || 1;
  const totalTime = 1.7;
  let travelled = 0;
  const cells = stops.map((stop, index) => {
    const step = index < stops.length - 1 ? steps[index] : 0;
    const cell = { stop, step, at: travelled / total };
    travelled += step;
    return cell;
  });
  return `<div class="journey-timeline"><div class="journey-scroller"><ol class="journey-stops">${cells.map((cell, index) => {
    const last = index === cells.length - 1;
    const style = `--grow:${cell.step.toFixed(4)};--delay:${(cell.at * totalTime).toFixed(3)}s;` + (last ? '' : `--dur:${Math.max((cell.step / total) * totalTime, 0.14).toFixed(3)}s;`);
    return `<li class="journey-stop${last ? ' is-last' : ''}" style="${style}"><span class="journey-year">${esc(cell.stop.year_label || String(index + 1).padStart(2, '0'))}</span><span class="journey-dot" aria-hidden="true"></span>${last ? '' : '<span class="journey-seg" aria-hidden="true"></span>'}<h3>${esc(cell.stop.title || '')}</h3>${cell.stop.description ? `<p>${esc(cell.stop.description)}</p>` : ''}</li>`;
  }).join('')}</ol></div></div>`;
}
function about() { shell(`${hero('A LITTLE ABOUT US', 'Technology with<br/><span>purpose behind it.</span>', 'TECHNOEXPERT brings engineering, design, and a genuine curiosity about people together to make digital work better.')}<section class="section split-section">${sectionIntro('WHO WE ARE', 'We make the complicated<br/>feel possible.', 'We are an independent technology company with a simple belief: the right digital tools can help people do meaningful work with more confidence. We listen first, think clearly, and build with care.')}<div class="belief-panel"><span>OUR POINT OF VIEW</span><b>Technology should make life feel more human.</b><i>01 — PEOPLE FIRST<br/>02 — CLARITY ALWAYS<br/>03 — BUILD WITH INTENT</i></div></section><section class="founder section"><span class="eyebrow"><i></i>A MESSAGE FROM OUR FOUNDER</span><div class="founder-body"><div class="portrait-placeholder">TE<span>FOUNDER</span></div><div><h2>Good work begins<br/>with a good question.</h2><p>A founder message will be published here when TECHNOEXPERT provides an approved statement.</p><b>Founder, TECHNOEXPERT</b><small>Founder story and profile can be added in the content manager.</small></div></div></section><section class="section journey">${sectionIntro('OUR JOURNEY', 'Built one thoughtful step at a time.', 'Our story is still being written. These are the principles guiding every step ahead.')}${journeyTimeline(siteJourney)}</section><section class="section">${sectionIntro('OUR TEAM', 'Different perspectives.<br/>Shared purpose.')}${reveal(content.team, 'team-grid', 'team')}</section><section class="section join-panel"><span class="eyebrow">THE NEXT CHAPTER</span><h2>Let’s make it<br/>a good one.</h2><p>Have a challenge in mind, or want to build alongside us?</p>${link('/careers', 'Explore careers ↗', 'text-link')} &nbsp;&nbsp; ${link('/contact', 'Get in touch ↗', 'text-link')}</section>`) }
function services() { shell(`${hero('THOUGHTFUL ENGINEERING', 'The right expertise.<br/><span>For what’s next.</span>', 'From the first question to the final detail, we help teams turn ambitious ideas into digital things that work beautifully.')}<section class="section">${sectionIntro('OUR SERVICES', 'A good fit for your next challenge.', 'Explore how we can help you make a meaningful difference.')}${reveal(content.services, 'service-grid')}</section><section class="section capabilities"><div>${sectionIntro('HOW WE THINK', 'A connected way<br/>to make progress.', 'Technology is only one part of the answer. We bring the right disciplines together around your goals.')}</div><div class="capability-list"><div><b>01</b><span>Discover & define</span><small>Find the real problem and the opportunity inside it.</small></div><div><b>02</b><span>Design & prototype</span><small>Make the future tangible, testable, and clear.</small></div><div><b>03</b><span>Engineer & deliver</span><small>Build reliable technology with room to grow.</small></div><div><b>04</b><span>Support & evolve</span><small>Keep learning and improving after launch.</small></div></div></section><section class="section packages">${sectionIntro('WAYS TO WORK', 'The right shape for<br/>your ambition.', 'Every project is different. We shape the engagement around your team, goals, and timeline.')}<div class="package-grid"><article><span>01 · START WITH CLARITY</span><h3>Discovery</h3><p>Align around the challenge, users, and next best move.</p>${link('/contact', 'Talk with us ↗', 'text-link')}</article><article class="package-featured"><span>02 · MAKE IT REAL</span><h3>Build together</h3><p>A focused team to design and engineer the right solution.</p>${link('/contact', 'Talk with us ↗', 'text-link')}</article><article><span>03 · KEEP MOVING</span><h3>Ongoing partner</h3><p>Flexible expertise that grows with your product.</p>${link('/contact', 'Talk with us ↗', 'text-link')}</article></div></section>${cta()}`) }
function detail(type, item) { if (!item) return notFound(); if (type === 'service') return serviceDetail(item); return productDetail(item) }
function productDetail(item) { const key = encodeURIComponent(item.slug || slug(item.title)), contactUrl = `/contact?product=${key}`, actionUrl = item.cta_button_url || contactUrl; const art = item.hero_image_url ? `<div class="product-detail-art"><img src="${safeHref(item.hero_image_url)}" alt="${esc(item.title)}"></div>` : `<div class="service-hero-art product-detail-art" aria-hidden="true"><span>${esc(String(item.title || 'TE').slice(0, 2).toUpperCase())}</span><i></i><i></i><b>${esc(item.tag || 'PRODUCT · TECHNOLOGY · PEOPLE')}</b></div>`; shell(`<a class="service-back-link" href="/products">← All products</a>${hero(`PRODUCT${item.tag ? ` · ${esc(item.tag)}` : ' · TECHNOEXPERT'}`, `${esc(item.title)}<br/><span>built for your work.</span>`, esc(item.description || ''), esc(item.cta_button_label || 'Request a demo'), actionUrl, art)}<section class="section product-detail-overview" id="product-overview" hidden></section><section class="section product-detail-section" id="product-connections" hidden></section><section class="section product-detail-section" id="product-features" hidden></section><section class="section product-detail-section" id="detail-modules" hidden></section><section class="section product-detail-section" id="product-mobile-apps" hidden></section><section class="section product-detail-section" id="product-packages" hidden></section><section class="section product-detail-section" id="product-stats" hidden></section><section class="section product-detail-section" id="product-partners" hidden></section><section class="section product-detail-section" id="product-users" hidden></section><section class="section product-detail-section" id="product-feedback" hidden></section><section class="service-closing product-detail-closing"><span class="eyebrow">READY WHEN YOU ARE</span><h2>${esc(item.cta_heading || `Get ${item.title} for your organisation`)}</h2><p>${esc(item.cta_description || 'Tell us what your team needs. We’ll help you explore the right next step.')}</p><div><a class="button" href="${safeHref(actionUrl)}">${esc(item.cta_button_label || 'Request a demo')} ↗</a><a class="text-link" href="/contact">Contact our team</a></div></section>`) }
function serviceArt(item) { const caption = `<b>${esc(item.tag || 'PURPOSE · PEOPLE · PROGRESS')}</b>`; if (item.hero_image_url) return `<div class="service-hero-art has-image"><img src="${safeHref(item.hero_image_url)}" alt="${esc(item.title)}" loading="lazy">${caption}</div>`; return `<div class="service-hero-art" aria-hidden="true"><span>TE</span><i></i><i></i>${caption}</div>` }
function serviceDetail(item) { const key = encodeURIComponent(item.slug || slug(item.title)), inquiry = `/contact?service=${key}`, intro = item.why_choose || 'A thoughtful solution, shaped around the way your organisation works.'; shell(`<a class="service-back-link" href="/services">← All services</a>${hero(`SERVICE${item.tag ? ` · ${esc(item.tag)}` : ' · TECHNOEXPERT'}`, `${esc(item.title)}<br/><span>designed for real work.</span>`, esc(item.description), 'Request this service', inquiry, `${serviceArt(item)}`)}<section class="section service-overview"><div class="service-overview-copy">${sectionIntro('A CLOSER LOOK', esc(intro), esc(item.long_description || ''))}</div><div class="service-proof" id="service-stats" hidden></div></section><section class="section service-features" id="service-capabilities" hidden></section><section class="section service-packages" id="service-packages" hidden></section><section class="section service-partners" id="service-partners" hidden></section><section class="section service-testimonials" id="service-feedback" hidden></section><section class="service-closing"><span class="eyebrow">A GOOD NEXT STEP</span><h2>Let’s make ${esc(item.title)}<br/><span>work for you.</span></h2><p>Tell us what you need. We’ll start with your goals and help shape a practical way forward.</p><div><a class="button" href="${inquiry}">Talk about this service ↗</a><a class="text-link" href="/contact">Contact our team</a></div></section>`) }
function products() { const items = content.products; shell(`${hero('PRODUCTS WITH PURPOSE', 'Software that makes<br/><span>room for possibility.</span>', 'We’re developing useful digital products shaped around clearer, more connected work.')}<section class="section">${sectionIntro('OUR PRODUCTS', 'A little more useful.', 'Thoughtfully made tools for a world that keeps moving.')}${reveal(items, 'product-grid', 'product')}</section><section class="product-belief"><span class="eyebrow">ONE POSITIVE THING</span><h2>More clarity.<br/><span>More possibility.</span></h2><p>When the tools around us work better, people can spend more time on what matters.</p></section><section class="section">${sectionIntro('IMPORTANT MODULES', 'Designed to work together.')}<div class="module-row"><span>Connected workflows</span><span>Clear information</span><span>Flexible foundations</span><span>Thoughtful details</span></div></section><section class="section partner-note">${sectionIntro('OUR PARTNERS & USERS', 'Relationships make better products.', 'We are growing our product ecosystem. Partner and user stories will appear here as they are ready to share.')}</section>${cta()}`) }
function resources() { shell(`${hero('THINKING OUT LOUD', 'Ideas for a more<br/><span>thoughtful digital world.</span>', 'Notes, perspectives, and updates from the people building what comes next.')}<section class="section">${sectionIntro('THE RESOURCE LIBRARY', 'Ideas, perspectives, and company news.')}<div class="resource-controls"><input id="resource-search" type="search" placeholder="Search resources" aria-label="Search resources"></div><div id="resource-results"></div><div class="resource-pagination"><button id="resource-prev">← Previous</button><span id="resource-page"></span><button id="resource-next">Next →</button></div></section>${cta()}`); let query = '', page = 1; const render = () => { const all = content.resources.filter(x => `${x.title} ${x.description} ${x.category}`.toLowerCase().includes(query)); const pages = Math.max(1, Math.ceil(all.length / 6)); page = Math.min(page, pages); document.querySelector('#resource-results').innerHTML = all.length ? reveal(all.slice((page - 1) * 6, page * 6), 'resource-grid', 'resource') : '<div class="empty-state">No matching resources have been published.</div>'; document.querySelector('#resource-page').textContent = `${page} / ${pages}`; document.querySelector('#resource-prev').disabled = page <= 1; document.querySelector('#resource-next').disabled = page >= pages; observeReveal() }; document.querySelector('#resource-search').oninput = e => { query = e.target.value.trim().toLowerCase(); page = 1; render() }; document.querySelector('#resource-prev').onclick = () => { page--; render() }; document.querySelector('#resource-next').onclick = () => { page++; render() }; render() }
function resource(item) { if (!item) return notFound(); const paragraphs = esc(item.body || '').split(/\n{2,}/).filter(Boolean).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join(''); shell(`${hero(`${esc(item.category || 'INSIGHT')} · ${esc(item.published_at || '')}`, esc(item.title), esc(item.description), 'Back to resources', '/resources')}<article class="article-body"><span class="eyebrow">${esc(item.author || 'TECHNOEXPERT')}</span>${paragraphs || '<p>Article content is being prepared.</p>'}</article>${cta()}`) }
const CAREER_KICKERS = { career_intro: 'CAREERS AT TECHNOEXPERT', career_work_environment: 'WORK ENVIRONMENT', career_growth: 'GROWTH & LEARNING' };
function careerProse(body) { return String(body || '').split(/\n{2,}/).filter(Boolean).map(paragraph => `<p>${esc(paragraph).replace(/\n/g, '<br>')}</p>`).join('') }
function careerStory(item, kicker) { return `<section class="section career-story"><div class="section-intro reveal"><span class="eyebrow"><i></i>${esc(kicker)}</span><h2>${esc(item.title || '')}</h2></div><div class="career-prose reveal">${careerProse(item.body)}</div></section>` }
function careers() { const jobs = content.jobs.filter(j => j.status === 'open' || !j.status); const intro = siteCareer.find(x => x.content_key === 'career_intro') || siteCareer[0] || null; const chapters = siteCareer.filter(item => item !== intro); shell(`${hero('CAREER AT TECHNOEXPERT', 'Bring your curiosity.<br/><span>Make a difference.</span>', 'We’re drawn to people who care about how technology can make things better. If that sounds like you, let’s meet.', 'Say hello', '/contact')}${intro ? careerStory(intro, CAREER_KICKERS[intro.content_key] || 'CAREERS AT TECHNOEXPERT') : ''}<section class="section">${sectionIntro('OPEN ROLES', 'Good people make good work.', 'Explore current opportunities, or introduce yourself if you see a way we could work together.')}${jobs.length ? `<div class="job-list">${jobs.map(j => `<a class="job-row" href="/career/${esc(j.slug || slug(j.title))}"><div><span class="eyebrow">${esc(j.employment_type || 'OPEN POSITION')} · ${esc(j.location || '')}</span><h3>${esc(j.title)}</h3><p>${esc(j.description || '')}</p></div><b>View role ↗</b></a>`).join('')}</div>` : `<div class="empty-state">There are no published openings right now. We’re always glad to hear from thoughtful people. ${link('/contact', 'Introduce yourself ↗', 'text-link')}</div>`}</section>${chapters.map(item => careerStory(item, CAREER_KICKERS[item.content_key] || 'LIFE AT TECHNOEXPERT')).join('')}<section class="join-panel section"><span class="eyebrow">NOT SURE WHERE YOU FIT?</span><h2>Tell us what<br/>you care about.</h2>${link('/contact', 'Introduce yourself ↗', 'button')}</section>`) }
function jobDetail(job) { if (!job) return notFound(); shell(`${hero('CAREER · TECHNOEXPERT', esc(job.title), esc(job.description || 'Explore this opportunity and tell us a little about yourself.'), 'Back to careers', '/career')}<section class="section contact-layout"><div>${sectionIntro('THE OPPORTUNITY', esc(job.title), `${esc(job.employment_type || '')} · ${esc(job.location || '')}`)}<p class="article-copy">We are looking for thoughtful people who care about making useful technology. Share your details and a short note about your experience.</p></div><form id="application-form" class="contact-form"><input type="hidden" name="job_id" value="${esc(job.id)}"><label>Your name<input name="name" required autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Phone<input name="phone" autocomplete="tel"></label><label>Cover note<textarea name="cover_letter" rows="5"></textarea></label><label>CV (PDF, up to 5 MB)<input name="cv" type="file" accept="application/pdf,.pdf"></label><button class="button">Submit application ↗</button><p class="form-note" aria-live="polite">Your application will be sent securely. CV files are private.</p></form></section>`); document.querySelector('#application-form').onsubmit = async e => { e.preventDefault(); const f = e.target, b = f.querySelector('button'); b.disabled = true; try { await api('/public/applications/with-cv', { method: 'POST', body: new FormData(f) }); f.reset(); f.querySelector('.form-note').textContent = 'Thanks for applying. Your application has been received.' } catch (err) { f.querySelector('.form-note').textContent = `Unable to submit: ${err.message}` } finally { b.disabled = false } } }
function coordinatesFromText(value) {
  const match = String(value || '').match(/(-?\d{1,3}(?:\.\d+)?),\s*(-?\d{1,3}(?:\.\d+)?)/);
  if (!match) return null;
  const lat = Number(match[1]), lng = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}
function locationPoint(location) {
  if (!location) return null;
  const stated = String(location.latitude ?? '').trim() !== '' && String(location.longitude ?? '').trim() !== '';
  const lat = Number(location.latitude), lng = Number(location.longitude);
  if (stated && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
  return coordinatesFromText(location.map_url);
}
function publishedLocations() { return (siteLocations || []).filter(x => String(x.status || 'published') === 'published') }
function primaryLocation() { const all = publishedLocations(); return all.find(x => Number(x.is_primary) === 1) || all[0] || null }
function locationLabel(location) { return location ? (location.title || 'Our location') : (siteSettings.contact_location || 'Location details coming soon') }
function locationAddress(location) { return location && location.address ? location.address : 'Working with teams near and far.' }
function locationMapUrl(location) {
  const point = locationPoint(location), custom = normalizeUrl(location?.map_url);
  if (custom) return custom;
  return point ? `https://www.openstreetmap.org/?mlat=${point.lat}&mlon=${point.lng}#map=16/${point.lat}/${point.lng}` : '';
}
function contactMap() {
  const all = publishedLocations(), primary = primaryLocation(), point = locationPoint(primary);
  const openUrl = primary ? locationMapUrl(primary) : '';
  const frame = point ? `<div class="map-panel has-map"><iframe class="map-frame" title="Map showing ${esc(locationLabel(primary))}" src="https://www.openstreetmap.org/export/embed.html?bbox=${(point.lng - .012).toFixed(4)}%2C${(point.lat - .012).toFixed(4)}%2C${(point.lng + .012).toFixed(4)}%2C${(point.lat + .012).toFixed(4)}&amp;layer=mapnik&amp;marker=${point.lat}%2C${point.lng}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>` : '';
  const detail = `<div class="location-detail">${sectionIntro('OUR LOCATION', esc(locationLabel(primary)), esc(locationAddress(primary)))}${point ? `<div class="location-facts"><div><span>COORDINATES</span><b>${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}</b></div></div>` : ''}${openUrl ? `<a class="button location-directions" href="${safeHref(openUrl)}"${/^https?:/i.test(openUrl) ? ' target="_blank" rel="noopener noreferrer"' : ''}>Get directions ↗</a>` : ''}</div>`;
  const others = all.filter(x => x !== primary); const cards = others.length ? `<div class="location-list">${others.map((location, index) => { const link = locationMapUrl(location); return `<article class="location-card"><span class="eyebrow">${esc(String(index + 1).padStart(2, '0'))} · ${esc(Number(location.is_primary) === 1 ? 'MAIN OFFICE' : 'LOCATION')}</span><h3>${esc(location.title || 'Location')}</h3>${location.address ? `<p>${esc(location.address)}</p>` : ''}${link ? `<a class="text-link" href="${safeHref(link)}"${/^https?:/i.test(link) ? ' target="_blank" rel="noopener noreferrer"' : ''}>Open map ↗</a>` : ''}</article>` }).join('')}</div>` : '';
  return `<section class="location-section ${point ? '' : 'is-empty'}">${detail}${frame}${cards}</section>`;
}
function contact() { shell(`${hero('CONTACT TECHNOEXPERT', 'Let’s talk about<br/><span>what’s possible.</span>', 'Tell us a little about what you are working on. We will get back to you with a thoughtful next step.', 'Write a message', '#contact-form')}<section class="section contact-layout"><div>${sectionIntro('START A CONVERSATION', 'A good place to begin.', 'Share a few details and we’ll be in touch.')}<div class="contact-info"><span>PROJECTS & PARTNERSHIPS</span><b>Let’s make something useful.</b><small>Use the form to tell us about your idea, question, or challenge.</small></div></div><form id="contact-form" class="contact-form"><label>Your name<input name="name" required placeholder="How should we call you?"></label><label>Work email<input name="email" type="email" required placeholder="you@company.com"></label><label>What can we help with?<select name="interest"><option>Let’s explore an idea</option><optgroup label="Services">${content.services.map(s => `<option>${esc(s.title)}</option>`).join('')}</optgroup>${content.products.length ? '<optgroup label="Products">' + content.products.map(p => '<option value="Product inquiry: ' + esc(p.title) + '">' + esc(p.title) + '</option>').join('') + '</optgroup>' : ''}<option value="Other — custom order">Other — I’d like to order something custom</option></select></label><label>A little about your project<textarea name="message" rows="4" required placeholder="What are you hoping to make possible?"></textarea></label><button class="button" type="submit">Send your message ↗</button><p class="form-note" aria-live="polite">Your message is sent securely to the website API.</p></form></section>${contactMap()}`); document.querySelector('#contact-form')?.addEventListener('submit', async e => { e.preventDefault(); const form = e.target, button = form.querySelector('button'); button.disabled = true; try { await api('/public/inquiries', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) }); form.reset(); form.querySelector('.form-note').textContent = 'Thank you. Your inquiry has been received.' } catch (err) { form.querySelector('.form-note').textContent = `Unable to send yet: ${err.message}` } finally { button.disabled = false } }); }
function notFound() { shell(`${hero('PAGE NOT FOUND', 'This path is<br/><span>still being built.</span>', 'Let’s get you back to the good stuff.', 'Go home', '/')}`) }
async function admin() { try { await api('/auth/me') } catch (error) { if (error.status === 401 || error.status === 403) { adminLogin(error.status === 403 ? 'Your session is no longer valid. Please sign in again.' : ''); return } sessionProblem(error); return } adminPanel() }
function sessionProblem(error) { app.innerHTML = `<main class="login-wrap"><a class="brand" href="/"><span class="brand-mark">T<span>·</span></span><span>TECHNO<span class="brand-light">EXPERT</span></span></a><section class="login-card"><span class="eyebrow">CONNECTION ISSUE</span><h1>We couldn’t verify your session.</h1><p>${esc(error.status === 429 ? 'Too many requests in a short time. Wait a moment, then try again.' : (error.message || 'The server did not respond.'))}</p><button class="button" id="retry-session">Try again ↗</button></section></main>`; document.querySelector('#retry-session').onclick = () => admin() }
function adminLogin(message = '') { app.innerHTML = `<main class="login-wrap"><a class="brand" href="/"><span class="brand-mark">T<span>·</span></span><span>TECHNO<span class="brand-light">EXPERT</span></span></a><form id="login-form" class="login-card"><span class="eyebrow">SECURE CONTENT STUDIO</span><h1>Welcome back.</h1><p>Sign in to manage your website content.</p><label>Email<input name="email" type="email" required autocomplete="username"></label><label>Password<input name="password" type="password" required autocomplete="current-password"></label><button class="button">Sign in ↗</button><small class="login-message">${esc(message)}</small></form></main>`; document.querySelector('#login-form').onsubmit = async e => { e.preventDefault(); const btn = e.target.querySelector('button'); btn.disabled = true; try { await api('/auth/login', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(e.target))) }); adminPanel() } catch (err) { adminLogin(err.message) } finally { btn.disabled = false } } }
function save() { localStorage.setItem(storeKey, JSON.stringify(content)) }
async function adminPanel() {
  const collections = ['services', 'serviceCategories', 'products', 'productCategories', 'resources', 'resourceCategories', 'careerContent', 'team', 'jobs', 'faqs', 'industries', 'projects', 'feedback', 'locations', 'serviceCapabilities', 'servicePackages', 'serviceStats', 'servicePartners', 'productModules', 'productPackages', 'productStats', 'productPartners', 'productUsers', 'homeSections', 'settings', 'navigationItems', 'footerSections', 'footerItems', 'aboutContent', 'journey', 'seo', 'users'];
  const labels = { services: 'Services', serviceCategories: 'Service categories', products: 'Products', productCategories: 'Product categories', resources: 'Resources', resourceCategories: 'Resource categories', careerContent: 'Career content', team: 'Team', jobs: 'Jobs', faqs: 'FAQs', industries: 'Industries', projects: 'Projects', feedback: 'Feedback', locations: 'Locations', serviceCapabilities: 'Service feature groups', servicePackages: 'Service packages', serviceStats: 'Service statistics', servicePartners: 'Service partners', productModules: 'Product content blocks', productPackages: 'Product packages', productStats: 'Product statistics', productPartners: 'Product partners', productUsers: 'Product users', homeSections: 'Home sections', settings: 'Site settings', navigationItems: 'Navigation', footerSections: 'Footer groups', footerItems: 'Footer links', aboutContent: 'About content', journey: 'Journey milestones', seo: 'SEO metadata', users: 'Administrators', audit: 'Audit log', inquiries: 'Inquiries', applications: 'Applications' };
  const navSprite = () => `<svg class="admin-sprite" aria-hidden="true" focusable="false"><symbol id="te-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></symbol><symbol id="te-grid" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></symbol><symbol id="te-layers" viewBox="0 0 24 24"><path d="m12 3.6 8.4 4.3L12 12.2 3.6 7.9Z"/><path d="m3.6 12.3 8.4 4.4 8.4-4.4"/><path d="m3.6 16.5 8.4 4.4 8.4-4.4"/></symbol><symbol id="te-layout" viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2.2"/><path d="M3.5 9.5h17M9.5 9.5v10"/></symbol><symbol id="te-inbox" viewBox="0 0 24 24"><path d="M3.5 13h4l1.4 2.6h6.2L16.5 13h4"/><path d="M5.9 4.8h12.2l2.4 8.2v4.4a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2v-4.4Z"/></symbol><symbol id="te-users" viewBox="0 0 24 24"><circle cx="9.2" cy="8.4" r="3.2"/><path d="M3.6 19.2c.3-2.9 2.7-4.9 5.6-4.9s5.3 2 5.6 4.9"/><path d="M16.2 5.6a3 3 0 0 1 0 5.7"/><path d="M17.4 14.6c1.9.7 3.1 2.3 3.3 4.6"/></symbol><symbol id="te-pulse" viewBox="0 0 24 24"><path d="M3 12.5h3.6l2.6-6.5 4.1 12.4 2.6-5.9H21"/></symbol><symbol id="te-gear" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.1"/><path d="M12 3.4v2.3M12 18.3v2.3M4.8 7.9l2 1.2M17.2 14.9l2 1.2M4.8 16.1l2-1.2M17.2 9.1l2-1.2"/></symbol></svg>`;
  const navIcon = name => `<svg class="admin-ico" aria-hidden="true" focusable="false"><use href="#te-${name}"></use></svg>`;
  const navIcons = { overview: 'grid', inquiries: 'inbox', applications: 'users', audit: 'pulse', users: 'users', settings: 'gear', homeSections: 'layout', aboutContent: 'layout', navigationItems: 'layout', footerSections: 'layout', footerItems: 'layout', seo: 'layout', careerContent: 'layout' };
  const iconFor = key => navIcons[key] || 'layers';
  app.innerHTML = `<div class="admin-shell">${navSprite()}<aside class="admin-side"><div class="admin-side-head"><a class="brand admin-brand" href="/"><span class="brand-mark">T<span>·</span></span><span>TECHNO<span class="brand-light">EXPERT</span></span></a><span class="admin-status"><i></i>Live</span></div><label class="admin-search">${navIcon('search')}<input id="admin-nav-search" type="search" placeholder="Find a section" aria-label="Find a section" autocomplete="off"></label><nav class="admin-nav-scroll" id="admin-nav"><div class="admin-group">WORKSPACE</div><button class="admin-nav active" data-type="overview">${navIcon('grid')}<em>Dashboard</em></button><div class="admin-group">WEBSITE CONTENT</div>${collections.map(k => `<button class="admin-nav" data-type="${k}">${navIcon(iconFor(k))}<em>${labels[k] || k[0].toUpperCase() + k.slice(1)}</em></button>`).join('')}<div class="admin-group">BUSINESS</div><button class="admin-nav" data-type="inquiries">${navIcon('inbox')}<em>Inquiries</em></button><button class="admin-nav" data-type="applications">${navIcon('users')}<em>Applications</em></button><button class="admin-nav" data-type="audit">${navIcon('pulse')}<em>Audit log</em></button></nav><div class="admin-side-foot"><a class="admin-back" href="/">↖ View website</a></div></aside><main class="admin-main" id="admin-main"><header class="admin-topbar"><div class="admin-crumb"><span>Content studio</span><b id="admin-crumb">Dashboard</b></div><div class="admin-topbar-actions"><span class="admin-status"><i></i>CMS connected</span><button id="logout" class="admin-pill">Sign out ↗</button></div></header><div class="admin-content"><div class="admin-header"><div><span class="eyebrow">ORACLE CMS · AUTHENTICATED SESSION</span><h1 id="admin-welcome">Your workspace.</h1><p id="admin-description">Manage the content and business activity for TECHNOEXPERT.</p></div></div><div class="admin-stats" id="admin-stats"></div><section class="admin-editor"><div class="editor-heading"><div><span class="eyebrow">CONTENT MANAGEMENT</span><div class="editor-title-row"><h2 id="admin-title">Overview</h2><span class="editor-count" id="admin-count" hidden></span></div></div><button class="button" id="add-item" hidden>＋ Add content</button></div><div id="admin-table"></div></section></div></main></div>`;
  let type = 'overview', list = []; const labelsByType = { ...labels }; const label = k => labelsByType[k] || k[0].toUpperCase() + k.slice(1); const load = async () => { if (type === 'overview') { const d = await api('/admin/dashboard'); document.querySelector('#admin-stats').innerHTML = Object.entries(d).map(([k, v]) => `<article><span>${esc(k.replace(/([A-Z])/g, ' $1').toUpperCase())}</span><b>${esc(v)}</b><small>Current records</small></article>`).join(''); document.querySelector('#admin-title').textContent = 'Overview'; document.querySelector('#admin-crumb').textContent = 'Dashboard'; document.querySelector('#admin-count').hidden = true; document.querySelector('#add-item').hidden = true; document.querySelector('#admin-table').innerHTML = '<div class="empty-state">Your Oracle CMS is connected. Select a section to manage its records.</div>'; return } document.querySelector('#admin-stats').innerHTML = ''; document.querySelector('#admin-title').textContent = label(type); document.querySelector('#admin-crumb').textContent = label(type); document.querySelector('#add-item').hidden = ['inquiries', 'applications', 'audit'].includes(type); const endpoint = type === 'inquiries' ? '/admin/inquiries' : type === 'applications' ? '/admin/applications' : type === 'audit' ? '/admin/audit' : `/admin/${type}`; const r = await api(['inquiries', 'applications', 'audit'].includes(type) ? endpoint : endpoint + '?limit=100'); const rows = Array.isArray(r.data) ? r.data : []; list = [...new Map(rows.map((row, index) => [row.id ?? `row-${index}`, row])).values()]; render() };
  const rowTitle = x => type === 'audit' ? `${String(x.action || 'change').toUpperCase()} · ${String(x.entity_type || '').replace(/^TE_/, '').replace(/_/g, ' ')}` : type === 'users' ? (x.display_name || x.email || 'Administrator') : type === 'productStats' ? (x.stat_value || x.label || 'Product statistic') : (x.title || x.name || x.applicant_name || x.organization_name || x.file_name || x.setting_key || x.label || x.content_key || x.year_label || 'Website record');
  const rowMeta = x => type === 'audit' ? [x.created_at ? new Date(x.created_at).toLocaleString() : '', x.entity_id ? `record ${x.entity_id}` : '', x.admin_id ? `admin ${x.admin_id}` : ''].filter(Boolean).join(' · ') : type === 'users' ? (x.email || x.status || '') : type === 'inquiries' ? [String(x.status || '').replace(/_/g, ' '), x.email, x.interest].filter(Boolean).join(' · ') : type === 'applications' ? [String(x.status || '').replace(/_/g, ' '), x.job_title, x.email].filter(Boolean).join(' · ') : type === 'footerItems' ? (x.section_title || 'Group removed') : type === 'industries' ? `Row ${x.display_row || 1}` : (x.section_key || x.category || x.status || label(type));
  const rowDetail = x => type === 'audit' ? String(x.details || '—').slice(0, 140) : type === 'users' ? (x.status || '—') : type === 'industries' ? (x.logo_url || '—') : (x.description || x.scope || x.message || x.cover_letter || x.email || x.url || x.setting_value || x.label || '—');
  const render = () => { const isInbox = ['inquiries', 'applications'].includes(type); const counter = document.querySelector('#admin-count'); if (counter) { counter.hidden = !list.length; counter.textContent = `${list.length} ${list.length === 1 ? 'record' : 'records'}` } document.querySelector('#admin-table').innerHTML = list.length ? `<div class="table-head"><span>RECORD</span><span>DETAILS</span><span>ACTION</span></div>${list.map((x, i) => `<div class="table-row" data-id="${esc(x.id ?? '')}"><div><b>${esc(rowTitle(x))}</b><small>${esc(rowMeta(x))}</small></div><p>${esc(rowDetail(x))}</p><div>${isInbox ? `<button class="row-action view" data-i="${i}">View</button><button class="row-action status" data-i="${i}">Update status</button>` : type === 'audit' ? '' : `<button class="row-action edit" data-i="${i}">Edit</button><button class="row-action delete" data-i="${i}">Delete</button>`}</div></div>`).join('')}` : `<div class="empty-state">No ${esc(label(type).toLowerCase())} yet. ${['inquiries', 'applications', 'audit'].includes(type) ? 'New activity will appear here.' : 'Add the first record when ready.'}</div>` };
  const configs = { services: ['title', 'slug', 'category_id', 'description', 'long_description', 'tag', 'hero_image_url', 'icon', 'why_choose', 'status', 'sort_order'], products: ['title', 'slug', 'category_id', 'description', 'long_description', 'tag', 'hero_image_url', 'benefit', 'connections_heading', 'connections_description', 'why_heading', 'why_description', 'modules_heading', 'modules_description', 'mobile_apps_heading', 'mobile_apps_description', 'packages_heading', 'packages_description', 'partners_heading', 'users_heading', 'stats_heading', 'testimonials_heading', 'cta_heading', 'cta_description', 'cta_button_label', 'cta_button_url', 'status', 'sort_order', 'is_featured'], resources: ['title', 'slug', 'category_id', 'description', 'category', 'body', 'author', 'status', 'sort_order', 'is_featured'], team: ['title', 'description', 'role', 'photo_url', 'status', 'sort_order'], jobs: ['title', 'description', 'location', 'employment_type', 'status', 'sort_order'], serviceCategories: ['title', 'slug', 'status', 'sort_order'], productCategories: ['title', 'slug', 'status', 'sort_order'], resourceCategories: ['title', 'slug', 'status', 'sort_order'], careerContent: ['content_key', 'title', 'body'], faqs: ['title', 'description', 'status', 'sort_order'], industries: ['title', 'logo_url', 'display_row'], projects: ['title', 'description', 'category', 'image_url', 'status', 'sort_order'], feedback: ['title', 'description', 'person_name', 'designation', 'organization', 'service_id', 'product_id', 'status', 'sort_order'], locations: ['title', 'address', 'latitude', 'longitude', 'map_url', 'is_primary', 'status', 'sort_order'], serviceCapabilities: ['service_id', 'title', 'description', 'features', 'sort_order'], servicePackages: ['service_id', 'name', 'customer_type', 'scope', 'features', 'starting_price', 'status', 'sort_order'], serviceStats: ['service_id', 'stat_value', 'label', 'sort_order', 'status'], servicePartners: ['service_id', 'name', 'logo_url', 'website_url', 'status', 'sort_order'], productModules: ['product_id', 'section_key', 'title', 'description', 'features', 'image_url', 'sort_order'], productPackages: ['product_id', 'name', 'customer_type', 'scope', 'features', 'starting_price', 'status', 'sort_order'], productStats: ['product_id', 'stat_value', 'label', 'sort_order', 'status'], productPartners: ['product_id', 'name', 'logo_url', 'website_url', 'status'], productUsers: ['product_id', 'organization_name', 'logo_url', 'website_url', 'status'], homeSections: ['section_key', 'title', 'subtitle', 'content_json', 'sort_order', 'is_visible'], settings: ['setting_key', 'setting_value', 'is_public'], navigationItems: ['menu_id', 'label', 'url', 'sort_order', 'is_visible'], footerSections: ['title', 'sort_order', 'is_visible'], footerItems: ['section_id', 'label', 'value', 'url', 'sort_order'], aboutContent: ['content_key', 'title', 'body', 'image_url'], journey: ['year_label', 'title', 'description', 'sort_order', 'status'], media: ['file_name', 'mime_type', 'storage_key', 'public_url', 'alt_text', 'file_size', 'is_private'], seo: ['entity_type', 'entity_id', 'title', 'description', 'canonical_url', 'og_image_url', 'robots'] };
  const cmsLabels = { title: 'Title', slug: 'URL slug', category_id: 'Category', description: 'Short description', long_description: 'Full product introduction', tag: 'Category / eyebrow', hero_image_url: 'Hero image', icon: 'Icon', why_choose: 'Section heading', status: 'Publishing status', sort_order: 'Display order', benefit: 'Product promise / key outcome', connections_heading: 'How it connects heading', connections_description: 'How it connects introduction', why_heading: 'Detailed features heading', why_description: 'Detailed features introduction', modules_heading: 'Modules heading', modules_description: 'Modules introduction', mobile_apps_heading: 'Mobile apps heading', mobile_apps_description: 'Mobile apps introduction', packages_heading: 'Packages heading', packages_description: 'Packages introduction', partners_heading: 'Partners heading', users_heading: 'Users heading', stats_heading: 'Statistics heading', testimonials_heading: 'Testimonials heading', cta_heading: 'Closing call-to-action heading', cta_description: 'Closing call-to-action text', cta_button_label: 'Call-to-action button text', cta_button_url: 'Call-to-action button URL', is_featured: 'Feature this item', category: 'Category / type', body: 'Full content', author: 'Author', role: 'Role / position', photo_url: 'Portrait image', location: 'Location', address: 'Street address', latitude: 'Latitude', longitude: 'Longitude', map_url: 'Map link', is_primary: 'Show this map on the contact page', employment_type: 'Employment type', content_key: 'Content key', service_id: 'Service', product_id: 'Product', name: 'Package name', customer_type: 'Package tier / audience', scope: 'Package summary', features: 'Features (one per line)', starting_price: 'Price label', stat_value: 'Metric value', label: 'Link label / metric label', person_name: 'Person name', designation: 'Designation', organization: 'Organization', organization_name: 'Organization name', logo_url: 'Logo image', image_url: 'Image', display_row: 'Row to appear', website_url: 'Website URL', section_key: 'Content group', subtitle: 'Supporting text', content_json: 'Structured content (JSON)', setting_key: 'Setting key', setting_value: 'Setting value', is_public: 'Visible to visitors', menu_id: 'Navigation menu ID', parent_id: 'Parent navigation item ID', url: 'Link URL', is_visible: 'Visible on site', section_id: 'Footer group', value: 'Value', year_label: 'Year / date', email: 'Administrator email', display_name: 'Display name', password: 'Password', entity_type: 'Content type', entity_id: 'Content record ID', canonical_url: 'Canonical URL', og_image_url: 'Social sharing image', robots: 'Search engine instructions', alt_text: 'Image description (alt text)' };
  const cmsHelp = { slug: 'Leave blank to generate it from the title. Identical titles get -2, -3 added automatically so every save succeeds. The slug becomes part of the public URL.', long_description: 'Shown beneath the product hero as the full introduction.', hero_image_url: 'Upload a PNG, JPEG, or WebP image (up to 8 MB).', photo_url: 'Upload a PNG, JPEG, or WebP image (up to 8 MB).', logo_url: 'Upload a PNG, JPEG, or WebP image (up to 8 MB).', image_url: 'Upload a PNG, JPEG, or WebP image (up to 8 MB).', og_image_url: 'Upload a PNG, JPEG, or WebP image (up to 8 MB).', display_row: 'Choose which of the 4 rows this industry logo appears in.', connections_heading: 'Heading for the stakeholder / workflow overview.', connections_description: 'Short introduction shown above the connection items.', why_heading: 'Heading above detailed feature sections.', why_description: 'Introduction shown above detailed feature sections.', modules_heading: 'Heading above the product modules.', modules_description: 'Introduction shown above product modules.', mobile_apps_heading: 'Heading above mobile-app features.', mobile_apps_description: 'Introduction shown above mobile-app features.', packages_heading: 'Heading above the available plans.', packages_description: 'Introduction shown above the packages.', cta_button_url: 'Use a contact URL, demo page, phone link, or other public URL.', features: 'Enter one feature per line. Each line is displayed as a checkmarked item.', status: 'Draft content is saved but hidden from public pages.', sort_order: 'Lower numbers appear first.', content_json: 'Enter valid JSON. Leave blank if this section does not need structured data.', is_public: 'Only enable this for values the public website may read.', service_id: 'Select the service this record belongs to.', product_id: 'Select the product this record belongs to.', alt_text: 'Describe important information in the image for screen-reader users.', address: 'Shown beneath the location name on the contact page.', latitude: 'Decimal degrees, for example 23.810331. Latitude is the first number in a Google Maps link.', longitude: 'Decimal degrees, for example 90.412521. Pasting a map link into the field below fills both automatically.', map_url: 'Optional. Paste a Google Maps or OpenStreetMap link — its coordinates fill the fields above, and “Open in maps” uses it.', is_primary: 'The main office is the large map on the contact page. Leave all unticked to use the first location.' };
  const cmsTextareas = new Set(['description', 'long_description', 'connections_description', 'why_description', 'modules_description', 'mobile_apps_description', 'packages_description', 'cta_description', 'why_choose', 'body', 'scope', 'features', 'subtitle', 'content_json', 'setting_value', 'address']);
  const cmsNumbers = new Set(['sort_order', 'service_id', 'product_id', 'menu_id', 'parent_id', 'section_id', 'file_size', 'entity_id', 'category_id', 'display_row']);
  const cmsDecimals = new Set(['latitude', 'longitude']);
  const cmsChecks = new Set(['is_visible', 'is_public', 'is_private', 'is_featured', 'is_primary']);
  const cmsImages = new Set(['hero_image_url', 'photo_url', 'logo_url', 'image_url', 'og_image_url']);
  const cmsRequired = { services: ['title', 'description'], products: ['title', 'description'], resources: ['title', 'description', 'body'], team: ['title', 'role'], jobs: ['title', 'description'], faqs: ['title', 'description'], industries: ['title', 'logo_url', 'display_row'], projects: ['title', 'description'], feedback: ['title', 'description'], serviceCategories: ['title'], productCategories: ['title'], resourceCategories: ['title'], careerContent: ['content_key'], serviceCapabilities: ['service_id', 'title'], servicePackages: ['service_id', 'name'], serviceStats: ['service_id', 'stat_value', 'label'], servicePartners: ['service_id', 'name'], productModules: ['product_id', 'section_key', 'title'], productPackages: ['product_id', 'name'], productStats: ['product_id', 'stat_value', 'label'], productPartners: ['product_id', 'name'], productUsers: ['product_id', 'organization_name'], homeSections: ['section_key', 'title'], settings: ['setting_key'], navigationItems: ['label', 'url'], footerSections: ['title'], footerItems: ['section_id', 'label'], aboutContent: ['content_key', 'title'], journey: ['title'], locations: ['title'], seo: ['entity_type', 'entity_id'] };
  async function getRelationOptions(key) { const relations = { service_id: ['services', 'title'], product_id: ['products', 'title'], section_id: ['footerSections', 'title'], parent_id: ['navigationItems', 'label'], category_id: [type === 'services' ? 'serviceCategories' : type === 'products' ? 'productCategories' : 'resourceCategories', 'title'] }; const rel = relations[key]; if (!rel) return null; try { const r = await api('/admin/' + rel[0]); return (r.data || []).map(x => ({ value: x.id, label: x[rel[1]] || x.name || ('Record ' + x.id) })) } catch { return [] } }
  async function saveSiteSetting(key, value) { if (value === undefined) return; const rows = (await api('/admin/settings')).data || []; const existing = rows.find(row => row.setting_key === key); const body = JSON.stringify({ setting_key: key, setting_value: String(value), is_public: 1 }); return existing ? api('/admin/settings/' + existing.id, { method: 'PATCH', body }) : api('/admin/settings', { method: 'POST', body }) }
  function showCmsEditor({ heading, fields, onSave, saveText = 'Save changes' }) {
    if (document.querySelector('.cms-modal-backdrop')) return;
    const overlay = document.createElement('div'); document.body.append(overlay); const modalRoot = createRoot(overlay); let closed = false;
    const close = () => { if (closed) return; closed = true; modalRoot.unmount(); overlay.remove() };
    const save = async values => { if (fields.some(field => field.key === 'slug') && !String(values.slug ?? '').trim()) { const generated = slug(String(values.title || '').trim()); if (generated) values.slug = generated } const saved = await onSave(values); close(); refreshAfterSave(saved); return saved };
    flushSync(() => modalRoot.render(<CmsEditorDialog heading={heading} fields={fields} onSave={save} onClose={close} saveText={saveText} entityType={type} isExistingUser={type === 'users' && !fields.some(field => field.key === 'email')} />));
  }
  function showInboxDetail(item) {
    if (document.querySelector('.cms-modal-backdrop')) return;
    const overlay = document.createElement('div'); document.body.append(overlay); const modalRoot = createRoot(overlay); let closed = false;
    const close = () => { if (closed) return; closed = true; modalRoot.unmount(); overlay.remove() };
    const endpoint = type === 'inquiries' ? `/admin/inquiries/${item.id}` : `/admin/applications/${item.id}`;
    const saveStatus = async status => { await api(endpoint, { method: 'PATCH', body: JSON.stringify({ status }) }); await load() };
    flushSync(() => modalRoot.render(<InboxDetailDialog kind={type} item={item} onSaveStatus={saveStatus} onClose={close} />));
  }
  async function refreshAfterSave(saved) {
    try { await load() } catch (error) { const box = document.querySelector('#admin-table'); if (box) { const note = document.createElement('p'); note.className = 'cms-form-error'; note.textContent = `Your change was saved, but the list could not refresh (${error.message || 'network error'}). Reload the page to see it.`; box.prepend(note) } return }
    const id = saved && typeof saved === 'object' ? saved.id : undefined;
    if (!id) return;
    const row = document.querySelector(`#admin-table .table-row[data-id="${id}"]`);
    if (!row) return;
    row.classList.add('is-new'); row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    setTimeout(() => row.classList.remove('is-new'), 3200);
  }
  async function edit(item = {}) {
    if (type === 'media' && !item.id) { const picker = document.createElement('input'); picker.type = 'file'; picker.accept = 'image/png,image/jpeg,image/webp'; picker.onchange = () => { const file = picker.files?.[0]; if (!file) return; showCmsEditor({ heading: 'Add an image', fields: [{ key: 'alt_text', label: 'Image description (alt text)', kind: 'textarea', wide: true, required: true, hint: cmsHelp.alt_text }], onSave: async values => { const body = new FormData(); body.append('file', file); body.append('alt_text', values.alt_text); await api('/admin/media/upload', { method: 'POST', body }) }, saveText: 'Upload image' }) }; picker.click(); return }
    const keys = type === 'users' ? (item.id ? ['display_name', 'status', 'password'] : ['email', 'display_name', 'password', 'role']) : (configs[type] || []), fields = [];
    for (const key of keys) { let kind = cmsImages.has(key) ? 'image' : cmsTextareas.has(key) ? 'textarea' : cmsNumbers.has(key) ? 'number' : cmsDecimals.has(key) ? 'decimal' : cmsChecks.has(key) ? 'check' : 'text', options = null; const required = (cmsRequired[type] || []).includes(key) || ['status', 'section_key', 'display_row', 'entity_type'].includes(key) || (type === 'users' && (!item.id ? ['email', 'display_name', 'password', 'role'] : ['display_name', 'status']).includes(key)); if (key === 'status') { kind = 'select'; options = type === 'users' ? [['active', 'Active'], ['disabled', 'Disabled'], ['locked', 'Locked']] : type === 'jobs' ? [['draft', 'Draft'], ['open', 'Open'], ['closed', 'Closed']] : [['draft', 'Draft'], ['published', 'Published'], ['archived', 'Archived']] } else if (key === 'role' && type === 'users') { kind = 'select'; options = [['content_editor', 'Content editor'], ['admin', 'Administrator']] } else if (key === 'employment_type') { kind = 'select'; options = [['full_time', 'Full time'], ['part_time', 'Part time'], ['contract', 'Contract'], ['internship', 'Internship']] } else if (key === 'entity_type') { kind = 'select'; options = [['default', 'Site default'], ['page', 'Page'], ['service', 'Service'], ['product', 'Product'], ['resource', 'Resource']] } else if (key === 'robots') { kind = 'select'; options = [['index,follow', 'Index and follow'], ['noindex,follow', 'No index, follow links'], ['noindex,nofollow', 'No index or follow links']] } else if (key === 'section_key' && type === 'productModules') { kind = 'select'; options = [['connectivity', 'How it connects'], ['feature', 'Detailed feature'], ['module', 'Product module'], ['mobile_app', 'Mobile app feature']] } else if (key === 'display_row') { kind = 'select'; options = [[1, 'Row 1 (Left → Right)'], [2, 'Row 2 (Right → Left)'], [3, 'Row 3 (Left → Right)'], [4, 'Row 4 (Left → Right)']] } else if (cmsNumbers.has(key)) { const relation = await getRelationOptions(key); if (relation && relation.length) { kind = 'select'; options = relation } } if (options) options = options.map(option => Array.isArray(option) ? { value: option[0], label: option[1] } : option); if (kind === 'select' && options && String(item[key] ?? '') !== '' && !options.some(option => String(option.value) === String(item[key]))) options = [{ value: item[key], label: `Currently saved (ID ${item[key]})` }, ...options]; if (key === 'email') kind = 'email'; if (key === 'password') kind = 'password'; if (key === 'published_at') kind = 'date'; const fieldLabel = type === 'footerItems' && key === 'value' ? 'Link text (optional)' : type === 'footerItems' && key === 'label' ? 'Link label (e.g. Facebook)' : type === 'industries' && key === 'title' ? 'Industry name' : type === 'industries' && key === 'logo_url' ? 'Industry logo' : (type === 'users' && key === 'status') ? 'Account status' : (cmsLabels[key] || key.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase())); fields.push({ key, numeric: cmsNumbers.has(key) || cmsDecimals.has(key), label: fieldLabel, value: item[key] ?? (key === 'status' ? 'draft' : key === 'role' && type === 'users' ? 'content_editor' : key === 'display_row' ? 1 : key === 'section_key' && type === 'productModules' ? 'module' : key === 'entity_id' && type === 'seo' ? 0 : cmsChecks.has(key) ? 0 : key === 'sort_order' ? 0 : ''), kind, options, required, wide: cmsTextareas.has(key) || kind === 'image', hint: cmsHelp[key] || (type === 'footerSections' && key === 'title' ? 'Name this group “Follow us” or “Social” to display its links as an icon row in the footer.' : type === 'footerItems' && key === 'url' ? 'Paste the full web address, for example https://facebook.com/yourpage. A bare domain such as facebook.com/yourpage is converted automatically, and external links open in a new tab.' : type === 'footerItems' && key === 'value' ? 'Optional. Shown as the link text when the label is blank.' : kind === 'select' && !options.length && key === 'category_id' ? 'No categories exist yet. Leave this unassigned or add a category first.' : kind === 'select' && !options.length && ['service_id', 'product_id'].includes(key) ? 'Add a related record first, then select it here.' : kind === 'number' && ['service_id', 'product_id', 'menu_id', 'parent_id', 'section_id', 'category_id', 'entity_id'].includes(key) ? 'Enter the related record ID shown in its section.' : '') }) }
    if (type === 'homeSections') { const saved = readContentSettings(item.content_json); fields.push({ key: '__heading_size', label: 'Headline size', value: saved.heading_size || 'default', kind: 'select', options: [{ value: 'compact', label: 'Compact' }, { value: 'default', label: 'Default' }, { value: 'large', label: 'Large' }, { value: 'extra-large', label: 'Extra large' }], hint: 'Scales this section’s headline. The scroll-bend animation stays enabled at every size.' }); fields.push({ key: '__heading_align', label: 'Headline alignment', value: saved.heading_align || 'left', kind: 'select', options: [{ value: 'left', label: 'Left' }, { value: 'center', label: 'Middle' }, { value: 'right', label: 'Right' }], hint: 'Positions this section’s eyebrow, headline, and introduction.' }) }
    if (type === 'aboutContent' && String(item.content_key || '').toLowerCase() === 'founder') { let founderSettings = {}; try { const rows = (await api('/admin/settings')).data || []; rows.forEach(row => { founderSettings[row.setting_key] = row.setting_value }) } catch { founderSettings = {} } fields.push({ key: '__founder_name', label: 'Founder name', value: founderSettings.about_founder_name || '', kind: 'text', hint: 'Shown as the signature beneath the founder message. Leave blank to show “Founder, TECHNOEXPERT”.' }); fields.push({ key: '__founder_size', label: 'Founder title size', value: founderSettings.about_founder_heading_size || 'default', kind: 'select', options: [{ value: 'extra-small', label: 'Extra small' }, { value: 'small', label: 'Small' }, { value: 'compact', label: 'Compact' }, { value: 'default', label: 'Default' }, { value: 'large', label: 'Large' }, { value: 'extra-large', label: 'Extra large' }], hint: 'Scales the founder title only. The message text keeps its normal size and the scroll-bend animation stays enabled.' }); fields.push({ key: '__founder_align', label: 'Founder text alignment', value: founderSettings.about_founder_heading_align || 'left', kind: 'select', options: [{ value: 'left', label: 'Left' }, { value: 'center', label: 'Middle' }, { value: 'right', label: 'Right' }], hint: 'Positions the founder message, signature, and headline in the about section.' }) }
    const singular = value => String(value).replace(/ies$/, 'y').replace(/([^s])s$/, '$1'); const title = singular(label(type)); showCmsEditor({ heading: (item.id ? 'Edit ' : 'Add ') + title, fields, onSave: values => { if (type === 'homeSections') { const size = values.__heading_size, align = values.__heading_align; delete values.__heading_size; delete values.__heading_align; const extra = readContentSettings(values.content_json); if (size) extra.heading_size = size; if (align) extra.heading_align = align; values.content_json = Object.keys(extra).length ? JSON.stringify(extra) : null } const founderSize = values.__founder_size, founderAlign = values.__founder_align, founderName = values.__founder_name; delete values.__founder_size; delete values.__founder_align; delete values.__founder_name; const request = item.id ? api('/admin/' + type + '/' + item.id, { method: 'PATCH', body: JSON.stringify(values) }) : api('/admin/' + type, { method: 'POST', body: JSON.stringify(values) }); if (founderSize === undefined && founderAlign === undefined && founderName === undefined) return request; return request.then(saved => Promise.all([saveSiteSetting('about_founder_heading_size', founderSize), saveSiteSetting('about_founder_heading_align', founderAlign), saveSiteSetting('about_founder_name', founderName)]).then(() => saved)) }, saveText: item.id ? 'Save changes' : 'Add content' })
  } const navSearch = document.querySelector('#admin-nav-search'); if (navSearch) navSearch.oninput = () => { const query = navSearch.value.trim().toLowerCase(); document.querySelectorAll('#admin-nav .admin-nav').forEach(button => { button.hidden = !!query && !button.textContent.toLowerCase().includes(query) }); document.querySelectorAll('#admin-nav .admin-group').forEach(group => { let next = group.nextElementSibling, visible = false; while (next && !next.classList.contains('admin-group')) { if (next.classList.contains('admin-nav') && !next.hidden) visible = true; next = next.nextElementSibling } group.hidden = !!query && !visible }) }; document.querySelectorAll('.admin-nav').forEach(button => button.addEventListener('click', async () => { type = button.dataset.type; const pane = document.querySelector('#admin-main'); if (pane) pane.scrollTop = 0; if (navSearch) { navSearch.value = ''; navSearch.dispatchEvent(new Event('input')) } document.querySelectorAll('.admin-nav').forEach(b => b.classList.toggle('active', b === button)); try { await load() } catch (e) { document.querySelector('#admin-title').textContent = label(type); document.querySelector('#admin-crumb').textContent = label(type); document.querySelector('#admin-table').innerHTML = `<div class="empty-state">${esc(e.message)}</div>` } })); document.querySelector('#add-item').onclick = () => edit(); document.querySelector('#admin-table').addEventListener('click', async e => { const item = list[Number(e.target.dataset.i)]; if (!item) return; try { if (e.target.classList.contains('delete')) { await api(`/admin/${type}/${item.id}`, { method: 'DELETE' }); await load() } else if (e.target.classList.contains('edit')) await edit(item); else if (e.target.classList.contains('view')) showInboxDetail(item); else if (e.target.classList.contains('status')) { const options = type === 'inquiries' ? [['new', 'New'], ['assigned', 'Assigned'], ['in_progress', 'In progress'], ['closed', 'Closed'], ['spam', 'Spam']] : [['received', 'Received'], ['reviewing', 'Reviewing'], ['shortlisted', 'Shortlisted'], ['rejected', 'Rejected'], ['hired', 'Hired']]; const endpoint = type === 'inquiries' ? `/admin/inquiries/${item.id}` : `/admin/applications/${item.id}`; showCmsEditor({ heading: 'Update ' + (type === 'inquiries' ? 'inquiry' : 'application'), fields: [{ key: 'status', label: 'Status', kind: 'select', options, value: item.status, required: true }], onSave: values => api(endpoint, { method: 'PATCH', body: JSON.stringify(values) }), saveText: 'Update status' }) } } catch (err) { const box = document.querySelector('#admin-table'); if (box) { const message = document.createElement('p'); message.className = 'cms-form-error'; message.textContent = err.message || 'The action could not be completed.'; box.prepend(message) } } }); document.querySelector('#logout').onclick = async () => { try { await api('/auth/logout', { method: 'POST' }) } finally { adminLogin() } }; try { await load() } catch (e) { document.querySelector('#admin-table').innerHTML = `<div class="empty-state">${esc(e.message)}</div>` }
}
const BEND_HEADLINES = '.page-hero .hero-copy h1,.section-intro h2,.product-copy h2,.closing h2,.founder-body h2,.join-panel h2,.detail-intro h1';
const BEND_SKIP = 'script,style,noscript,svg,select,textarea,input,option,iframe,canvas,video,code,pre,.brand,.footer-ghost,.nav-dropdown,[aria-hidden="true"],[data-bend-root]';
const bendMotion = { entries: [], frame: 0, value: 0, target: 0, lastY: 0, lastTime: 0, reduce: typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches };
function splitBendHeading(element, labelled) {
  const own = getComputedStyle(element);
  if ((own.webkitBackgroundClip || own.backgroundClip) === 'text') { element.classList.add('bend-accent'); return true }
  const clone = element.cloneNode(true);
  clone.querySelectorAll('br').forEach(br => br.replaceWith(' '));
  const label = String(clone.textContent || '').replace(/\s+/g, ' ').trim();
  if (!label) return false;
  const splitText = node => {
    const fragment = document.createDocumentFragment();
    String(node.nodeValue || '').split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) { fragment.append(part); return }
      const word = document.createElement('bend-word'); word.className = 'bend-word';
      if (labelled) word.setAttribute('aria-hidden', 'true');
      Array.from(part).forEach(character => { const glyph = document.createElement('bend-char'); glyph.className = 'bend-char'; glyph.textContent = character; word.append(glyph) });
      fragment.append(word);
    });
    node.replaceWith(fragment);
  };
  const walk = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) { splitText(child); return }
      if (child.nodeType !== 1 || child.tagName === 'BR') return;
      if (['INPUT', 'SELECT', 'TEXTAREA', 'OPTION', 'SCRIPT', 'STYLE', 'IFRAME', 'CANVAS', 'VIDEO', 'SVG'].includes(child.tagName)) return;
      if (child.getAttribute('aria-hidden') === 'true') return;
      const style = getComputedStyle(child);
      if ((style.webkitBackgroundClip || style.backgroundClip) === 'text') { child.classList.add('bend-accent'); if (labelled) child.setAttribute('aria-hidden', 'true'); return }
      walk(child);
    })
  };
  walk(element);
  if (!element.querySelector('.bend-char,.bend-accent')) return false;
  if (labelled) element.setAttribute('aria-label', label);
  return true;
}
function measureBendText() {
  bendMotion.entries.forEach(entry => {
    entry.chars.forEach(char => { char.node.style.transform = '' });
    const size = parseFloat(getComputedStyle(entry.el).fontSize) || 16;
    entry.amp = Math.min(16, Math.max(4.5, size * .16));
    entry.tilt = Math.min(8, Math.max(2.5, size * .3));
    const lines = [];
    entry.chars.forEach(char => {
      const box = char.node.getBoundingClientRect();
      let line = lines.find(candidate => Math.abs(candidate.top - box.top) < 10);
      if (!line) { line = { top: box.top, left: box.left, right: box.right, items: [] }; lines.push(line) }
      line.left = Math.min(line.left, box.left); line.right = Math.max(line.right, box.right); line.items.push({ char, box });
    });
    lines.forEach(line => {
      const middle = (line.left + line.right) / 2, half = Math.max(60, (line.right - line.left) / 2);
      line.items.forEach(({ char, box }) => { char.nx = Math.max(-1, Math.min(1, (box.left + box.width / 2 - middle) / half)); char.half = half });
    });
  });
}
function paintBendGlyphs(amount) {
  const viewport = window.innerHeight || 1;
  bendMotion.entries.forEach(entry => {
    const rect = entry.el.getBoundingClientRect();
    if (!rect.height) return;
    if (rect.top > viewport + 80 || rect.bottom < -80) {
      if (entry.active) { entry.chars.forEach(char => { char.node.style.transform = '' }); entry.active = false }
      return;
    }
    entry.active = true;
    const amp = amount * entry.amp;
    entry.chars.forEach(char => {
      const y = amp * (char.nx * char.nx - .34);
      const angle = Math.max(-entry.tilt, Math.min(entry.tilt, Math.atan(2 * amp * char.nx / char.half) * 57.2958));
      char.node.style.transform = `translate3d(0,${y.toFixed(2)}px,0) rotate(${angle.toFixed(2)}deg)`;
    });
  });
}
function stepBend() {
  bendMotion.frame = 0;
  if (bendMotion.reduce) { bendMotion.value = 0; bendMotion.target = 0; return }
  bendMotion.target *= .9;
  bendMotion.value += (bendMotion.target - bendMotion.value) * .12;
  if (Math.abs(bendMotion.value) < .0015 && Math.abs(bendMotion.target) < .0015) {
    bendMotion.value = 0; bendMotion.target = 0;
    paintBendGlyphs(0);
    return;
  }
  paintBendGlyphs(bendMotion.value);
  bendMotion.frame = requestAnimationFrame(stepBend);
}
function startBendLoop() { if (!bendMotion.frame) bendMotion.frame = requestAnimationFrame(stepBend) }
function trackBendScroll() {
  const now = performance.now();
  const y = window.scrollY;
  const elapsed = Math.max(12, now - (bendMotion.lastTime || now - 16));
  const velocity = (y - (bendMotion.lastY || y)) / elapsed;
  bendMotion.lastY = y; bendMotion.lastTime = now;
  bendMotion.target = Math.max(-1, Math.min(1, velocity * 1.35));
  startBendLoop();
}
function bendRoots() {
  const scope = document.querySelector('.site');
  if (!scope || !document.createTreeWalker) return [];
  const roots = [...scope.querySelectorAll('[data-bend-root]')];
  if (!document.createTreeWalker) return roots;
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || !node.nodeValue || !node.nodeValue.trim()) continue;
    if (parent.closest(BEND_SKIP)) continue;
    parent.dataset.bendRoot = 'on';
    roots.push(parent);
  }
  return roots;
}
function setupBendText() {
  const elements = bendMotion.reduce ? [] : bendRoots();
  const entries = [];
  elements.forEach(el => {
    const labelled = /^H[1-6]$/.test(el.tagName);
    if (!el.querySelector('.bend-char,.bend-accent') && !splitBendHeading(el, labelled)) return;
    const units = el.classList.contains('bend-accent') ? [el] : [...el.querySelectorAll('.bend-char,.bend-accent')];
    entries.push({ el, amp: 6, tilt: 6, active: false, chars: units.map(node => ({ node, nx: 0, half: 120 })) });
  });
  bendMotion.entries = entries;
  measureBendText();
  paintBendGlyphs(bendMotion.value);
}
function initBendText() {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  bendMotion.reduce = query.matches;
  window.addEventListener('scroll', trackBendScroll, { passive: true });
  window.addEventListener('resize', () => { measureBendText(); paintBendGlyphs(bendMotion.value) }, { passive: true });
  window.addEventListener('load', () => { measureBendText(); paintBendGlyphs(bendMotion.value) });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measureBendText(); paintBendGlyphs(bendMotion.value) });
  const onPreference = event => { bendMotion.reduce = event.matches; if (event.matches) { bendMotion.value = 0; bendMotion.target = 0; bendMotion.entries.forEach(entry => entry.chars.forEach(char => { char.node.style.transform = '' })) } setupBendText() };
  if (query.addEventListener) query.addEventListener('change', onPreference); else if (query.addListener) query.addListener(onPreference);
  setupBendText();
}
function observeBendyText() {
  document.querySelectorAll(BEND_HEADLINES).forEach((heading, index) => { heading.classList.add('bendy-text'); heading.style.setProperty('--text-delay', `${80 + Math.min(index * 55, 220)}ms`) });
  setupBendText();
}
const TECH_MODELS = ['cube', 'helix', 'layers', 'grid', 'globe'];
function techModel(kind) {
  if (kind === 'cube') return '<span class="tech-cube"><i></i><i></i><i></i><i></i><i></i><i></i><b></b></span>';
  if (kind === 'layers') return '<span class="tech-layers"><i></i><i></i><i></i></span>';
  if (kind === 'helix') {
    const strand = offset => Array.from({ length: 10 }, (_, i) => `<i${offset ? ' class="is-alt"' : ''} style="--i:${i};--a:${i * 36 + offset * 180}deg"></i>`).join('');
    return `<span class="tech-helix">${strand(0)}${strand(1)}</span>`;
  }
  if (kind === 'grid') return `<span class="tech-grid">${Array.from({ length: 30 }, (_, i) => `<i style="--x:${i % 6};--y:${Math.floor(i / 6)}"></i>`).join('')}</span>`;
  const meridians = [0, 30, 60, 90, 120, 150].map(angle => `<i class="tech-meridian" style="transform:rotateY(${angle}deg)"></i>`).join('');
  const latitudes = [-0.72, -0.42, 0, 0.42, 0.72].map(value => `<i class="tech-latitude" style="transform:translateY(${(value * 50).toFixed(1)}%) rotateX(90deg) scale(${Math.sqrt(1 - value * value).toFixed(3)})"></i>`).join('');
  const halo = secondary => `<span class="tech-halo-orbit${secondary ? ' tech-halo-orbit-b' : ''}"><span class="tech-halo${secondary ? ' tech-halo-2' : ''}"><i class="tech-spark"></i></span></span>`;
  return `<span class="tech-orb">${meridians}${latitudes}</span>${halo(false)}${halo(true)}<span class="tech-core"></span>`;
}
function techStructure(host, index) {
  const closing = host.matches('.closing');
  const kind = closing ? 'globe' : TECH_MODELS[index % TECH_MODELS.length];
  const variant = closing ? 'd' : ['a', 'b', 'c'][index % 3];
  const art = document.createElement('div');
  art.className = `tech-structure tech-structure-${variant} tech-model-${kind}`;
  art.setAttribute('aria-hidden', 'true');
  art.innerHTML = `<div class="tech-scene"><div class="tech-tilt${index % 2 ? ' is-flipped' : ''}">${techModel(kind)}</div></div>`;
  return art;
}
function setupSectionGraphics() {
  const site = document.querySelector('.site');
  if (site && !site.querySelector('.aurora')) {
    const aurora = document.createElement('div');
    aurora.className = 'aurora';
    aurora.setAttribute('aria-hidden', 'true');
    aurora.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    site.prepend(aurora);
  }
  document.querySelectorAll('.site main .section,.site main .closing,.site main .product-feature,.site main .service-closing').forEach((section, index) => {
    if (getComputedStyle(section).position === 'static') section.style.position = 'relative';
    if (!section.querySelector(':scope > .section-graphic')) {
      const art = document.createElement('div');
      art.className = 'section-graphic accent-' + (index % 3 + 1) + (index % 2 ? ' section-graphic-alt' : '');
      art.setAttribute('aria-hidden', 'true');
      art.innerHTML = '<span class="shape shape-orb"></span><span class="shape shape-ring"></span><span class="shape shape-cross"></span><span class="shape shape-dots"></span><span class="shape shape-line"></span>';
      section.prepend(art);
    }
    if (!section.querySelector(':scope > .tech-structure')) section.prepend(techStructure(section, index));
  });
}
function observeReveal() { const els = document.querySelectorAll('.reveal'); if (!('IntersectionObserver' in window)) { els.forEach(x => x.classList.add('visible')); observeBendyText(); return } const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target) } }), { threshold: .12 }); els.forEach(x => io.observe(x)); observeBendyText() }
function setupPremium() {
  document.querySelectorAll('.reveal').forEach(element => { const siblings = [...element.parentElement.children].filter(node => node.classList.contains('reveal')); element.style.setProperty('--i', String(Math.max(0, siblings.indexOf(element)))); });
  document.querySelectorAll('.industry-cloud').forEach(box => { if (!box.querySelector('.industry-row')) { box.classList.add('is-empty'); } else { box.classList.remove('is-empty'); } });
  const fine = window.matchMedia('(pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine) {
    document.querySelectorAll('.service-card,.product-card,.resource-card,.team-card,.job-card').forEach(card => { if (card.dataset.tilt === 'on') return; card.dataset.tilt = 'on'; card.addEventListener('pointermove', event => { const rect = card.getBoundingClientRect(); const px = (event.clientX - rect.left) / rect.width, py = (event.clientY - rect.top) / rect.height; card.style.setProperty('--mx', `${px * 100}%`); card.style.setProperty('--my', `${py * 100}%`); card.style.setProperty('--rx', `${(0.5 - py) * 4}deg`); card.style.setProperty('--ry', `${(px - 0.5) * 4}deg`); }); card.addEventListener('pointerleave', () => { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); }); });
    const art = document.querySelector('.hero-art');
    if (art && art.dataset.parallax !== 'on') { art.dataset.parallax = 'on'; const layers = [...art.querySelectorAll('.orb,.orbit,.orbit-core,.floating-chip')]; art.addEventListener('pointermove', event => { const rect = art.getBoundingClientRect(); const dx = (event.clientX - rect.left) / rect.width - 0.5, dy = (event.clientY - rect.top) / rect.height - 0.5; layers.forEach((layer, index) => { const depth = (index % 4 + 1) * 4; layer.style.translate = `${dx * depth}px ${dy * depth}px`; }); }); art.addEventListener('pointerleave', () => layers.forEach(layer => { layer.style.translate = '0px 0px'; })); }
  }
  const hero = document.querySelector('.page-hero');
  if (hero && !hero.querySelector('.scroll-cue')) { const cue = document.createElement('div'); cue.className = 'scroll-cue'; cue.setAttribute('aria-hidden', 'true'); cue.innerHTML = '<span></span><small>SCROLL</small>'; hero.append(cue); }
  document.querySelectorAll('.journey-timeline').forEach(timeline => { if (timeline.dataset.observed === 'on') return; timeline.dataset.observed = 'on'; if (!('IntersectionObserver' in window)) { timeline.classList.add('is-live'); return; } const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-live'); observer.disconnect(); } }), { threshold: .15 }); observer.observe(timeline); });
  setupSectionGraphics();
  setupCardAuras();
}
function setupPageTransitions() {
  if (document.querySelector('.page-curtain')) return;
  const curtain = document.createElement('div'); curtain.className = 'page-curtain'; curtain.setAttribute('aria-hidden', 'true'); curtain.innerHTML = '<span class="page-curtain-mark">T<span>·</span></span>';
  document.body.append(curtain);
  let pendingNavigation = 0;
  const cancelPendingNavigation = () => { if (pendingNavigation) { window.clearTimeout(pendingNavigation); pendingNavigation = 0 } };
  const revealPage = () => { cancelPendingNavigation(); curtain.classList.remove('is-leaving'); curtain.classList.add('is-open') };
  window.setTimeout(revealPage, 60);
  window.addEventListener('pageshow', revealPage);
  window.addEventListener('popstate', revealPage);
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a'); if (!link) return;
    const href = link.getAttribute('href') || '';
    if (!href || href.startsWith('#') || /^(https?:|mailto:|tel:)/i.test(href) || link.target || link.hasAttribute('download')) return;
    if (href.startsWith('/admin')) return;
    event.preventDefault();
    cancelPendingNavigation();
    curtain.classList.remove('is-open'); curtain.classList.add('is-leaving');
    pendingNavigation = window.setTimeout(() => { pendingNavigation = 0; location.href = href; }, 340);
  }, true);
}
const decodeSlug = value => { try { return decodeURIComponent(String(value || '')); } catch { return String(value || ''); } };
function renderRoute() { const routeSlug = decodeSlug(path.split('/').pop()); if (path === '/admin' || path === '/admin/login') { admin() } else if (path === '/') { home() } else if (path === '/about') { about() } else if (path === '/services') { services() } else if (path.startsWith('/services/')) { detail('service', content.services.find(x => (x.slug || slug(x.title)) === routeSlug)) } else if (path === '/products') { products() } else if (path.startsWith('/products/')) { detail('product', content.products.find(x => (x.slug || slug(x.title)) === routeSlug)) } else if (path === '/resources') { resources() } else if (path.startsWith('/resources/')) { resource(content.resources.find(x => (x.slug || slug(x.title)) === routeSlug)) } else if (path === '/careers' || path === '/career') { careers() } else if (path.startsWith('/career/')) { jobDetail(content.jobs.find(x => (x.slug || slug(x.title)) === routeSlug)) } else if (path === '/contact') { contact() } else notFound(); applyInquiryContext() }
function applyInquiryContext() { const params = new URLSearchParams(location.search), form = document.querySelector('#contact-form select'); if (!form) return; const service = params.get('service'), product = params.get('product'); if (service) { const item = content.services.find(x => (x.slug || slug(x.title)) === service); if (item) form.value = item.title } if (product) { const item = content.products.find(x => (x.slug || slug(x.title)) === product); if (item) { const value = `Product inquiry: ${item.title}`; if (![...form.options].some(o => o.value === value)) { const option = document.createElement('option'); option.value = value; option.textContent = value; form.append(option) } form.value = value } } }
if (path !== '/admin' && path !== '/admin/login') { const root = app.__teRoot || (app.__teRoot = createRoot(app)); flushSync(() => root.render(<ReactWebsite />)); }
renderRoute();
if(path!=='/admin'&&path!=='/admin/login'){setupPremium();setupPageTransitions();initBendText();}
function writeHeading(node,value){const title=String(value||'').trim();if(!title)return;const words=title.split(/\s+/);if(words.length<2){node.textContent=title;return}node.innerHTML=`${esc(words.slice(0,-1).join(' '))} <span>${esc(words[words.length-1])}</span>`}
function readContentSettings(value){try{const data=JSON.parse(String(value||'{}'));return data&&typeof data==='object'&&!Array.isArray(data)?data:{}}catch{return{}}}
const HEADING_SCALES={compact:.85,'extra-small':.5,small:.65,large:1.15,'extra-large':1.3};
function applySectionTypography(section,raw){if(!section)return;const settings=typeof raw==='string'?readContentSettings(raw):(raw||{});const align=['left','center','right'].includes(settings.heading_align)?settings.heading_align:'';const scale=HEADING_SCALES[settings.heading_size]||0;const copy=section.matches('.closing,.join-panel')?section:section.querySelector('.hero-copy,.product-copy,.section-intro');const heading=copy?.querySelector('h1,h2')||section.querySelector('h1,h2');if(heading)heading.style.zoom=scale?String(scale):'';const block=copy||heading;if(block)block.style.textAlign=align;if(copy&&copy.classList.contains('section-intro')){copy.style.marginLeft=!align||align==='left'?'':'auto';copy.style.marginRight=align==='center'?'auto':''}const actions=section.querySelector('.hero-actions');if(actions)actions.style.justifyContent=align==='center'?'center':''}
function applyHomepageConfig(rows){if(path!=='/'||!rows?.length)return;const main=document.querySelector('main');if(!main)return;const keys=['hero','services','industries','products','team','feature_work','feedback','resources','faq','cta'];const selectors={hero:'.page-hero',services:'.section-services',industries:'.industries',products:'.product-feature',team:'.team-section',feature_work:'.work-band',feedback:'.feedback',resources:'.resources-section',faq:'.faq-section',cta:'.closing'};const nodes=Object.fromEntries(keys.map(k=>[k,main.querySelector(selectors[k])]));const active=new Set(rows.map(row=>row.section_key?.toLowerCase()));keys.forEach(k=>{if(nodes[k])nodes[k].hidden=!active.has(k)});for(const row of rows){const key=row.section_key?.toLowerCase(),node=nodes[key];if(!node)continue;node.hidden=Number(row.is_visible)===0;if(row.title){const heading=node.querySelector('h1,h2');if(heading)writeHeading(heading,row.title)}if(row.subtitle){const paragraph=node.querySelector('.hero-copy>p,.section-intro>p,.product-copy>p,.closing>p');if(paragraph)paragraph.textContent=row.subtitle;else{const intro=node.querySelector('.section-intro');if(intro){const copy=document.createElement('p');copy.textContent=row.subtitle;intro.append(copy);const note=node.querySelector('.small-note');if(note)note.hidden=true}}}applySectionTypography(node,row.content_json)}const ordered=rows.slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)).map(row=>nodes[row.section_key?.toLowerCase()]).filter(Boolean);const rest=[...main.children].filter(node=>!ordered.includes(node));[...ordered,...rest].forEach(node=>main.append(node));observeBendyText()}
function applyAbout(){if(path!=='/about')return;const who=siteAbout.find(x=>x.content_key==='who_we_are');if(who){const panel=document.querySelector('.split-section');if(panel){const h=panel.querySelector('h2'),p=panel.querySelector('.section-intro>p');if(h&&who.title)h.textContent=who.title;if(p&&who.body)p.textContent=who.body}}const founder=siteAbout.find(x=>x.content_key==='founder');if(founder){const founderBody=document.querySelector('.founder-body');if(founderBody){const portrait=founderBody.querySelector('.portrait-placeholder');if(portrait&&founder.image_url){const img=document.createElement('img');img.src=founder.image_url;img.alt=founder.title||'Founder';img.className='founder-portrait';portrait.replaceWith(img);}const copy=founderBody.querySelector('div:last-child');if(copy){const h=copy.querySelector('h2'),p=copy.querySelector('p'),b=copy.querySelector('b'),sm=copy.querySelector('small');if(h&&founder.title){h.textContent=founder.title;delete h.dataset.bendRoot}if(p&&founder.body)p.textContent=founder.body;if(sm)sm.remove();if(b)b.textContent=siteSettings.about_founder_name||'Founder, TECHNOEXPERT';}}}const founderCopy=document.querySelector('.founder-body>div:last-child');if(founderCopy){const size=HEADING_SCALES[siteSettings.about_founder_heading_size]||0,align=['left','center','right'].includes(siteSettings.about_founder_heading_align)?siteSettings.about_founder_heading_align:'',founderTitle=founderCopy.querySelector('h2');if(founderTitle)founderTitle.style.zoom=size?String(size):'';founderCopy.style.textAlign=align}observeBendyText()}
function applyHomeRecords(){if(path!=='/')return;const work=document.querySelector('.work-band');if(work&&content.projects.length){work.innerHTML=`<div><span class="eyebrow">FEATURED WORK</span><h2>Thoughtful work.<br/>Real challenges.</h2><p>A selection of work published by TECHNOEXPERT.</p></div><div class="home-projects">${content.projects.map(p=>`<article><span class="eyebrow">${esc(p.category||'FEATURED WORK')}</span><h3>${esc(p.title)}</h3><p>${esc(p.description||'')}</p>${p.image_url?`<img src="${safeHref(p.image_url)}" alt="${esc(p.title)}">`:''}</article>`).join('')}</div>`}else if(work&&apiReady){const p=work.querySelector('p');if(p)p.textContent='Featured project stories will appear here when published.'}const feedback=document.querySelector('.feedback');if(feedback&&content.feedback.length){const quote=content.feedback[0];feedback.innerHTML=`<div class="quote-mark">“</div><span class="eyebrow">CLIENT FEEDBACK</span><blockquote>${esc(quote.description||quote.title)}</blockquote><p class="feedback-author">${esc(quote.person_name||'')}${quote.designation?` · ${esc(quote.designation)}`:''}${quote.organization?` · ${esc(quote.organization)}`:''}</p>`}}
function applySeo(record){const title=record?.title||siteSeo?.title;if(title)document.title=title;const description=record?.description||siteSeo?.description;if(description){let node=document.querySelector('meta[name="description"]');if(!node){node=document.createElement('meta');node.name='description';document.head.append(node)}node.content=description}if(record?.robots)document.querySelector('meta[name="robots"]')?.setAttribute('content',record.robots)}
async function hydrateDetail(){
  const parts=path.split('/'),type=parts[1],slugValue=decodeSlug(parts[2]),item=content[type]?.find(x=>(x.slug||slug(x.title))===slugValue);
  if(!['services','products'].includes(type)||!item)return;
  const lines=value=>String(value||'').split(/\r?\n/).map(line=>line.trim().replace(/^[-•*]\s*/,'')).filter(Boolean);
  const section=(id)=>document.querySelector(id);
  const fetchRows=async(endpoint)=>{try{const response=await api(endpoint);return response.data||[]}catch{return []}};
  try{
    if(item.id){const entityType=type==='services'?'service':'product';const seo=await api(`/public/seo/${entityType}/${item.id}`);applySeo(seo.data)}
    if(type==='services'){
      const [capabilities,packages,stats,partners,feedback]=await Promise.all(['capabilities','packages','stats','partners','feedback'].map(name=>fetchRows(`/public/services/${encodeURIComponent(slugValue)}/${name}`)));
      const features=section('#service-capabilities'),packageSection=section('#service-packages'),statSection=section('#service-stats'),partnerSection=section('#service-partners'),feedbackSection=section('#service-feedback');
      if(features&&capabilities.length){features.innerHTML=`${sectionIntro('WHAT’S INCLUDED','Built around the details that matter.','A connected set of tools and workflows, shaped for your team.')}<div class="service-feature-grid">${capabilities.map((row,index)=>`<article class="service-feature-card"><span class="service-feature-number">${String(index+1).padStart(2,'0')}</span><h3>${esc(row.title)}</h3>${row.description?`<p>${esc(row.description)}</p>`:''}${lines(row.features).length?`<ul>${lines(row.features).map(feature=>`<li>${esc(feature)}</li>`).join('')}</ul>`:''}</article>`).join('')}</div>`;features.hidden=false}
      if(packageSection&&packages.length){packageSection.innerHTML=`${sectionIntro('WAYS TO WORK','Choose a level that fits.','Each engagement can be shaped to your organisation and priorities.')}<div class="service-package-grid">${packages.map((plan,index)=>`<article class="service-package-card ${index===Math.floor(packages.length/2)?'is-highlighted':''}"><span class="eyebrow">${esc(plan.customer_type||'SERVICE PACKAGE')}</span><h3>${esc(plan.name)}</h3>${plan.starting_price?`<strong class="service-package-price">${esc(plan.starting_price)}</strong>`:''}${plan.scope?`<p>${esc(plan.scope)}</p>`:''}${lines(plan.features).length?`<ul>${lines(plan.features).map(feature=>`<li>${esc(feature)}</li>`).join('')}</ul>`:''}<a class="text-link" href="/contact?service=${encodeURIComponent(slugValue)}">Discuss this option ↗</a></article>`).join('')}</div>`;packageSection.hidden=false}
      if(statSection&&stats.length){statSection.innerHTML=stats.map(stat=>`<div><b>${esc(stat.stat_value)}</b><span>${esc(stat.label)}</span></div>`).join('');statSection.hidden=false}
      if(partnerSection&&partners.length){partnerSection.innerHTML=`${sectionIntro('WORKING TOGETHER','Good outcomes are built together.')}<div class="service-partner-grid">${partners.map(partner=>`<a href="${safeHref(partner.website_url||'#')}" ${partner.website_url?'target="_blank" rel="noopener noreferrer"':''} aria-label="${esc(partner.name)}">${partner.logo_url?`<img src="${safeHref(partner.logo_url)}" alt="${esc(partner.name)}">`:`<b>${esc(partner.name)}</b>`}</a>`).join('')}</div>`;partnerSection.hidden=false}
      if(feedbackSection&&feedback.length){feedbackSection.innerHTML=`${sectionIntro('CLIENT PERSPECTIVES','What the work made possible.')}<div class="service-quote-grid">${feedback.map(quote=>`<article class="service-quote"><span class="quote-mark" aria-hidden="true">“</span><blockquote>${esc(quote.description||quote.title)}</blockquote><div><b>${esc(quote.person_name||'Client')}</b><span>${esc([quote.designation,quote.organization].filter(Boolean).join(' · '))}</span></div></article>`).join('')}</div>`;feedbackSection.hidden=false}
      return;
    }
    const [blocks, packages, stats, partners, users, feedback] = await Promise.all([
      fetchRows(`/public/products/${encodeURIComponent(slugValue)}/modules`), fetchRows(`/public/products/${encodeURIComponent(slugValue)}/packages`), fetchRows(`/public/products/${encodeURIComponent(slugValue)}/stats`), fetchRows(`/public/products/${encodeURIComponent(slugValue)}/partners`), fetchRows(`/public/products/${encodeURIComponent(slugValue)}/users`), fetchRows(`/public/products/${encodeURIComponent(slugValue)}/feedback`)
    ]);
    const byGroup = key => blocks.filter(row => (row.section_key || 'module') === key), card = (row, index, withFeatures = true) => `<article class="product-content-card">${row.image_url ? `<img src="${safeHref(row.image_url)}" alt="${esc(row.title)}">` : ''}<span class="eyebrow">${String(index + 1).padStart(2, '0')}</span><h3>${esc(row.title)}</h3>${row.description ? `<p>${esc(row.description)}</p>` : ''}${withFeatures && lines(row.features).length ? `<ul>${lines(row.features).map(feature => `<li>${esc(feature)}</li>`).join('')}</ul>` : ''}</article>`;
    const overview = section('#product-overview'); if (overview && (item.long_description || item.benefit)) { overview.innerHTML = sectionIntro('PRODUCT OVERVIEW', esc(item.benefit || `A closer look at ${item.title}.`), esc(item.long_description || '')); overview.hidden = false }
    const connections = byGroup('connectivity'), connectionsSection = section('#product-connections'); if (connectionsSection && connections.length) { connectionsSection.innerHTML = `${sectionIntro('HOW IT CONNECTS', esc(item.connections_heading || `How ${item.title} connects everyone`), esc(item.connections_description || ''))}<div class="product-content-grid">${connections.map((row, index) => card(row, index, false)).join('')}</div>`; connectionsSection.hidden = false }
    const featureBlocks = byGroup('feature'), featuresSection = section('#product-features'); if (featuresSection && featureBlocks.length) { featuresSection.innerHTML = `${sectionIntro('WHY USE THIS PRODUCT', esc(item.why_heading || `Why use ${item.title}?`), esc(item.why_description || ''))}<div class="product-content-grid">${featureBlocks.map((row, index) => card(row, index)).join('')}</div>`; featuresSection.hidden = false }
    const modules = byGroup('module'), modulesSection = section('#detail-modules'); if (modulesSection && modules.length) { modulesSection.innerHTML = `${sectionIntro('IMPORTANT MODULES', esc(item.modules_heading || `Important modules of ${item.title}`), esc(item.modules_description || ''))}<div class="module-cards">${modules.map(row => `<article>${row.image_url ? `<img src="${safeHref(row.image_url)}" alt="${esc(row.title)}">` : ''}<b>${esc(row.title)}</b>${row.description ? `<p>${esc(row.description)}</p>` : ''}${lines(row.features).length ? `<ul>${lines(row.features).map(feature => `<li>${esc(feature)}</li>`).join('')}</ul>` : ''}</article>`).join('')}</div>`; modulesSection.hidden = false }
    const mobile = byGroup('mobile_app'), mobileSection = section('#product-mobile-apps'); if (mobileSection && (mobile.length || item.mobile_apps_description)) { mobileSection.innerHTML = `${sectionIntro('MOBILE APPS', esc(item.mobile_apps_heading || `${item.title} mobile apps`), esc(item.mobile_apps_description || ''))}${mobile.length ? `<div class="product-content-grid">${mobile.map((row, index) => card(row, index, false)).join('')}</div>` : ''}`; mobileSection.hidden = false }
    const packagesSection = section('#product-packages'); if (packagesSection && packages.length) { packagesSection.innerHTML = `${sectionIntro('PRODUCT PACKAGES', esc(item.packages_heading || `Choose a ${item.title} package`), esc(item.packages_description || ''))}<div class="service-package-grid">${packages.map((plan, index) => `<article class="service-package-card ${index === Math.floor(packages.length / 2) ? 'is-highlighted' : ''}"><span class="eyebrow">${esc(plan.customer_type || 'PACKAGE')}</span><h3>${esc(plan.name)}</h3>${plan.starting_price ? `<strong class="service-package-price">${esc(plan.starting_price)}</strong>` : ''}${plan.scope ? `<p>${esc(plan.scope)}</p>` : ''}${lines(plan.features).length ? `<ul>${lines(plan.features).map(feature => `<li>${esc(feature)}</li>`).join('')}</ul>` : ''}<a class="text-link" href="/contact?product=${encodeURIComponent(slugValue)}&amp;package=${encodeURIComponent(plan.name)}">Choose ${esc(plan.name)} ↗</a></article>`).join('')}</div>`; packagesSection.hidden = false }
    const statsSection = section('#product-stats'); if (statsSection && stats.length) { statsSection.innerHTML = `${sectionIntro('PRODUCT STATS', esc(item.stats_heading || 'In use, every day.'))}<div class="service-proof">${stats.map(stat => `<div><b>${esc(stat.stat_value)}</b><span>${esc(stat.label)}</span></div>`).join('')}</div>`; statsSection.hidden = false }
    const renderOrganizations = (target, rows, heading, kicker) => { const node = section(target); if (node && rows.length) { node.innerHTML = `${sectionIntro(kicker, esc(heading))}<div class="service-partner-grid">${rows.map(row => { const name = row.name || row.organization_name; return `<a href="${safeHref(row.website_url || '#')}" ${row.website_url ? 'target="_blank" rel="noopener noreferrer"' : ''} aria-label="${esc(name)}">${row.logo_url ? `<img src="${safeHref(row.logo_url)}" alt="${esc(name)}">` : `<b>${esc(name)}</b>`}</a>` }).join('')}</div>`; node.hidden = false } };
    renderOrganizations('#product-partners', partners, item.partners_heading || 'Our partners', 'OUR PARTNERS'); renderOrganizations('#product-users', users, item.users_heading || 'Product users', 'SCHOOBEE USERS'.replace('SCHOOBEE', String(item.title || 'PRODUCT').toUpperCase()));
    const feedbackSection = section('#product-feedback'); if (feedbackSection && feedback.length) { feedbackSection.innerHTML = `${sectionIntro('TESTIMONIALS', esc(item.testimonials_heading || 'From our valued clients.'))}<div class="service-quote-grid">${feedback.map(quote => `<article class="service-quote"><span class="quote-mark" aria-hidden="true">“</span><blockquote>${esc(quote.description || quote.title)}</blockquote><div><b>${esc(quote.person_name || 'Client')}</b><span>${esc([quote.designation, quote.organization].filter(Boolean).join(' · '))}</span></div></article>`).join('')}</div>`; feedbackSection.hidden = false }
  } catch (error) { console.error('Unable to load product detail content', error) }
  finally { observeReveal(); setupPremium(); }
}
async function hydrateProductDirectory() { if (path !== '/products' || !content.products.length) return; try { const records = await Promise.all(content.products.map(async p => { const key = encodeURIComponent(p.slug || slug(p.title)); const [modules, partners, users] = await Promise.all([api(`/public/products/${key}/modules`), api(`/public/products/${key}/partners`), api(`/public/products/${key}/users`)]); return { product: p, modules: modules.data || [], partners: partners.data || [], users: users.data || [] } })); const moduleRow = document.querySelector('.module-row'); if (moduleRow) { const rows = records.flatMap(x => x.modules.map(m => ({ ...m, product_title: x.product.title }))); moduleRow.innerHTML = rows.length ? rows.map(x => `<span><b>${esc(x.title)}</b><small>${esc(x.product_title)}</small></span>`).join('') : '<span>Product modules will be listed as they are published.</span>' } const partnerSection = document.querySelector('.partner-note'); if (partnerSection) { const partners = records.flatMap(x => x.partners), users = records.flatMap(x => x.users); partnerSection.innerHTML = `<div class="partner-columns"><div><span class="eyebrow">OUR PARTNERS</span>${partners.length ? partners.map(x => `<p>${esc(x.name)}</p>`).join('') : '<p>Partner information will be added when confirmed.</p>'}</div><div><span class="eyebrow">PRODUCT USERS</span>${users.length ? users.map(x => `<p>${esc(x.organization_name)}</p>`).join('') : '<p>Product user stories will be shared with permission.</p>'}</div></div>` } } catch {/* Product detail endpoints remain available when the Oracle API is configured. */ } }
async function hydrateFromApi() { try { const names = { services: 'services', products: 'products', resources: 'resources', team: 'team', jobs: 'jobs', faqs: 'faqs', industries: 'industries', projects: 'projects', feedback: 'feedback' }; for (const [key, endpoint] of Object.entries(names)) { const r = await api(`/public/${endpoint}?limit=100`); if (Array.isArray(r.data)) content[key] = r.data.map(x => ({ ...x, title: x.title || x.name, description: x.description, tag: x.tag || x.category, icon: x.icon })); } const [settings, navData, footerData, homeData, aboutData, journeyData, careerData, seoData, locationsData] = await Promise.all([api('/public/settings'), api('/public/navigation'), api('/public/footer'), api('/public/home'), api('/public/about'), api('/public/journey'), api('/public/career'), api('/public/seo/defaults'), api('/public/locations?limit=20').catch(() => ({ data: [] }))]); siteSettings = settings || {}; siteNav = navData.data || []; siteFooter = footerData.data || []; siteAbout = aboutData.data || []; siteJourney = journeyData.data || []; siteCareer = careerData.data || []; siteSeo = seoData.data; siteLocations = locationsData.data || []; apiReady = true; if (refreshReactChrome) refreshReactChrome(); if (path !== '/admin' && path !== '/admin/login') { renderRoute(); applySeo(); applyHomepageConfig(homeData.sections || []); applyAbout(); applyHomeRecords(); setupCardAuras(); await hydrateDetail(); await hydrateProductDirectory() } } catch {/* API/Oracle configuration can be completed after the static site is reviewed. */ } }
if (path !== '/admin' && path !== '/admin/login') hydrateFromApi();
