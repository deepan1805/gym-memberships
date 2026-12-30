import { CONFIG } from './config';

export const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

export const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

export const planName = (data, id) =>
  data?.plans?.find((p) => p.id === id)?.name || '—';

export const memberName = (data, id) =>
  data?.members?.find((m) => m.id === id)?.name || 'Deleted member';

export const waLink = (text, num = CONFIG.whatsapp) =>
  `https://wa.me/${String(num).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

export const NAV = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/plans', 'Plans'],
  ['/schedule', 'Timetable'],
  ['/services', 'Services'],
  ['/trainers', 'Trainers'],
  ['/gallery', 'Gallery'],
  ['/contact', 'Contact'],
  ['/login', 'Login'],
];

export const TOP_LINKS = [
  ['/services', 'Programs'],
  ['/plans', 'Membership'],
  ['/schedule', 'Timetable'],
  ['/trainers', 'Trainers'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

export function placeholder(label, i = 0) {
  const colors = ['#1b1c21', '#2a1114', '#141821', '#221a1a', '#101114'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="${colors[i % 5]}"/><path d="M290 270h220M290 225v90M325 205v130M475 205v130M510 225v90" stroke="#e5242a" stroke-width="22" stroke-linecap="round"/><text x="400" y="430" fill="#fff" font-family="sans-serif" font-size="38" text-anchor="middle">${esc(label)}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
