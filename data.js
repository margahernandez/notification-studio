/* Sample data and shared helpers for the Notification Studio prototype */
const CH = ['Email', 'SMS', 'In-app'];
const CHI = { Email: 'mail', SMS: 'sms', 'In-app': 'notifications' };
const CHW = { Email: 'email', SMS: 'SMS', 'In-app': 'in-app' };
const TZS = ['Asia/Manila (GMT+8)', 'Asia/Singapore (GMT+8)', 'Asia/Tokyo (GMT+9)', 'Australia/Sydney (GMT+11)', 'Europe/London (GMT+0)', 'America/New_York (GMT-5)'];
const CURS = [['code', 'PHP 1,250.00'], ['symbol', '₱1,250.00'], ['after', '1,250.00 PHP']];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const I = (n, c = '', st = '') => `<span class="i ${c}" aria-hidden="true"${st ? ` style="${st}"` : ''}>${n}</span>`;
const V = n => `<span class="var" contenteditable="false" data-v="${esc(n)}">${esc(n)}</span>`;
const FT = () => `<span class="var feat" contenteditable="false" data-f="1">Feature name</span>`;
let _id = 100;
const uid = p => p + (++_id).toString(36) + Math.random().toString(36).slice(2, 5);
const daysAgo = d => { const t = new Date(); t.setHours(10, 0, 0, 0); t.setDate(t.getDate() - d); return t.getTime(); };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function when(ts) {
  const d = new Date(ts), n = new Date();
  const a = new Date(d.getFullYear(), d.getMonth(), d.getDate()), b = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  const diff = Math.round((b - a) / 864e5);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return d.getDate() + ' ' + MON[d.getMonth()] + (d.getFullYear() !== n.getFullYear() ? ' ' + d.getFullYear() : '');
}
const longDate = ts => { const d = new Date(ts); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); };
const plural = (n, w, p) => n + ' ' + (n === 1 ? w : (p || w + 's'));
const lc = s => String(s || '').trim().toLowerCase();
const today = new Date();
const TODAY_LABEL = today.getDate() + ' ' + MON[today.getMonth()] + ' ' + today.getFullYear();
const pad2 = n => String(n).padStart(2, '0');
const fmtDate = (d, m, y, k) => k === 'mdy' ? `${MON[m]} ${d}, ${y}` : k === 'dd/mm' ? `${pad2(d)}/${pad2(m + 1)}/${y}` : k === 'mm/dd' ? `${pad2(m + 1)}/${pad2(d)}/${y}` : k === 'iso' ? `${y}-${pad2(m + 1)}-${pad2(d)}` : `${d} ${MON[m]} ${y}`;
const DATEF = ['dmy', 'mdy', 'dd/mm', 'mm/dd', 'iso'].map(k => [k, fmtDate(today.getDate(), today.getMonth(), today.getFullYear(), k)]);

