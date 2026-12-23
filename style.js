globalThis.ReelRankStyle = ` 
:host { all: initial; display:block; position:fixed; inset:auto 0 0 auto; z-index:2147483647; color-scheme:light; }
* { box-sizing:border-box; }
[hidden] { display:none!important; }
:is(.launch, .scrim) {
  --text:#1c1c20; --muted:#686970; --line:#e7e7e9; --light:#f3f3f5;
  --orange:#ff572e; --hot:#d53912; --focus:#e84b21;
  text-align:left; direction:ltr; color:var(--text); -webkit-font-smoothing:antialiased;
  font: 14px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;
  font-variant-numeric:tabular-nums;
}
button,a,select { color:inherit; font:inherit; cursor:pointer; border:0; padding:0; background:none; text-decoration:none; -webkit-tap-highlight-color:transparent; }
button:disabled,select:disabled { cursor:default; opacity:.45; }
a,button,.row,.control,.brand,.pill,.stats,.tabs,.filters,.top,.bottom,.bar,.line,.who,.tools,.box { display:flex; align-items:center; }
button,.pill,.control,.box { justify-content:center; }
button,.control,.box,.pill { white-space:nowrap; }
button,select,.control,.launch { transition:background-color .14s, color .14s, box-shadow .14s; }
:is(button,select,a):focus-visible { outline:3px solid var(--focus); outline-offset:2px; }
svg { display:block; width:17px; height:17px; flex-shrink:0; }
.mark { width:31px; height:31px; }
.launch { position:fixed; bottom:24px; right:24px; z-index:1; background:#19191d; color:white; height:48px; padding:0 16px 0 10px; gap:10px; border-radius:15px; font-weight:650; box-shadow:0 4px 18px #08080e29,0 0 0 1px #ffffff42; }
.launch:hover,.primary:hover:not(:disabled) { background:#36363a; }
.launch .mark { width:28px; height:28px; }
.launch .amount { color:#eee; background:#ffffff24; padding:2px 7px; border-radius:7px; font-size:12px; }
.scrim { position:fixed; inset:0; padding:clamp(10px,4vh,54px) clamp(10px,4vw,70px); background:rgb(20 20 25 / .52); backdrop-filter:blur(6px); display:flex; justify-content:center; overscroll-behavior:contain; }
.shell { background:#fff; width:min(1220px,100%); border-radius:22px; box-shadow:0 25px 85px #0003; display:flex; flex-direction:column; overflow:hidden; position:relative; }
.top,.bottom,.bar { gap:16px; justify-content:space-between; flex-shrink:0; }
.top { padding:20px 24px; border-bottom:1px solid var(--line); }
.brand { font-size:21px; font-weight:770; letter-spacing:-.9px; gap:9px; }
.who { gap:7px; min-width:0; font-size:14px; font-weight:600; color:#53545b; }
.who span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.row { min-width:0; gap:15px; }
.divider { width:1px; height:21px; background:var(--line); flex-shrink:0; }
.tools,.line { gap:8px; }
.tools .divider { margin:0 6px; }
.box,.control,.icon { font-size:13px; font-weight:580; border-radius:10px; gap:7px; height:36px; }
.box,.control { padding:0 12px; border:1px solid #dddde1; }
.primary { color:white; background:var(--text); border-color:var(--text); }
.icon { width:34px; height:34px; color:#606069; }
.icon svg { width:19px; height:19px; }
.icon:hover,.box:not(.primary):hover:not(:disabled),.control:hover { background:var(--light); }
.bar { padding:18px 24px; flex-wrap:wrap; gap:12px; }
.tabs { gap:4px; }
.tab { color:var(--muted); padding:0 12px; height:37px; border-radius:10px; font-size:14px; gap:7px; font-weight:580; }
.tab:hover { background:#f6f6f8; }
.tab[aria-pressed=true] { background:#eeeef1; color:var(--text); font-weight:650; }
.tab[aria-pressed=true][data-view=winners] { background:#ffede6; color:#b13008; }
.tab[data-view=winners] svg { color:var(--orange); fill:var(--orange); }
.qty { font-size:12px; font-weight:550; opacity:.78; }
.filters { gap:9px; }
.control { position:relative; }
.control select { font-weight:600; font-size:13px; appearance:none; color:#29292d; border-radius:9px; padding:0 30px 0 12px; height:100%; }
.control select:focus { outline-offset:3px; }
.control { padding:0; }
.control svg { position:absolute; right:10px; width:14px; pointer-events:none; }
.muted { font-size:13px; color:var(--muted); }
#direction { width:36px; padding:0; }
#direction.asc svg { transform:scaleY(-1); }
#direction svg { width:18px; height:18px; }
#list { min-height:0; flex:1; overflow-y:auto; overscroll-behavior:contain; padding:0 24px 22px; scrollbar-width:thin; scrollbar-color:#dadade transparent; }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); gap:14px; }
.card { position:relative; aspect-ratio:4/5; isolation:isolate; overflow:hidden; background:#34343c; border-radius:14px; color:#fff; }
.card:focus-within { box-shadow:0 0 0 3px #ff572e; }
.cover { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transition:transform .22s; z-index:-1; }
.card:hover .cover { transform:scale(1.035); }
.card::after { content:""; position:absolute; inset:0; z-index:-1; background:linear-gradient(0deg,rgba(0,0,0,.85) 0%,rgba(0,0,0,.48) 23%,transparent 49%,transparent 72%,rgba(0,0,0,.16) 100%); }
.fallback { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; z-index:-2; background:linear-gradient(140deg,#3f404a,#27262c); color:#ffffff7a; }
.fallback svg { width:37px; height:37px; }
.card a { position:absolute; inset:0; align-items:flex-start; flex-direction:column; justify-content:flex-end; padding:13px 14px; text-shadow:0 1px 5px #0004; }
.pill,.save,.copyOne { background:#131316aa; backdrop-filter:blur(9px); position:absolute; top:10px; height:29px; border-radius:8px; font-size:13px; font-weight:650; }
.pill { left:10px; padding:0 9px; gap:4px; text-shadow:none; }
.pill.hot { background:var(--orange); color:white; }
.pill svg { width:14px; height:14px; fill:currentColor; }
.save,.copyOne { width:29px; right:10px; }
.copyOne { top:45px; visibility:hidden; }
.card:hover .copyOne,.card:focus-within .copyOne { visibility:visible; }
.save:hover,.copyOne:hover { background:#141418e6; }
.save[aria-pressed=true] { background:white; color:#1a1a1c; }
.save[aria-pressed=true] svg { fill:currentColor; }
.big { display:flex; align-items:center; gap:6px; font-size:23px; line-height:1.12; font-weight:710; letter-spacing:-.65px; }
.big svg { width:18px; height:18px; }
.stats { font-size:12px; font-weight:530; margin-top:6px; gap:12px; }
.stats span { display:inline-flex; align-items:center; gap:4px; }
.stats svg { height:14px; width:14px; }
.dateLine { font-size:clamp(10px,1vw,12px); font-weight:500; margin-top:5px; line-height:1.3; color:#f7f7f9; letter-spacing:-.15px; }
#overlay span { width:26px; height:16px; padding:2px; background:#acacb4; border-radius:16px; }
#overlay span::before { display:block; content:""; border-radius:50%; width:12px; height:12px; background:white; }
#overlay[aria-checked="true"] span { background:var(--orange); }
#overlay[aria-checked="true"] span::before { margin-left:10px; }
.byline { font-size:12px; margin-bottom:4px; font-weight:550; white-space:nowrap; max-width:100%; text-overflow:ellipsis; overflow:hidden; }
.bottom { border-top:1px solid var(--line); padding:14px 24px; background:#fdfdfd; gap:12px; font-size:13px; }
.summary { gap:8px; }
.summary b { font-weight:650; }
.dot { border-radius:100%; background:#23aa70; width:7px; height:7px; }
#info { width:22px; height:24px; }
#info svg { width:15px; height:15px; }
.explain { position:absolute; bottom:66px; left:21px; background:#202025; color:white; border-radius:14px; padding:17px 18px; box-shadow:0 4px 20px #17171930; font-size:13px; line-height:1.5; width:min(360px,90%); }
.explain p { margin:6px 0 0; color:#ededf2; }
.empty { display:flex; flex-direction:column; justify-content:center; align-items:center; min-height:100%; text-align:center; padding:18px; }
.empty svg { width:36px; height:36px; color:var(--orange); }
.empty strong { margin-top:14px; font-size:21px; letter-spacing:-.6px; }
.empty p { margin:6px 0 16px; color:var(--muted); max-width:420px; }
#notice { pointer-events:none; position:absolute; bottom:79px; left:50%; transform:translateX(-50%); text-align:center; padding:10px 16px; background:#1e1e22; border:1px solid #ffffff21; border-radius:12px; color:white; box-shadow:0 4px 20px #0003; font-size:13px; font-weight:540; max-width:90%; width:max-content; }
@media(max-width:950px) {
 .grid { grid-template-columns:repeat(auto-fill,minmax(152px,1fr)); gap:11px; }
 .bar,.top,.bottom { padding:14px 17px; }
 #list { padding:0 17px 17px; }
 .filters { gap:6px; }
 .tab { font-size:13px; padding:0 9px; }
 .whenWide { display:none; }
}
@media(max-width:740px) {
 .scrim { padding:6px; }
 .shell { border-radius:15px; }
 .brand span,.tools .box span,.tools .divider,.optional,.row .divider { display:none; }
 .tools { gap:5px; }
 .tools .box { width:34px; padding:0; height:34px; }
 .top .row { gap:8px; }
 .top,.bottom,.bar { padding:11px; }
 .bar { gap:9px; }
 #list { padding:0 11px 12px; }
 .grid { grid-template-columns:repeat(auto-fill,minmax(133px,1fr)); gap:8px; }
 .card { aspect-ratio:3/4; }
 .card a { padding:10px; }
 .big { font-size:20px; }
 .stats { font-size:11px; gap:7px; }
 .tab { padding:0 7px; gap:5px; height:32px; }
 .filters { flex-wrap:wrap; }
 .bottom { flex-wrap:wrap; gap:6px; }
 .summary { gap:5px; }
 .bottom .muted { font-size:12px; }
 .explain { left:10px; bottom:98px; }
}
@media(max-width:390px) { .tab svg,.who svg,.filters .muted { display:none; } }
@media(prefers-reduced-motion:reduce) { * { transition:none!important; } }
`;
