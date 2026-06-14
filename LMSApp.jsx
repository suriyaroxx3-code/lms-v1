// ================================================================
//  DVein Innovations LMS — App.jsx
//  Full React 18 application
//  Architecture: useReducer + Context · Functional components
//  Components: Sidebar, TopBar, Dashboard, CourseView,
//              ResourcesView, AnnouncementsView, DayModal
// ================================================================

const {
  useState, useReducer, useCallback, useMemo,
  useEffect, createContext, useContext, memo
} = React;

// ── 1. DESIGN TOKENS ────────────────────────────────────────
const C = {
  p50:  'oklch(0.97 0.02 280)',
  p100: 'oklch(0.93 0.06 280)',
  p200: 'oklch(0.85 0.11 280)',
  p300: 'oklch(0.72 0.17 280)',
  p400: 'oklch(0.60 0.22 280)',
  p500: 'oklch(0.52 0.26 284)',
  p600: 'oklch(0.42 0.25 280)',
  p700: 'oklch(0.34 0.22 280)',
  p800: 'oklch(0.27 0.22 280)',
  p900: 'oklch(0.22 0.24 280)',
  grad:    'linear-gradient(135deg, oklch(0.26 0.22 278) 0%, oklch(0.42 0.28 284) 50%, oklch(0.52 0.30 298) 100%)',
  gradBtn: 'linear-gradient(135deg, oklch(0.42 0.25 280), oklch(0.55 0.28 298))',
  border:      'oklch(0.91 0.04 280)',
  borderLight: 'oklch(0.95 0.03 280)',
  txt:    'oklch(0.24 0.20 280)',
  txtSub: 'oklch(0.50 0.12 280)',
  txtMut: 'oklch(0.65 0.08 280)',
  bg: 'oklch(0.97 0.02 280)',
};

const STATUS = {
  'Draft':        { c:'#6b7280', bg:'#f3f4f6', dot:'#9ca3af', bd:'#e5e7eb' },
  'Needs Review': { c:'#d97706', bg:'#fffbeb', dot:'#f59e0b', bd:'#fcd34d' },
  'Final':        { c:'#059669', bg:'#ecfdf5', dot:'#10b981', bd:'#a7f3d0' },
  'Published':    { c:C.p600,   bg:C.p100,    dot:C.p500,    bd:C.p200    },
};

const RES_TYPE = {
  Document: { emoji:'📄', bg:'oklch(0.93 0.07 230)', c:'oklch(0.38 0.20 230)' },
  Link:     { emoji:'🔗', bg:C.p100,                 c:C.p600 },
  Tool:     { emoji:'🛠️', bg:'oklch(0.93 0.07 30)',  c:'oklch(0.44 0.20 30)' },
  Reading:  { emoji:'📚', bg:'oklch(0.93 0.07 152)', c:'oklch(0.38 0.18 152)' },
};

const DAYS   = ['Monday','Tuesday','Wednesday','Thursday','Friday'];
const DSHORT = ['Mon','Tue','Wed','Thu','Fri'];

// ── 2. INITIAL DATA ──────────────────────────────────────────
const PRE = {
  '0-0':{ t:'HTML Structure & Semantics',  s:'Final',        tags:['HTML5','Semantics'],     vid:'html-structure-intro.mp4', nts:'html-semantics-notes.pdf', ppt:null,                 lu:Date.now()-432e6, rv:'Added accessibility examples', asmt:null, asgn:null },
  '0-1':{ t:'CSS Selectors & Box Model',   s:'Final',        tags:['CSS3','Box Model'],      vid:'css-fundamentals.mp4',     nts:null,                       ppt:'css-box-model.pptx', lu:Date.now()-345e6, rv:'',                           asmt:null, asgn:null },
  '0-2':{ t:'Flexbox & Grid Layout',       s:'Needs Review', tags:['CSS','Flexbox','Grid'],  vid:null,                       nts:'layout-guide.pdf',         ppt:null,                 lu:Date.now()-259e6, rv:'Updated grid examples',      asmt:{title:'CSS Layout Quiz',link:'https://forms.google.com/d/abc123'}, asgn:null },
  '0-3':{ t:'Responsive Design',           s:'Draft',        tags:['CSS','Responsive'],      vid:null,                       nts:null,                       ppt:null,                 lu:null,             rv:'',                           asmt:null, asgn:null },
  '0-4':{ t:'Mini Project: Portfolio',     s:'Final',        tags:['HTML','CSS','Project'],  vid:'portfolio-walkthrough.mp4',nts:null,                       ppt:null,                 lu:Date.now()-172e6, rv:'',                           asmt:null, asgn:{title:'Build Your Portfolio',instructions:'Create a 3-page portfolio using HTML and CSS. Must be fully responsive.',submissionLink:'https://forms.google.com/portfolio',dueDate:'2026-06-22'} },
  '1-0':{ t:'JS Variables & Functions',    s:'Final',        tags:['JavaScript','ES6'],      vid:'js-intro.mp4',             nts:'js-fundamentals.pdf',      ppt:null,                 lu:Date.now()-172e6, rv:'',                           asmt:null, asgn:null },
  '1-1':{ t:'DOM Manipulation & Events',   s:'Final',        tags:['JavaScript','DOM'],      vid:'dom-deep-dive.mp4',        nts:null,                       ppt:'dom-events.pptx',    lu:Date.now()-86e6,  rv:'Added captions',             asmt:null, asgn:null },
  '1-2':{ t:'Async JS & Fetch API',        s:'Needs Review', tags:['JavaScript','Async'],    vid:null,                       nts:null,                       ppt:null,                 lu:Date.now()-28e6,  rv:'',                           asmt:{title:'JS Fundamentals Check-In',link:''}, asgn:null },
  '2-0':{ t:'React Basics & JSX',          s:'Needs Review', tags:['React','JSX'],           vid:'react-intro.mp4',          nts:null,                       ppt:null,                 lu:Date.now()-43e6,  rv:'',                           asmt:null, asgn:null },
  '2-1':{ t:'Props & State Management',    s:'Draft',        tags:['React','State'],         vid:null,                       nts:null,                       ppt:null,                 lu:null,             rv:'',                           asmt:null, asgn:null },
};

function mkDay(wi, di) {
  const p = PRE[`${wi}-${di}`] || {};
  return {
    id: di, name: DAYS[di],
    topic: p.t || '',  status: p.s || 'Draft',
    tags: p.tags ? [...p.tags] : [],  newTag: '',
    video: p.vid ? { name: p.vid } : null,  videoLink: '',
    notes: p.nts ? { name: p.nts } : null,  notesLink: '',
    ppt:   p.ppt ? { name: p.ppt } : null,  pptLink:   '',
    lastUpdated: p.lu || null,  revisionNote: p.rv || '',
    assessment: p.asmt ? { ...p.asmt } : { title:'', link:'' },
    assignment: p.asgn ? { ...p.asgn } : { title:'', instructions:'', submissionLink:'', dueDate:'' },
  };
}

const WEEKS_CFG = [
  { topic:'HTML & CSS Fundamentals',           status:'Published', remarks:'Focus on semantic HTML and responsive design. Flexbox exercises before Thursday.' },
  { topic:'JavaScript Essentials',             status:'Published', remarks:'Cover ES6+ thoroughly. Async/await needs extra attention — consider live coding.' },
  { topic:'React & Component Design',          status:'Draft',     remarks:'Introduce React gradually. Spend extra time on useEffect lifecycle hooks.' },
  { topic:'Backend & Node.js',                 status:'Draft',     remarks:'' },
  { topic:'Database & REST APIs',              status:'Draft',     remarks:'' },
  { topic:'Full-Stack Integration & Deploy',   status:'Draft',     remarks:'' },
];

const INITIAL_STATE = {
  currentView: 'dashboard',
  selectedWeek: null,
  dayModalOpen: false,
  selectedDay: 0,
  announceDraft: '',
  newResTitle: '', newResType: 'Document', newResLink: '',
  course: {
    name: 'Full-Stack Web Development Bootcamp',
    domain: 'Web Development',
    desc: 'A comprehensive 30-day program covering modern web technologies — from HTML fundamentals to full-stack deployment with React, Node.js and PostgreSQL.',
    mentor: 'Alex Rivera',
  },
  announcements: [
    { id:1, msg:'Week 3 materials are now live! Please review the React components video before Monday session.', ts:Date.now()-14400000 },
    { id:2, msg:'Office hours moved to Friday 4–6 PM this week. Come with your portfolio project questions!',     ts:Date.now()-93600000 },
    { id:3, msg:'Welcome to the Full-Stack Bootcamp! Check your Week 1 materials and join the Discord community.',ts:Date.now()-259200000 },
  ],
  resources: [
    { id:1, title:'Course Syllabus 2026',      type:'Document', link:'' },
    { id:2, title:'VS Code Setup Guide',       type:'Link',     link:'https://code.visualstudio.com' },
    { id:3, title:'Git & GitHub Cheat Sheet',  type:'Reading',  link:'' },
    { id:4, title:'Figma Design Tool',         type:'Tool',     link:'https://figma.com' },
    { id:5, title:'MDN Web Docs Reference',    type:'Link',     link:'https://developer.mozilla.org' },
  ],
  weeks: WEEKS_CFG.map((cfg, wi) => ({
    id: wi, topic: cfg.topic, status: cfg.status, remarks: cfg.remarks,
    days: DAYS.map((_, di) => mkDay(wi, di)),
  })),
};