function sampleCompany() {
  const vars = [
    ['Account Number', ['•••• 4821', '•••• 0937'], 'Last 4 digits only'],
    ['Amount', ['PHP 1,250.00', 'PHP 98,000.00'], 'Payment amount with currency'],
    ['Date', [TODAY_LABEL], 'Date of the transaction'],
    ['Device', ['iPhone 15', 'Chrome on Windows'], 'Device used to sign in'],
    ['Due Date', ['5 Jan 2027'], 'When the next payment is due'],
    ['First Name', ['John', 'Maria Isabel'], 'Receiver’s first name'],
    ['Invoice No', ['INV-2041'], 'Invoice reference'],
    ['Last Name', ['Dela Cruz', 'Santos'], 'Receiver’s last name'],
    ['Location', ['Makati City', 'Cebu City'], 'Approximate sign-in location'],
    ['Loan Term', ['12 months', '24 months'], 'Length of the loan'],
    ['OTP', ['482913'], 'One-time passcode'],
    ['Reference No', ['REF-88213'], 'Transaction reference'],
  ].map(([name, phs, desc], i) => ({ id: uid('v'), name, phs, desc, created: daysAgo(30 + i), updated: daysAgo((i * 3) % 14), by: 'Alex Cruz', editedBy: i % 3 === 0 ? 'Dana Lim' : 'Alex Cruz' }));
  const images = [
    { id: 'im1', name: 'Brand banner', kind: 'Header', bg: 'var(--grad-brand)', label: true },
    { id: 'im2', name: 'Holiday banner', kind: 'Header', bg: 'linear-gradient(120deg,#00658D,#81CFFF)', label: true },
    { id: 'im3', name: 'Support strip', kind: 'Footer', bg: '#F7DDD5' },
    { id: 'im4', name: 'App badges', kind: 'Footer', bg: '#3C2D27' },
  ];
  const texts = [
    { id: 'tx1', name: 'Support footer', body: 'Questions? Reply to this email or call our support line.' },
    { id: 'tx2', name: 'Account notice', body: 'You’re getting this because you have an account with us.' },
    { id: 'tx3', name: 'Security reminder', body: 'We’ll never ask for your password or one-time code.' },
  ];
  const T = (id, name, channel, scenario, receiver, subject, body, d, header = '', footer = '') => ({ id, name, channel, scenario, receiver, subject, body, header, footer, updated: daysAgo(d), created: daysAgo(d + 3), by: 'Alex Cruz', editedBy: d < 2 ? 'Dana Lim' : 'Alex Cruz' });
  const templates = [
    T('t1', 'Payment received', 'Email', 'Successful', 'Client', `Payment received for ${V('Invoice No')}`,
      `<div>Hi ${V('First Name')},</div><div>We received ${V('Amount')} on ${V('Date')} for invoice ${V('Invoice No')}. No action is needed.</div><div>Thank you for paying on time.</div>`, 0, 'im1', 'tx1'),
    T('t2', 'Payment failed', 'Email', 'Unsuccessful', 'Client', `Your payment for ${V('Invoice No')} didn’t go through`,
      `<div>Hi ${V('First Name')},</div><div>Your payment of ${V('Amount')} on ${V('Date')} for invoice ${V('Invoice No')} didn’t go through. Check your card details and try again.</div>`, 0, 'im1', 'tx1'),
    T('t3', 'Payment error', 'Email', 'Error', 'Client', `We couldn’t process your payment`,
      `<div>Hi ${V('First Name')},</div><div>We couldn’t process your payment for invoice ${V('Invoice No')} because of a problem on our side. You haven’t been charged. We’ll email you once it’s fixed.</div>`, 1, 'im1', 'tx1'),
    T('t4', 'Payment received', 'SMS', 'Successful', 'Client', '',
      `We received ${V('Amount')} for invoice ${V('Invoice No')} on ${V('Date')}. Thank you!`, 1),
    T('t5', 'OTP verification', 'SMS', 'Successful', 'Client', '',
      `${V('OTP')} is your one-time code. It expires in 5 minutes. Never share it with anyone.`, 4),
    T('t6', 'Loan application approved', 'In-app', 'Successful', 'Client', 'Your loan is approved',
      `Hi ${V('First Name')}, your loan of ${V('Amount')} for ${V('Loan Term')} is approved. Open ${FT()} to see your schedule.`, 10),
    T('t7', 'Payout sent', 'Email', 'Successful', 'Merchant', `Payout of ${V('Amount')} sent`,
      `<div>Hi ${V('First Name')},</div><div>We sent your payout of ${V('Amount')} to account ${V('Account Number')} on ${V('Date')}.</div><div>Reference: ${V('Reference No')}</div>`, 6, 'im1', 'tx1'),
    T('t8', 'Payment overdue', 'Email', 'Reminder', 'Client', `Your payment is overdue`,
      `<div>Hi ${V('First Name')},</div><div>Your payment of ${V('Amount')} was due on ${V('Due Date')}. Pay today to avoid late fees.</div>`, 6, 'im1', 'tx2'),
    T('t9', 'New device sign-in', 'In-app', 'Successful', 'Client', 'New sign-in to your account',
      `We noticed a sign-in from ${V('Device')} near ${V('Location')}. If this wasn’t you, change your password now.`, 8),
    T('t10', 'Welcome', 'Email', 'Successful', 'Client', `Welcome, ${V('First Name')}`,
      `<div>Hi ${V('First Name')},</div><div>Your account is ready. Sign in any time to see your ${FT()} activity.</div>`, 12, 'im2', 'tx2'),
  ];
  const N = (name, templateId, feature, d, by = 'Alex Cruz', desc = '') => ({ id: uid('n'), name, templateId, feature, desc, status: 'Saved', created: daysAgo(d + 2), updated: daysAgo(d), by, editedBy: d < 2 ? 'Dana Lim' : by });
  const notifs = [
    N('Loan approval notice', 't6', 'Loans', 0),
    N('Login OTP', 't5', 'Security', 0),
    N('Merchant payout confirmation', 't7', 'Payments', 1),
    N('New device sign-in notice', 't9', 'Security', 1),
    N('Overdue payment reminder', 't8', 'Loans', 4),
    N('Payment received – Client email', 't1', 'Payments', 6, 'Alex Cruz', 'Settlement confirmation for card payments.'),
    N('Payment received – SMS alert', 't4', 'Payments', 6),
    N('Welcome email', 't10', 'Onboarding', 10),
  ];
  return migrateBlocks({
    vars, images, texts, templates, notifs,
    features: ['Loans', 'Onboarding', 'Payments', 'Security'],
    scenarios: ['Error', 'Reminder', 'Successful', 'Unsuccessful'],
    receivers: ['Client', 'Merchant'],
    tz: TZS[0], cur: 'code', hideSetup: false,
  });
}
/* Headers and footers: each can have an image, text or both */
function migrateBlocks(d) {
  if (d.headers) return d;
  const im = d.images || [], tx = d.texts || [];
  const img = x => ({ id: x.id, name: x.name, src: x.src || '', bg: x.src ? '' : (x.bg || ''), label: !!x.label, text: '' });
  d.headers = im.filter(x => x.kind === 'Header').map(img);
  d.footers = [...tx.map(x => ({ id: x.id, name: x.name, src: '', bg: '', label: false, text: x.body })), ...im.filter(x => x.kind === 'Footer').map(img)];
  delete d.images; delete d.texts;
  return d;
}
function blankCompany() {
  return { vars: [], headers: [], footers: [], templates: [], notifs: [], features: [], scenarios: ['Error', 'Successful', 'Unsuccessful'], receivers: ['Client'], tz: TZS[0], cur: 'code', hideSetup: false };
}
function initialState() {
  return {
    user: 'Alex Cruz',
    cid: 'mc',
    companies: [
      { id: 'mc', name: 'My Company', logo: '', tone: '', d: sampleCompany() },
      { id: 'al', name: 'Acme Lending', logo: '', tone: 'background:#C6E7FF;color:#001E2F', d: blankCompany() },
      { id: 'nr', name: 'Northwind Retail', logo: '', tone: 'background:#E7E0F8;color:#1E1635', d: blankCompany() },
    ],
    view: { name: 'home' },
    ui: {},
  };
}