// ── 3. REDUCER ───────────────────────────────────────────────
function lmsReducer(state, action) {
  const sw = state.selectedWeek;
  const sd = state.selectedDay;

  switch (action.type) {
    case 'SET_VIEW':
      return { ...state, currentView: action.view, selectedWeek: null, dayModalOpen: false };

    case 'TOGGLE_WEEK':
      return { ...state, selectedWeek: state.selectedWeek === action.i ? null : action.i };

    case 'CLOSE_WEEK':
      return { ...state, selectedWeek: null };

    case 'OPEN_DAY':
      return { ...state, dayModalOpen: true, selectedDay: action.di };

    case 'CLOSE_DAY':
      return { ...state, dayModalOpen: false };

    case 'SET_DAY_TAB':
      return { ...state, selectedDay: action.di };

    case 'UPD_WEEK_REMARKS':
      return {
        ...state,
        weeks: state.weeks.map((w, i) => i === sw ? { ...w, remarks: action.v } : w),
      };

    case 'UPD_DAY':
      return {
        ...state,
        weeks: state.weeks.map((w, i) => i !== sw ? w : {
          ...w,
          days: w.days.map((d, di) => di !== sd ? d : { ...d, [action.f]: action.v }),
        }),
      };

    case 'UPD_DAY_NESTED':
      return {
        ...state,
        weeks: state.weeks.map((w, i) => i !== sw ? w : {
          ...w,
          days: w.days.map((d, di) => di !== sd ? d : {
            ...d,
            [action.sec]: { ...d[action.sec], [action.f]: action.v },
          }),
        }),
      };

    case 'CYCLE_STATUS': {
      const order = ['Draft', 'Needs Review', 'Final'];
      const cur = state.weeks[sw].days[sd].status;
      const next = order[(order.indexOf(cur) + 1) % order.length];
      return {
        ...state,
        weeks: state.weeks.map((w, i) => i !== sw ? w : {
          ...w,
          days: w.days.map((d, di) => di !== sd ? d : { ...d, status: next }),
        }),
      };
    }

    case 'ADD_TAG': {
      const day = state.weeks[sw].days[sd];
      const tag = (day.newTag || '').trim();
      if (!tag || day.tags.includes(tag)) return state;
      return {
        ...state,
        weeks: state.weeks.map((w, i) => i !== sw ? w : {
          ...w,
          days: w.days.map((d, di) => di !== sd ? d : {
            ...d, tags: [...d.tags, tag], newTag: '',
          }),
        }),
      };
    }

    case 'RM_TAG':
      return {
        ...state,
        weeks: state.weeks.map((w, i) => i !== sw ? w : {
          ...w,
          days: w.days.map((d, di) => di !== sd ? d : {
            ...d, tags: d.tags.filter((_, ti) => ti !== action.ti),
          }),
        }),
      };

    case 'SAVE_DAY':
      return {
        ...state,
        dayModalOpen: false,
        weeks: state.weeks.map((w, i) => i !== sw ? w : {
          ...w,
          days: w.days.map((d, di) => di !== sd ? d : { ...d, lastUpdated: Date.now() }),
        }),
      };

    case 'SET_ANN_DRAFT':
      return { ...state, announceDraft: action.v };

    case 'POST_ANN': {
      const msg = (state.announceDraft || '').trim();
      if (!msg) return state;
      return {
        ...state, announceDraft: '',
        announcements: [{ id: Date.now(), msg, ts: Date.now() }, ...state.announcements],
      };
    }

    case 'SET_RES_TITLE': return { ...state, newResTitle: action.v };
    case 'SET_RES_TYPE':  return { ...state, newResType:  action.v };
    case 'SET_RES_LINK':  return { ...state, newResLink:  action.v };

    case 'ADD_RES': {
      const title = (state.newResTitle || '').trim();
      if (!title) return state;
      return {
        ...state, newResTitle: '', newResLink: '',
        resources: [...state.resources, { id: Date.now(), title, type: state.newResType, link: state.newResLink }],
      };
    }

    case 'RM_RES':
      return { ...state, resources: state.resources.filter(r => r.id !== action.id) };

    case 'UPD_RES_LINK':
      return { ...state, resources: state.resources.map(r => r.id === action.id ? { ...r, link: action.v } : r) };

    default:
      return state;
  }
}

// ── 4. CONTEXT ───────────────────────────────────────────────
const LMSCtx = createContext(null);
const useLMS = () => useContext(LMSCtx);

// ── 5. UTILITIES ─────────────────────────────────────────────
function fmtRel(ts) {
  const d = Date.now() - ts;
  const m = Math.floor(d / 60000), h = Math.floor(d / 3600000), dy = Math.floor(d / 86400000);
  if (m < 2) return 'just now';
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${dy}d ago`;
}

function fmtDate(ts) {
  if (!ts) return 'Never saved';
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function calcProgress(weeks) {
  const filled = weeks.reduce((a, w) => a + w.days.filter(d => d.topic || d.video || d.notes || d.ppt).length, 0);
  return { filled, pct: Math.round((filled / 30) * 100) };
}

// ── 6. GLOBAL STYLES ─────────────────────────────────────────
function GlobalStyles() {
  useEffect(() => {
    const existing = document.getElementById('__lms-css');
    if (existing) existing.remove();
    const el = document.createElement('style');
    el.id = '__lms-css';
    el.textContent = `
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: 'Outfit', sans-serif; }
      input, textarea, select, button { font-family: 'Outfit', sans-serif; }

      @keyframes fadeUp   { from { transform:translateY(14px); } to { transform:translateY(0); } }
      @keyframes gradMove { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
      @keyframes modalIn  { from{opacity:0;transform:translate(-50%,-50%) scale(0.95) translateY(18px)} to{opacity:1;transform:translate(-50%,-50%) scale(1) translateY(0)} }
      @keyframes bdIn     { from{opacity:0} to{opacity:1} }
      @keyframes tagPop   { from{transform:scale(0.75);opacity:0} to{transform:scale(1);opacity:1} }
      @keyframes slideDown{ from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }

      .lms-page       { animation: fadeUp 0.38s ease; }
      .lms-modal      { animation: modalIn 0.38s cubic-bezier(0.32,0.72,0,1) both; }
      .lms-backdrop   { animation: bdIn 0.25s ease both; }
      .lms-tag        { animation: tagPop 0.2s ease both; }
      .lms-week-detail{ animation: slideDown 0.35s ease both; }

      .lms-nav-item   { transition: background 0.15s, color 0.15s; }
      .lms-nav-item:hover { background: ${C.p100} !important; color: ${C.p700} !important; }

      .lms-card:hover       { transform: translateY(-2px); box-shadow: 0 8px 24px oklch(0.50 0.15 280 / 0.12) !important; }
      .lms-week-card:hover  { transform: translateY(-3px); box-shadow: 0 12px 36px oklch(0.50 0.18 280 / 0.15) !important; }
      .lms-day-cell:hover   { transform: translateY(-3px); box-shadow: 0 8px 22px oklch(0.50 0.18 280 / 0.13) !important; }
      .lms-stat-card:hover  { transform: translateY(-2px); }
      .lms-btn-pri:hover    { filter: brightness(0.90); transform: translateY(-1px); box-shadow: 0 7px 22px oklch(0.50 0.22 280 / 0.40) !important; }
      .lms-btn-ghost:hover  { background: ${C.p100} !important; color: ${C.p700} !important; }
      .lms-btn-outline:hover{ background: ${C.p50} !important; border-color: ${C.p300} !important; }
      .lms-btn-danger:hover { background: #fee2e2 !important; }

      .lms-input:focus { border-color: ${C.p400} !important; box-shadow: 0 0 0 3px ${C.p100}; outline: none; background: #fff !important; }

      ::-webkit-scrollbar       { width: 5px; height: 5px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: ${C.p300}; border-radius: 6px; }
    `;
    document.head.appendChild(el);
    return () => { const s = document.getElementById('__lms-css'); if (s) s.remove(); };
  }, []);
  return null;
}

// ── 7. SVG HELPER ────────────────────────────────────────────
function Svg({ size=18, color, fill='none', sw=2, children, style: st }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24"
      fill={fill} stroke={color || 'currentColor'}
      strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink:0, display:'block', ...st }}
    >{children}</svg>
  );
}

// ── 8. SHARED UI PRIMITIVES ──────────────────────────────────
function StatusBadge({ status, small }) {
  const sc = STATUS[status] || STATUS['Draft'];
  return (
    <span style={{
      fontSize: small ? 9.5 : 11, fontWeight: 700,
      color: sc.c, background: sc.bg, border: `1px solid ${sc.bd}`,
      padding: small ? '2px 6px' : '3px 9px', borderRadius: 8,
      display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap',
    }}>
      <span style={{ width:6, height:6, borderRadius:'50%', background:sc.dot, flexShrink:0, display:'inline-block' }}></span>
      {status}
    </span>
  );
}

function Btn({ children, onClick, variant='primary', size='md', style: st, className: cn, type='button' }) {
  const sizes = { sm:{fontSize:12,padding:'6px 13px'}, md:{fontSize:13,padding:'9px 18px'}, lg:{fontSize:14,padding:'11px 24px'} };
  const vars = {
    primary: { background:C.gradBtn, color:'#fff', border:'none', boxShadow:`0 4px 14px oklch(0.50 0.22 280 / 0.22)` },
    ghost:   { background:'transparent', color:C.p600, border:'none' },
    outline: { background:'white', color:C.p600, border:`1.5px solid ${C.border}` },
    danger:  { background:'#fef2f2', color:'#dc2626', border:'1.5px solid #fecaca' },
  };
  return (
    <button type={type} onClick={onClick}
      className={`lms-btn-${variant} ${cn||''}`}
      style={{
        cursor:'pointer', fontFamily:'inherit', fontWeight:600,
        borderRadius:10, display:'inline-flex', alignItems:'center', gap:6,
        transition:'all 0.2s', ...sizes[size], ...vars[variant], ...st,
      }}
    >{children}</button>
  );
}

// ── 9. SIDEBAR ───────────────────────────────────────────────
function Sidebar() {
  const { state, dispatch, progress } = useLMS();

  const navItems = [
    { id:'dashboard',     label:'Dashboard',     badgeVal:0 },
    { id:'course',        label:'My Course',      badgeVal:0 },
    { id:'resources',     label:'Resources',      badgeVal:state.resources.length },
    { id:'announcements', label:'Announcements',  badgeVal:state.announcements.length },
  ];

  const icons = {
    dashboard:     (<Svg size={17}><path d="M3 12L12 3L21 12V20a1 1 0 01-1 1H5a1 1 0 01-1-1z"/><polyline points="9 21 9 12 15 12 15 21"/></Svg>),
    course:        (<Svg size={17}><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></Svg>),
    resources:     (<Svg size={17}><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></Svg>),
    announcements: (<Svg size={17}><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></Svg>),
  };

  return (
    <aside style={{
      width:256, background:'#fff', borderRight:`1px solid ${C.borderLight}`,
      display:'flex', flexDirection:'column',
      position:'fixed', top:0, left:0, bottom:0, zIndex:50,
      boxShadow:'2px 0 24px oklch(0.50 0.15 280 / 0.05)',
    }}>
      {/* Logo */}
      <div
        onClick={() => dispatch({ type:'SET_VIEW', view:'dashboard' })}
        style={{ padding:'18px 18px 15px', borderBottom:`1px solid ${C.borderLight}`, cursor:'pointer', flexShrink:0 }}
      >
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{
            width:40, height:40, borderRadius:10, overflow:'hidden',
            background:C.p50, display:'flex', alignItems:'center', justifyContent:'center',
            flexShrink:0, boxShadow:`0 2px 8px oklch(0.50 0.15 280 / 0.10)`,
          }}>
            <img src="uploads/LOGO-ICON.png" style={{ width:34, height:34, objectFit:'contain' }} alt="DVein" />
          </div>
          <div>
            <div style={{ fontSize:15, fontWeight:800, color:C.p800, letterSpacing:'-0.02em', lineHeight:1.1 }}>DVein</div>
            <div style={{ fontSize:8.5, fontWeight:700, color:C.p500, letterSpacing:'0.11em', textTransform:'uppercase' }}>Innovations LMS</div>
          </div>
        </div>
      </div>

      {/* Active course chip */}
      <div style={{
        margin:'12px 12px 6px', padding:'12px 14px',
        background:`linear-gradient(135deg, ${C.p100}, oklch(0.90 0.09 287))`,
        borderRadius:12, flexShrink:0,
      }}>
        <div style={{ fontSize:9, fontWeight:700, color:C.p500, textTransform:'uppercase', letterSpacing:'0.09em', marginBottom:4 }}>Active Course</div>
        <div style={{ fontSize:12, fontWeight:700, color:C.p800, lineHeight:1.4, marginBottom:9, textWrap:'pretty' }}>{state.course.name}</div>
        <div style={{ display:'flex', alignItems:'center', gap:7 }}>
          <div style={{ height:4, flex:1, background:C.p200, borderRadius:2, overflow:'hidden' }}>
            <div style={{ height:'100%', width:`${progress.pct}%`, background:C.p600, borderRadius:2, transition:'width 1.2s ease' }}></div>
          </div>
          <span style={{ fontSize:10, fontWeight:800, color:C.p700 }}>{progress.pct}%</span>
        </div>
      </div>

      <div style={{ padding:'12px 20px 4px', fontSize:9, fontWeight:700, color:C.txtMut, textTransform:'uppercase', letterSpacing:'0.11em', flexShrink:0 }}>Navigation</div>

      {/* Nav */}
      <nav style={{ flex:1, padding:'0 8px 12px', display:'flex', flexDirection:'column', gap:2, overflowY:'auto' }}>
        {navItems.map(item => {
          const active = state.currentView === item.id;
          return (
            <div
              key={item.id}
              onClick={() => dispatch({ type:'SET_VIEW', view:item.id })}
              className="lms-nav-item"
              style={{
                display:'flex', alignItems:'center', gap:10,
                padding:'11px 13px', borderRadius:11, cursor:'pointer',
                background: active ? C.p100 : 'transparent',
                color:      active ? C.p700 : C.txtSub,
                fontWeight: active ? 700   : 500,
                fontSize:14,
              }}
            >
              <span style={{ color: active ? C.p600 : C.txtMut }}>{icons[item.id]}</span>
              <span style={{ flex:1, whiteSpace:'nowrap' }}>{item.label}</span>
              {item.badgeVal > 0 && (
                <span style={{
                  background: active ? C.p600 : C.p200,
                  color: active ? '#fff' : C.p700,
                  fontSize:10, fontWeight:700, borderRadius:20,
                  padding:'1px 7px', lineHeight:1.5, minWidth:20, textAlign:'center',
                }}>{item.badgeVal}</span>
              )}
            </div>
          );
        })}
      </nav>

      <div style={{ height:1, background:C.borderLight, margin:'0 16px', flexShrink:0 }}></div>

      {/* User footer */}
      <div style={{ padding:'14px 18px', display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        <div style={{
          width:36, height:36, borderRadius:'50%',
          background:`linear-gradient(135deg, ${C.p600}, oklch(0.58 0.28 298))`,
          display:'flex', alignItems:'center', justifyContent:'center',
          color:'#fff', fontSize:12, fontWeight:700, flexShrink:0,
          boxShadow:`0 2px 8px oklch(0.50 0.22 280 / 0.28)`,
        }}>AR</div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:13, fontWeight:700, color:C.p800, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{state.course.mentor}</div>
          <div style={{ fontSize:11, color:C.txtSub, fontWeight:500 }}>Lead Mentor</div>
        </div>
        <div style={{ width:8, height:8, borderRadius:'50%', background:'oklch(0.55 0.20 152)', flexShrink:0 }} title="Online"></div>
      </div>
    </aside>
  );
}

// ── 10. TOPBAR ───────────────────────────────────────────────
function TopBar() {
  const { state, dispatch } = useLMS();
  const titles = { dashboard:'Dashboard', course:'Course Overview', resources:'Resource Library', announcements:'Announcements' };
  const showBack = state.currentView !== 'dashboard';

  return (
    <header style={{
      height:64, background:'#fff', borderBottom:`1px solid ${C.borderLight}`,
      display:'flex', alignItems:'center', padding:'0 30px',
      position:'sticky', top:0, zIndex:40, gap:14, flexShrink:0,
      boxShadow:'0 2px 12px oklch(0.50 0.15 280 / 0.06)',
    }}>
      <div style={{ flex:1, display:'flex', alignItems:'center', gap:10 }}>
        {showBack && (
          <button
            onClick={() => dispatch({ type:'SET_VIEW', view:'dashboard' })}
            className="lms-btn-ghost"
            style={{
              display:'flex', alignItems:'center', gap:5, fontSize:13,
              color:C.p500, cursor:'pointer', padding:'5px 10px', borderRadius:8,
              border:'none', background:'transparent', fontFamily:'inherit',
              transition:'all 0.2s', fontWeight:500,
            }}
          >
            <Svg size={15}><polyline points="15 18 9 12 15 6"/></Svg>
            Home
          </button>
        )}
        <h1 style={{ fontSize:18, fontWeight:700, color:C.txt }}>{titles[state.currentView] || 'Dashboard'}</h1>
      </div>

      <div style={{
        display:'flex', alignItems:'center', gap:8,
        background:C.p50, border:`1.5px solid ${C.border}`,
        borderRadius:10, padding:'0 13px', height:38, width:230, cursor:'text',
      }}>
        <Svg size={14} color={C.txtMut}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></Svg>
        <span style={{ fontSize:13, color:C.txtMut }}>Search content...</span>
      </div>

      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        <div
          onClick={() => dispatch({ type:'SET_VIEW', view:'announcements' })}
          style={{
            width:38, height:38, borderRadius:10,
            background:C.p50, border:`1.5px solid ${C.border}`,
            display:'flex', alignItems:'center', justifyContent:'center',
            cursor:'pointer', position:'relative', transition:'all 0.2s',
          }}
        >
          <Svg size={17} color={C.p500}><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></Svg>
          <div style={{ position:'absolute', top:7, right:7, width:7, height:7, borderRadius:'50%', background:'oklch(0.55 0.28 10)', border:'2px solid #fff' }}></div>
        </div>
        <div style={{
          width:38, height:38, borderRadius:'50%',
          background:`linear-gradient(135deg, ${C.p600}, oklch(0.58 0.28 298))`,
          display:'flex', alignItems:'center', justifyContent:'center',
          color:'#fff', fontSize:13, fontWeight:700, cursor:'pointer',
          boxShadow:`0 2px 8px oklch(0.50 0.22 280 / 0.28)`,
        }}>AR</div>
      </div>
    </header>
  );
}

// ── 11. DASHBOARD ────────────────────────────────────────────
function Dashboard() {
  const { state, dispatch, progress } = useLMS();

  const stats = [
    {
      label:'Total Days', value:30,
      icon:<Svg size={22} color={C.p500}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></Svg>,
      accent:C.p100, hl:false,
    },
    {
      label:'Days Filled', value:progress.filled,
      icon:<Svg size={22} color="oklch(0.48 0.18 152)"><polyline points="20 6 9 17 4 12"/></Svg>,
      accent:'oklch(0.93 0.07 152)', hl:false,
    },
    {
      label:'Total Weeks', value:6,
      icon:<Svg size={22} color="oklch(0.52 0.20 30)"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></Svg>,
      accent:'oklch(0.93 0.07 30)', hl:false,
    },
    {
      label:'Completion', value:`${progress.pct}%`,
      icon:<Svg size={22} color="#fff"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></Svg>,
      accent:null, hl:true,
    },
  ];

  return (
    <div className="lms-page" style={{ padding:30 }}>

      {/* Hero Banner */}
      <div style={{
        background:C.grad, backgroundSize:'200% 200%',
        animation:'gradMove 8s ease infinite',
        borderRadius:22, padding:'36px 44px',
        position:'relative', overflow:'hidden',
        marginBottom:22, boxShadow:'0 16px 50px oklch(0.35 0.22 280 / 0.28)',
      }}>
        <div style={{ position:'absolute', top:-70, right:-70, width:280, height:280, borderRadius:'50%', background:'oklch(0.72 0.15 285 / 0.16)' }}></div>
        <div style={{ position:'absolute', bottom:-55, right:130, width:190, height:190, borderRadius:'50%', background:'oklch(0.76 0.18 300 / 0.10)' }}></div>
        <div style={{ position:'absolute', top:30, right:280, width:75, height:75, borderRadius:'50%', background:'oklch(0.82 0.15 272 / 0.08)' }}></div>

        <div style={{ position:'relative', zIndex:1, maxWidth:560 }}>
          <div style={{ fontSize:10.5, fontWeight:700, color:'oklch(0.80 0.12 280)', textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:9 }}>Welcome back, Mentor</div>
          <h2 style={{ fontSize:26, fontWeight:800, color:'#fff', marginBottom:9, lineHeight:1.2, letterSpacing:'-0.02em', textWrap:'pretty' }}>{state.course.name}</h2>
          <p style={{ fontSize:13.5, color:'oklch(0.84 0.10 280)', marginBottom:22, lineHeight:1.65, maxWidth:450, textWrap:'pretty' }}>{state.course.desc}</p>
          <div style={{ maxWidth:320 }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
              <span style={{ fontSize:12, color:'oklch(0.82 0.10 280)', fontWeight:500 }}>Course Progress</span>
              <span style={{ fontSize:13, color:'#fff', fontWeight:800 }}>{progress.pct}%</span>
            </div>
            <div style={{ height:8, background:'oklch(0.50 0.20 280 / 0.30)', borderRadius:4, overflow:'hidden' }}>
              <div style={{ height:'100%', width:`${progress.pct}%`, background:'linear-gradient(90deg, oklch(0.84 0.14 280), white)', borderRadius:4, transition:'width 1s ease' }}></div>
            </div>
            <div style={{ fontSize:12, color:'oklch(0.78 0.10 280)', marginTop:5 }}>{progress.filled} of 30 days have content</div>
          </div>
        </div>

        <div style={{ position:'absolute', right:40, top:'50%', transform:'translateY(-50%)', zIndex:2, textAlign:'center' }}>
          <button
            onClick={() => dispatch({ type:'SET_VIEW', view:'course' })}
            className="lms-btn-pri"
            style={{
              background:'#fff', color:C.p700, border:'none', borderRadius:13,
              padding:'12px 24px', fontSize:14, fontWeight:700, cursor:'pointer',
              display:'block', marginBottom:8, fontFamily:'inherit',
              boxShadow:'0 4px 16px rgba(0,0,0,0.12)', transition:'all 0.25s',
            }}
          >Manage Course →</button>
          <div style={{ fontSize:11, color:'oklch(0.80 0.12 280)', fontWeight:600 }}>{state.course.domain}</div>
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:13, marginBottom:22 }}>
        {stats.map((s, i) => (
          <div key={i}
            className="lms-stat-card lms-card"
            style={{
              background: s.hl ? C.gradBtn : '#fff',
              borderRadius:16, padding:'17px 19px',
              display:'flex', alignItems:'center', gap:12,
              boxShadow: s.hl ? `0 4px 20px oklch(0.50 0.25 280 / 0.22)` : `0 2px 14px oklch(0.50 0.15 280 / 0.06)`,
              border: s.hl ? 'none' : `1.5px solid ${C.borderLight}`,
              transition:'all 0.2s',
            }}
          >
            <div style={{
              width:45, height:45, borderRadius:13,
              background: s.hl ? 'oklch(1 0 0 / 0.14)' : s.accent,
              display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
            }}>{s.icon}</div>
            <div>
              <div style={{ fontSize:27, fontWeight:800, color:s.hl?'#fff':C.p800, lineHeight:1, letterSpacing:'-0.03em' }}>{s.value}</div>
              <div style={{ fontSize:12, color:s.hl?'oklch(0.88 0.10 280)':C.txtSub, fontWeight:500, marginTop:3 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Two column: weeks + announcements */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 370px', gap:20, alignItems:'start' }}>

        {/* Week overview grid */}
        <div style={{ background:'#fff', borderRadius:18, padding:22, boxShadow:`0 2px 16px oklch(0.50 0.15 280 / 0.06)`, border:`1.5px solid ${C.borderLight}` }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:15 }}>
            <h3 style={{ fontSize:16, fontWeight:700, color:C.p800 }}>Week Overview</h3>
            <button onClick={() => dispatch({ type:'SET_VIEW', view:'course' })} className="lms-btn-ghost" style={{ fontSize:12, fontWeight:600, color:C.p500, background:C.p50, border:'none', borderRadius:8, padding:'6px 12px', cursor:'pointer', fontFamily:'inherit', transition:'all 0.2s' }}>
              View All →
            </button>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:11 }}>
            {state.weeks.map((w, i) => {
              const sc = STATUS[w.status] || STATUS['Draft'];
              return (
                <div key={i}
                  onClick={() => { dispatch({ type:'SET_VIEW', view:'course' }); dispatch({ type:'TOGGLE_WEEK', i }); }}
                  className="lms-card"
                  style={{
                    borderRadius:12, padding:'13px 12px', cursor:'pointer', transition:'all 0.25s',
                    border:`1.5px solid ${w.status==='Published'?C.p200:C.borderLight}`,
                    background: w.status==='Published' ? C.p50 : '#fff',
                  }}
                >
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                    <span style={{ fontSize:10, fontWeight:700, color:C.p500, textTransform:'uppercase', letterSpacing:'0.06em' }}>Wk {i+1}</span>
                    <StatusBadge status={w.status} small />
                  </div>
                  <div style={{ fontSize:11.5, fontWeight:600, color:C.p700, lineHeight:1.3, marginBottom:9, minHeight:28, textWrap:'pretty' }}>{w.topic}</div>
                  <div style={{ display:'flex', gap:4 }}>
                    {w.days.map((d, di) => {
                      const ds = STATUS[d.status] || STATUS['Draft'];
                      return <div key={di} style={{ width:7, height:7, borderRadius:'50%', background:(d.topic||d.video||d.notes||d.ppt)?ds.dot:'#e5e7eb' }}></div>;
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Announcements panel */}
        <div style={{ background:'#fff', borderRadius:18, boxShadow:`0 2px 16px oklch(0.50 0.15 280 / 0.06)`, border:`1.5px solid ${C.borderLight}`, overflow:'hidden' }}>
          <div style={{ padding:'15px 17px 12px', borderBottom:`1px solid ${C.borderLight}`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div style={{ display:'flex', alignItems:'center', gap:9 }}>
              <div style={{ width:30, height:30, borderRadius:9, background:'oklch(0.92 0.08 310)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Svg size={14} color="oklch(0.50 0.22 310)"><polyline points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 010 7.07"/></Svg>
              </div>
              <h3 style={{ fontSize:14, fontWeight:700, color:C.p800 }}>Announcements</h3>
            </div>
            <span style={{ fontSize:11, fontWeight:700, color:C.p500, background:C.p100, padding:'2px 8px', borderRadius:20 }}>{state.announcements.length}</span>
          </div>

          <div style={{ padding:'12px 15px', borderBottom:`1px solid ${C.borderLight}` }}>
            <textarea
              value={state.announceDraft}
              onChange={e => dispatch({ type:'SET_ANN_DRAFT', v:e.target.value })}
              placeholder="Post an announcement..."
              className="lms-input"
              style={{ width:'100%', border:`1.5px solid ${C.border}`, borderRadius:10, padding:'9px 11px', fontSize:13, resize:'none', height:58, background:C.p50, lineHeight:1.5, display:'block', color:C.txt }}
            />
            <div style={{ display:'flex', justifyContent:'flex-end', marginTop:7 }}>
              <Btn onClick={() => dispatch({ type:'POST_ANN' })} size="sm">Post</Btn>
            </div>
          </div>

          <div style={{ maxHeight:280, overflowY:'auto' }}>
            {state.announcements.slice(0, 4).map(ann => (
              <div key={ann.id} style={{ padding:'11px 15px', borderBottom:`1px solid ${C.borderLight}`, display:'flex', gap:10, transition:'background 0.15s' }}>
                <div style={{ width:28, height:28, borderRadius:'50%', background:'oklch(0.92 0.07 310)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, marginTop:1 }}>
                  <Svg size={11} color="oklch(0.50 0.22 310)"><path d="M3 11l19-9-9 19-2-8-8-2z"/></Svg>
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:13, color:C.txt, lineHeight:1.5, marginBottom:3, textWrap:'pretty' }}>{ann.msg}</p>
                  <span style={{ fontSize:11, color:C.txtMut, fontWeight:500 }}>{fmtRel(ann.ts)}</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ padding:'9px 15px', textAlign:'center' }}>
            <span onClick={() => dispatch({ type:'SET_VIEW', view:'announcements' })} style={{ fontSize:12, fontWeight:600, color:C.p500, cursor:'pointer' }}>View all →</span>
          </div>
        </div>

      </div>
    </div>
  );
}

// ── 12. COURSE VIEW ──────────────────────────────────────────
function CourseView() {
  const { state, dispatch, progress } = useLMS();
  const sw = state.selectedWeek;
  const cw = sw !== null ? state.weeks[sw] : null;

  return (
    <div className="lms-page">

      {/* Banner */}
      <div style={{ background:C.grad, padding:'26px 32px 22px', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-80, right:-80, width:280, height:280, borderRadius:'50%', background:'oklch(0.70 0.15 285 / 0.14)' }}></div>
        <div style={{ position:'relative', zIndex:1, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:10, fontWeight:700, color:'oklch(0.78 0.12 280)', textTransform:'uppercase', letterSpacing:'0.10em', marginBottom:6 }}>{state.course.domain}</div>
            <h2 style={{ fontSize:22, fontWeight:800, color:'#fff', marginBottom:5, letterSpacing:'-0.02em' }}>{state.course.name}</h2>
            <div style={{ fontSize:13, color:'oklch(0.82 0.10 280)', display:'flex', alignItems:'center', gap:8 }}>
              <span>Mentor: {state.course.mentor}</span>
              <span style={{ opacity:0.4 }}>·</span>
              <span>{progress.filled}/30 days filled</span>
            </div>
          </div>
          <div style={{ background:'oklch(1 0 0 / 0.12)', borderRadius:14, padding:'13px 19px', textAlign:'center', backdropFilter:'blur(10px)' }}>
            <div style={{ fontSize:26, fontWeight:800, color:'#fff', lineHeight:1 }}>{progress.pct}%</div>
            <div style={{ fontSize:11, color:'oklch(0.82 0.10 280)', marginTop:3, fontWeight:500 }}>Complete</div>
          </div>
        </div>
      </div>

      <div style={{ padding:'24px 28px' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
          <h3 style={{ fontSize:18, fontWeight:700, color:C.p800 }}>Course Weeks</h3>
          <div style={{ fontSize:12, color:C.txtSub, background:'#fff', border:`1.5px solid ${C.border}`, borderRadius:10, padding:'6px 13px', fontWeight:600 }}>6 weeks · 30 days</div>
        </div>

        {/* Week cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:18 }}>
          {state.weeks.map((w, i) => {
            const filled = w.days.filter(d => d.topic||d.video||d.notes||d.ppt).length;
            const isSelected = sw === i;
            return (
              <div key={i}
                onClick={() => dispatch({ type:'TOGGLE_WEEK', i })}
                className="lms-week-card"
                style={{
                  background:'#fff', borderRadius:16, padding:18, cursor:'pointer',
                  border:`2px solid ${isSelected ? C.p400 : C.borderLight}`,
                  boxShadow: isSelected ? `0 8px 32px oklch(0.50 0.20 280 / 0.16)` : `0 2px 14px oklch(0.50 0.15 280 / 0.06)`,
                  transition:'all 0.3s',
                }}
              >
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:10 }}>
                  <span style={{ fontSize:10, fontWeight:700, color:'#fff', background:C.p600, padding:'3px 9px', borderRadius:8, textTransform:'uppercase', letterSpacing:'0.06em', flexShrink:0 }}>Week {i+1}</span>
                  <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                    {w.remarks && (
                      <div style={{ width:20, height:20, borderRadius:6, background:'oklch(0.93 0.07 60)', display:'flex', alignItems:'center', justifyContent:'center' }} title="Has remarks">
                        <Svg size={10} color="oklch(0.52 0.22 60)"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></Svg>
                      </div>
                    )}
                    <StatusBadge status={w.status} small />
                  </div>
                </div>
                <h4 style={{ fontSize:14, fontWeight:700, color:C.p700, marginBottom:13, lineHeight:1.4, minHeight:38, textWrap:'pretty' }}>{w.topic}</h4>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div style={{ display:'flex', gap:5 }}>
                    {w.days.map((d, di) => {
                      const ds = STATUS[d.status] || STATUS['Draft'];
                      return <div key={di} style={{ width:9, height:9, borderRadius:'50%', background:(d.topic||d.video||d.notes||d.ppt)?ds.dot:'#e5e7eb', transition:'all 0.2s' }}></div>;
                    })}
                  </div>
                  <span style={{ fontSize:11, color:C.txtSub, fontWeight:600 }}>{filled}/5 days</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Week detail panel */}
        <div style={{
          overflow:'hidden',
          maxHeight: sw !== null ? '700px' : '0px',
          opacity: sw !== null ? 1 : 0,
          transition:'max-height 0.55s cubic-bezier(0.4,0,0.2,1), opacity 0.35s ease',
        }}>
          {cw && (
            <div className="lms-week-detail" style={{
              background:'#fff', borderRadius:18, padding:22,
              boxShadow:`0 4px 28px oklch(0.50 0.18 280 / 0.10)`,
              border:`2px solid ${C.p200}`, marginBottom:8,
            }}>
              {/* Week header */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:17 }}>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:C.gradBtn, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:11, fontWeight:800, flexShrink:0 }}>W{sw+1}</div>
                  <div>
                    <h3 style={{ fontSize:16, fontWeight:700, color:C.p800, marginBottom:4 }}>{cw.topic}</h3>
                    <StatusBadge status={cw.status} />
                  </div>
                </div>
                <button onClick={() => dispatch({ type:'CLOSE_WEEK' })} style={{ width:30, height:30, borderRadius:'50%', border:'none', background:C.p50, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s' }}>
                  <Svg size={13} color={C.p400}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></Svg>
                </button>
              </div>

              {/* Remarks */}
              <div style={{ marginBottom:18 }}>
                <label style={{ fontSize:10.5, fontWeight:700, color:C.p500, textTransform:'uppercase', letterSpacing:'0.07em', display:'block', marginBottom:6 }}>Mentor Remarks</label>
                <textarea
                  value={cw.remarks}
                  onChange={e => dispatch({ type:'UPD_WEEK_REMARKS', v:e.target.value })}
                  placeholder="Add week goals, context, or notes for students..."
                  className="lms-input"
                  style={{ width:'100%', border:`1.5px solid ${C.border}`, borderRadius:11, padding:'11px 13px', fontSize:13, resize:'none', height:70, background:C.p50, lineHeight:1.6, display:'block', color:C.txt }}
                />
              </div>

              {/* Day cells */}
              <div>
                <label style={{ fontSize:10.5, fontWeight:700, color:C.p500, textTransform:'uppercase', letterSpacing:'0.07em', display:'block', marginBottom:8 }}>Daily Content</label>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:9 }}>
                  {cw.days.map((d, di) => {
                    const ds = STATUS[d.status] || STATUS['Draft'];
                    const hasCnt = !!(d.topic||d.video||d.notes||d.ppt);
                    return (
                      <div key={di}
                        onClick={() => dispatch({ type:'OPEN_DAY', di })}
                        className="lms-day-cell"
                        style={{
                          borderRadius:13, padding:'13px 10px',
                          border:`1.5px solid ${hasCnt ? ds.bd : C.border}`,
                          background: hasCnt ? ds.bg : '#fff',
                          cursor:'pointer', textAlign:'center', position:'relative', transition:'all 0.25s',
                        }}
                      >
                        {di===2 && <div style={{ position:'absolute', top:-7, right:-4, background:'oklch(0.50 0.20 195)', color:'#fff', fontSize:8, fontWeight:700, borderRadius:5, padding:'1px 5px' }}>QUIZ</div>}
                        {di===4 && <div style={{ position:'absolute', top:-7, right:-4, background:'oklch(0.50 0.22 330)', color:'#fff', fontSize:8, fontWeight:700, borderRadius:5, padding:'1px 5px' }}>PROJ</div>}
                        <div style={{ fontSize:12, fontWeight:700, color:C.p700, marginBottom:6 }}>{DSHORT[di]}</div>
                        <div style={{ width:9, height:9, borderRadius:'50%', background:ds.dot, margin:'0 auto 5px' }}></div>
                        <div style={{ fontSize:9, color:ds.c, fontWeight:700, background:ds.bg, padding:'2px 5px', borderRadius:5, marginBottom:7, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{d.status}</div>
                        <div style={{ display:'flex', gap:3, justifyContent:'center' }}>
                          {(d.video||d.videoLink) && <div style={{ width:14, height:14, borderRadius:4, background:'oklch(0.92 0.07 230)', display:'flex', alignItems:'center', justifyContent:'center' }}><Svg size={7} fill="oklch(0.50 0.20 230)"><polygon points="5 3 19 12 5 21 5 3"/></Svg></div>}
                          {(d.notes||d.notesLink) && <div style={{ width:14, height:14, borderRadius:4, background:'oklch(0.92 0.07 152)', display:'flex', alignItems:'center', justifyContent:'center' }}><Svg size={7} color="oklch(0.48 0.18 152)"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/></Svg></div>}
                          {(d.ppt||d.pptLink)    && <div style={{ width:14, height:14, borderRadius:4, background:'oklch(0.92 0.07 30)',  display:'flex', alignItems:'center', justifyContent:'center' }}><Svg size={7} color="oklch(0.55 0.20 30)"><rect x="2" y="3" width="20" height="14" rx="2"/></Svg></div>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── 13. RESOURCES VIEW ───────────────────────────────────────
function ResourcesView() {
  const { state, dispatch } = useLMS();
  return (
    <div className="lms-page" style={{ padding:30 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:800, color:C.p800, marginBottom:4 }}>Resource Library</h2>
          <p style={{ fontSize:13, color:C.txtSub }}>Shared course materials — available to all students</p>
        </div>
        <span style={{ fontSize:12, fontWeight:700, color:C.p500, background:C.p100, padding:'5px 14px', borderRadius:20 }}>{state.resources.length} items</span>
      </div>

      {/* Add form */}
      <div style={{ background:'#fff', borderRadius:16, padding:18, boxShadow:`0 2px 14px oklch(0.50 0.15 280 / 0.07)`, border:`1.5px solid ${C.border}`, marginBottom:18 }}>
        <div style={{ fontSize:10.5, fontWeight:700, color:C.p500, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:11 }}>Add New Resource</div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 130px auto', gap:9, marginBottom:9 }}>
          <input
            type="text" value={state.newResTitle}
            onChange={e => dispatch({ type:'SET_RES_TITLE', v:e.target.value })}
            placeholder="Resource title..."
            className="lms-input"
            style={{ border:`1.5px solid ${C.border}`, borderRadius:10, padding:'9px 13px', fontSize:13, outline:'none', color:C.txt, background:C.p50 }}
          />
          <select
            value={state.newResType}
            onChange={e => dispatch({ type:'SET_RES_TYPE', v:e.target.value })}
            style={{ border:`1.5px solid ${C.border}`, borderRadius:10, padding:'9px 11px', fontSize:13, fontFamily:'inherit', outline:'none', color:C.txt, background:'#fff', cursor:'pointer' }}
          >
            {Object.keys(RES_TYPE).map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <Btn onClick={() => dispatch({ type:'ADD_RES' })}>+ Add</Btn>
        </div>
        <input
          type="text" value={state.newResLink}
          onChange={e => dispatch({ type:'SET_RES_LINK', v:e.target.value })}
          placeholder="Optional URL link..."
          className="lms-input"
          style={{ width:'100%', border:`1.5px solid ${C.border}`, borderRadius:10, padding:'9px 13px', fontSize:13, outline:'none', color:C.txt, background:C.p50 }}
        />
      </div>

      {/* Resources grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:13 }}>
        {state.resources.map(res => {
          const rt = RES_TYPE[res.type] || RES_TYPE.Document;
          return (
            <div key={res.id} className="lms-card" style={{ background:'#fff', borderRadius:14, padding:16, boxShadow:`0 2px 12px oklch(0.50 0.15 280 / 0.07)`, border:`1.5px solid ${C.borderLight}`, transition:'all 0.25s' }}>
              <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:11 }}>
                <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                  <div style={{ width:34, height:34, borderRadius:10, background:rt.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>{rt.emoji}</div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:700, color:C.p700, marginBottom:2, textWrap:'pretty' }}>{res.title}</div>
                    <span style={{ fontSize:10, fontWeight:700, color:rt.c, background:rt.bg, padding:'1px 6px', borderRadius:5 }}>{res.type}</span>
                  </div>
                </div>
                <button onClick={() => dispatch({ type:'RM_RES', id:res.id })} style={{ width:26, height:26, borderRadius:'50%', border:'none', background:'#fef2f2', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s', flexShrink:0 }}>
                  <Svg size={10} color="#dc2626"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></Svg>
                </button>
              </div>
              <input
                type="text" value={res.link}
                onChange={e => dispatch({ type:'UPD_RES_LINK', id:res.id, v:e.target.value })}
                placeholder="Paste link URL..."
                className="lms-input"
                style={{ width:'100%', border:`1.5px solid ${C.border}`, borderRadius:9, padding:'7px 11px', fontSize:12, outline:'none', color:C.txtSub, background:C.p50 }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── 14. ANNOUNCEMENTS VIEW ───────────────────────────────────
function AnnouncementsView() {
  const { state, dispatch } = useLMS();
  return (
    <div className="lms-page" style={{ padding:30, maxWidth:700, margin:'0 auto' }}>
      <div style={{ display:'flex', alignItems:'center', gap:13, marginBottom:24 }}>
        <div style={{ width:46, height:46, borderRadius:14, background:'oklch(0.90 0.08 310)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
          <Svg size={22} color="oklch(0.50 0.22 310)">
            <polyline points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
            <path d="M15.54 8.46a5 5 0 010 7.07"/>
            <path d="M19.07 4.93a10 10 0 010 14.14"/>
          </Svg>
        </div>
        <div>
          <h2 style={{ fontSize:22, fontWeight:800, color:C.p800 }}>Announcements</h2>
          <p style={{ fontSize:13, color:C.txtSub }}>{state.announcements.length} posts · Newest first</p>
        </div>
      </div>

      {/* Post form */}
      <div style={{ background:'#fff', borderRadius:18, padding:18, boxShadow:`0 2px 16px oklch(0.50 0.15 280 / 0.07)`, border:`1.5px solid ${C.border}`, marginBottom:20 }}>
        <div style={{ display:'flex', gap:11, alignItems:'flex-start' }}>
          <div style={{ width:36, height:36, borderRadius:'50%', background:C.gradBtn, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:12, fontWeight:700, flexShrink:0 }}>AR</div>
          <div style={{ flex:1 }}>
            <textarea
              value={state.announceDraft}
              onChange={e => dispatch({ type:'SET_ANN_DRAFT', v:e.target.value })}
              placeholder="What do you want to share with your students?"
              className="lms-input"
              style={{ width:'100%', border:`1.5px solid ${C.border}`, borderRadius:11, padding:'11px 13px', fontSize:14, resize:'none', height:82, background:C.p50, lineHeight:1.6, display:'block', color:C.txt }}
            />
            <div style={{ display:'flex', justifyContent:'flex-end', marginTop:9 }}>
              <Btn onClick={() => dispatch({ type:'POST_ANN' })} size="lg">Post Announcement</Btn>
            </div>
          </div>
        </div>
      </div>

      {/* Feed */}
      <div style={{ display:'flex', flexDirection:'column', gap:11 }}>
        {state.announcements.map(ann => (
          <div key={ann.id} className="lms-card" style={{ background:'#fff', borderRadius:16, padding:'16px 18px', boxShadow:`0 2px 12px oklch(0.50 0.15 280 / 0.07)`, border:`1.5px solid ${C.borderLight}`, display:'flex', gap:12, transition:'all 0.2s' }}>
            <div style={{ width:38, height:38, borderRadius:'50%', background:'linear-gradient(135deg,oklch(0.52 0.22 310),oklch(0.62 0.22 300))', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <Svg size={14} color="#fff"><path d="M3 11l19-9-9 19-2-8-8-2z"/></Svg>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:13, fontWeight:700, color:C.p600 }}>{state.course.mentor}</span>
                <span style={{ fontSize:11, color:C.txtMut, background:C.p50, padding:'2px 9px', borderRadius:8, fontWeight:500 }}>{fmtRel(ann.ts)}</span>
              </div>
              <p style={{ fontSize:14, color:C.txt, lineHeight:1.65, textWrap:'pretty' }}>{ann.msg}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 15. CONTENT CARD (reusable upload card) ──────────────────
function ContentCard({ hue, label, icon, hasFile, fileName, link, onLink, accept, onUpload }) {
  const acBg   = `oklch(0.93 0.08 ${hue})`;
  const acBd   = `oklch(0.89 0.07 ${hue})`;
  const acDark = `oklch(0.48 0.18 ${hue})`;
  const acText = `oklch(0.25 0.16 ${hue})`;
  const acLight= `oklch(0.97 0.02 ${hue})`;

  return (
    <div style={{ borderRadius:13, overflow:'hidden', border:`1.5px solid ${acBd}` }}>
      <div style={{ background:acBg, padding:'10px 13px', display:'flex', alignItems:'center', gap:7 }}>
        <div style={{ width:25, height:25, borderRadius:7, background:acDark, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{icon}</div>
        <span style={{ fontSize:12, fontWeight:700, color:acText }}>{label}</span>
      </div>
      <div style={{ padding:10, background:acLight, display:'flex', flexDirection:'column', gap:7 }}>
        {hasFile && (
          <div style={{ display:'flex', alignItems:'center', gap:5, background:`oklch(0.92 0.07 ${hue})`, borderRadius:7, padding:'5px 9px' }}>
            <Svg size={10} color={acDark}><polyline points="20 6 9 17 4 12"/></Svg>
            <span style={{ fontSize:11, color:acText, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', flex:1 }}>{fileName}</span>
          </div>
        )}
        <label style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:5, background:acDark, color:'#fff', borderRadius:7, padding:'7px', fontSize:11, fontWeight:600, cursor:'pointer', transition:'filter 0.2s', width:'100%', textAlign:'center' }}>
          <Svg size={10} color="white"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></Svg>
          Upload {label}
          <input type="file" style={{ display:'none' }} accept={accept} onChange={e => { const f = e.target.files && e.target.files[0]; if (f) onUpload(f); }} />
        </label>
        <input
          type="text" value={link} onChange={e => onLink(e.target.value)}
          placeholder="or paste link..."
          style={{ width:'100%', border:`1px solid ${acBd}`, borderRadius:6, padding:'5px 8px', fontSize:11, fontFamily:'inherit', outline:'none', background:'white', color:acText }}
        />
      </div>
    </div>
  );
}

// ── 16. DAY MODAL ────────────────────────────────────────────
function DayModal() {
  const { state, dispatch } = useLMS();
  const sw = state.selectedWeek;
  const sd = state.selectedDay;
  const cw  = state.weeks[sw];
  const day = cw ? cw.days[sd] : null;

  if (!day || !cw) return null;

  const dst   = STATUS[day.status] || STATUS['Draft'];
  const isWed = sd === 2;
  const isFri = sd === 4;

  const upd  = (f, v) => dispatch({ type:'UPD_DAY', f, v });
  const updN = (sec, f, v) => dispatch({ type:'UPD_DAY_NESTED', sec, f, v });

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={() => dispatch({ type:'CLOSE_DAY' })}
        className="lms-backdrop"
        style={{ position:'fixed', inset:0, background:'oklch(0.14 0.10 280 / 0.55)', zIndex:100, backdropFilter:'blur(6px)' }}
      ></div>

      {/* Modal */}
      <div
        className="lms-modal"
        style={{
          position:'fixed', top:'50%', left:'50%',
          transform:'translate(-50%,-50%)',
          zIndex:101, width:'calc(100vw - 290px)', maxWidth:980,
          maxHeight:'88vh', background:'#fff', borderRadius:22,
          boxShadow:'0 32px 80px oklch(0.24 0.18 280 / 0.34)',
          display:'flex', flexDirection:'column', overflow:'hidden',
        }}
      >
        {/* Header */}
        <div style={{ background:C.grad, padding:'16px 21px', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:11 }}>
            <div style={{ width:34, height:34, borderRadius:10, background:'oklch(1 0 0 / 0.15)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:10, fontWeight:800, flexShrink:0 }}>W{sw+1}</div>
            <div>
              <div style={{ fontSize:11, color:'oklch(0.80 0.10 280)', fontWeight:600, marginBottom:2 }}>{cw.topic}</div>
              <h2 style={{ fontSize:18, fontWeight:800, color:'#fff', letterSpacing:'-0.01em' }}>{day.name}</h2>
            </div>
          </div>
          <button onClick={() => dispatch({ type:'CLOSE_DAY' })} style={{ width:34, height:34, borderRadius:'50%', border:'none', background:'oklch(1 0 0 / 0.15)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s' }}>
            <Svg size={15} color="#fff"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></Svg>
          </button>
        </div>

        {/* Day tabs */}
        <div style={{ background:C.p50, borderBottom:`1.5px solid ${C.border}`, padding:'9px 20px', display:'flex', gap:6, flexShrink:0, overflowX:'auto' }}>
          {DAYS.map((name, i) => {
            const ds = STATUS[cw.days[i].status] || STATUS['Draft'];
            const isActive = sd === i;
            return (
              <button key={i}
                onClick={() => dispatch({ type:'SET_DAY_TAB', di:i })}
                style={{
                  display:'flex', alignItems:'center', gap:6,
                  padding:'8px 15px', borderRadius:10,
                  border:`1.5px solid ${isActive ? C.p400 : C.border}`,
                  background: isActive ? '#fff' : 'transparent',
                  color: isActive ? C.p700 : C.txtSub,
                  fontSize:13, fontWeight: isActive ? 700 : 500,
                  cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap', flexShrink:0, transition:'all 0.2s',
                }}
              >
                <div style={{ width:7, height:7, borderRadius:'50%', background:ds.dot, flexShrink:0 }}></div>
                {DSHORT[i]}
                {i===2 && <span style={{ fontSize:8.5, fontWeight:700, color:'oklch(0.50 0.20 195)', background:'oklch(0.92 0.07 195)', padding:'1px 5px', borderRadius:4 }}>QUIZ</span>}
                {i===4 && <span style={{ fontSize:8.5, fontWeight:700, color:'oklch(0.50 0.22 330)', background:'oklch(0.92 0.07 330)', padding:'1px 5px', borderRadius:4 }}>PROJ</span>}
              </button>
            );
          })}
        </div>

        {/* Scrollable body */}
        <div style={{ flex:1, overflowY:'auto', padding:'20px 22px' }}>

          {/* Status chip + topic */}
          <div style={{ display:'flex', gap:11, alignItems:'center', marginBottom:16 }}>
            <div
              onClick={() => dispatch({ type:'CYCLE_STATUS' })}
              style={{ display:'flex', alignItems:'center', gap:7, padding:'8px 14px', borderRadius:10, background:dst.bg, border:`1.5px solid ${dst.bd}`, cursor:'pointer', flexShrink:0, userSelect:'none', transition:'all 0.2s' }}
              title="Click to cycle status"
            >
              <div style={{ width:8, height:8, borderRadius:'50%', background:dst.dot }}></div>
              <span style={{ fontSize:12, fontWeight:700, color:dst.c, whiteSpace:'nowrap' }}>{day.status}</span>
              <Svg size={11} color={dst.c}><polyline points="6 9 12 15 18 9"/></Svg>
            </div>
            <input
              type="text" value={day.topic}
              onChange={e => upd('topic', e.target.value)}
              placeholder="Day topic / title..."
              className="lms-input"
              style={{ flex:1, border:`1.5px solid ${C.border}`, borderRadius:10, padding:'9px 13px', fontSize:14, fontWeight:600, outline:'none', color:C.txt, background:C.p50, transition:'border-color 0.2s' }}
            />
          </div>

          {/* Tags */}
          <div style={{ marginBottom:16 }}>
            <label style={{ fontSize:10.5, fontWeight:700, color:C.p500, textTransform:'uppercase', letterSpacing:'0.07em', display:'block', marginBottom:7 }}>Skills / Tags</label>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6, alignItems:'center' }}>
              {day.tags.map((tag, ti) => (
                <span key={ti} className="lms-tag" style={{ display:'flex', alignItems:'center', gap:5, background:C.p100, color:C.p700, fontSize:12, fontWeight:600, padding:'4px 10px', borderRadius:8 }}>
                  {tag}
                  <span onClick={() => dispatch({ type:'RM_TAG', ti })} style={{ cursor:'pointer', opacity:0.5, fontSize:15, lineHeight:1, marginLeft:1 }}>×</span>
                </span>
              ))}
              <input
                type="text" value={day.newTag}
                onChange={e => upd('newTag', e.target.value)}
                onKeyDown={e => { if (e.key==='Enter') { e.preventDefault(); dispatch({ type:'ADD_TAG' }); } }}
                placeholder="+ Add tag"
                style={{ border:`1.5px dashed ${C.p200}`, borderRadius:8, padding:'4px 10px', fontSize:12, fontWeight:600, fontFamily:'inherit', outline:'none', background:'transparent', color:C.p600, width:90, transition:'all 0.2s' }}
              />
            </div>
          </div>

          {/* Upload cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:14 }}>
            <ContentCard
              hue="230" label="Video"
              icon={<Svg size={10} fill="white"><polygon points="5 3 19 12 5 21 5 3"/></Svg>}
              hasFile={!!day.video} fileName={day.video && day.video.name}
              link={day.videoLink} onLink={v => upd('videoLink', v)}
              accept="video/*" onUpload={f => upd('video', { name:f.name })}
            />
            <ContentCard
              hue="152" label="Notes / PDF"
              icon={<Svg size={10} color="white"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></Svg>}
              hasFile={!!day.notes} fileName={day.notes && day.notes.name}
              link={day.notesLink} onLink={v => upd('notesLink', v)}
              accept=".pdf,.doc,.docx" onUpload={f => upd('notes', { name:f.name })}
            />
            <ContentCard
              hue="30" label="Presentation"
              icon={<Svg size={10} color="white"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></Svg>}
              hasFile={!!day.ppt} fileName={day.ppt && day.ppt.name}
              link={day.pptLink} onLink={v => upd('pptLink', v)}
              accept=".ppt,.pptx" onUpload={f => upd('ppt', { name:f.name })}
            />
          </div>

          {/* Wednesday — Assessment */}
          {isWed && (
            <div style={{ background:'oklch(0.96 0.04 195)', borderRadius:13, padding:'14px 16px', marginBottom:12, border:'1.5px solid oklch(0.88 0.08 195)' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:11 }}>
                <div style={{ width:25, height:25, borderRadius:7, background:'oklch(0.50 0.20 195)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Svg size={11} color="white"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></Svg>
                </div>
                <span style={{ fontSize:13, fontWeight:700, color:'oklch(0.27 0.18 195)' }}>Mid-Week Assessment</span>
                {day.assessment.link && <span style={{ fontSize:9.5, fontWeight:700, color:'#059669', background:'#ecfdf5', padding:'2px 8px', borderRadius:8, marginLeft:'auto' }}>Active</span>}
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:9 }}>
                <input type="text" value={day.assessment.title} onChange={e => updN('assessment','title',e.target.value)} placeholder="Assessment title..." style={{ border:'1.5px solid oklch(0.86 0.08 195)', borderRadius:9, padding:'8px 11px', fontSize:13, fontFamily:'inherit', outline:'none', color:'oklch(0.27 0.15 195)', background:'#fff' }} />
                <input type="text" value={day.assessment.link}  onChange={e => updN('assessment','link', e.target.value)} placeholder="Google Forms link..."  style={{ border:'1.5px solid oklch(0.86 0.08 195)', borderRadius:9, padding:'8px 11px', fontSize:13, fontFamily:'inherit', outline:'none', color:'oklch(0.27 0.15 195)', background:'#fff' }} />
              </div>
            </div>
          )}

          {/* Friday — Assignment */}
          {isFri && (
            <div style={{ background:'oklch(0.96 0.04 330)', borderRadius:13, padding:'14px 16px', marginBottom:12, border:'1.5px solid oklch(0.88 0.08 330)' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:11 }}>
                <div style={{ width:25, height:25, borderRadius:7, background:'oklch(0.50 0.22 330)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Svg size={11} color="white"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></Svg>
                </div>
                <span style={{ fontSize:13, fontWeight:700, color:'oklch(0.27 0.18 330)' }}>Weekend Assignment / Mini-Project</span>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:9, marginBottom:9 }}>
                <input type="text" value={day.assignment.title}          onChange={e => updN('assignment','title',          e.target.value)} placeholder="Assignment title..."  style={{ border:'1.5px solid oklch(0.86 0.08 330)', borderRadius:9, padding:'8px 11px', fontSize:13, fontFamily:'inherit', outline:'none', color:'oklch(0.27 0.16 330)', background:'#fff' }} />
                <input type="text" value={day.assignment.submissionLink} onChange={e => updN('assignment','submissionLink', e.target.value)} placeholder="Submission link..."   style={{ border:'1.5px solid oklch(0.86 0.08 330)', borderRadius:9, padding:'8px 11px', fontSize:13, fontFamily:'inherit', outline:'none', color:'oklch(0.27 0.16 330)', background:'#fff' }} />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:9 }}>
                <textarea value={day.assignment.instructions} onChange={e => updN('assignment','instructions',e.target.value)} placeholder="Instructions for students..." style={{ border:'1.5px solid oklch(0.86 0.08 330)', borderRadius:9, padding:'8px 11px', fontSize:13, fontFamily:'inherit', outline:'none', color:'oklch(0.27 0.16 330)', background:'#fff', resize:'none', height:66, lineHeight:1.5, display:'block', width:'100%' }} />
                <div>
                  <label style={{ fontSize:10, fontWeight:600, color:'oklch(0.48 0.18 330)', display:'block', marginBottom:4 }}>Due Date</label>
                  <input type="date" value={day.assignment.dueDate} onChange={e => updN('assignment','dueDate',e.target.value)} style={{ border:'1.5px solid oklch(0.86 0.08 330)', borderRadius:9, padding:'8px 10px', fontSize:12, fontFamily:'inherit', outline:'none', color:'oklch(0.27 0.16 330)', background:'#fff', cursor:'pointer' }} />
                </div>
              </div>
            </div>
          )}

          {/* Last updated + revision note */}
          <div style={{ display:'flex', alignItems:'center', gap:11, marginBottom:16, padding:'10px 13px', background:C.p50, borderRadius:10, border:`1px solid ${C.border}` }}>
            <Svg size={13} color={C.p500}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></Svg>
            <span style={{ fontSize:12, color:C.txtSub, fontWeight:500, whiteSpace:'nowrap', flexShrink:0 }}>Last updated: {fmtDate(day.lastUpdated)}</span>
            <input type="text" value={day.revisionNote} onChange={e => upd('revisionNote', e.target.value)} placeholder="Add a revision note..." style={{ flex:1, border:'none', background:'transparent', fontSize:12, fontFamily:'inherit', outline:'none', color:C.txtSub, minWidth:0 }} />
          </div>

          {/* Actions */}
          <div style={{ display:'flex', justifyContent:'flex-end', gap:9 }}>
            <Btn onClick={() => dispatch({ type:'CLOSE_DAY' })} variant="outline" size="lg">Cancel</Btn>
            <Btn onClick={() => dispatch({ type:'SAVE_DAY' })} size="lg">
              <Svg size={15} color="white"><polyline points="20 6 9 17 4 12"/></Svg>
              Save Day
            </Btn>
          </div>

        </div>
      </div>
    </>
  );
}

// ── 17. ROOT APP ─────────────────────────────────────────────
function App() {
  const [state, dispatch] = useReducer(lmsReducer, INITIAL_STATE);
  const progress = useMemo(() => calcProgress(state.weeks), [state.weeks]);

  return (
    <LMSCtx.Provider value={{ state, dispatch, progress }}>
      <GlobalStyles />
      <div style={{ display:'flex', minHeight:'100vh', background:C.bg }}>
        <Sidebar />
        <div style={{ flex:1, marginLeft:256, display:'flex', flexDirection:'column', minHeight:'100vh' }}>
          <TopBar />
          <main style={{ flex:1, overflowY:'auto' }}>
            {state.currentView === 'dashboard'     && <Dashboard />}
            {state.currentView === 'course'        && <CourseView />}
            {state.currentView === 'resources'     && <ResourcesView />}
            {state.currentView === 'announcements' && <AnnouncementsView />}
          </main>
        </div>
        {state.dayModalOpen && <DayModal />}
      </div>
    </LMSCtx.Provider>
  );
}

module.exports = { App };
