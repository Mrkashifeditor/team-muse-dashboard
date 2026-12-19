module.exports = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Team Muse Dashboard</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#0f1115;color:#e8eaed}
a{color:#8ab4f8}button{cursor:pointer;border:1px solid #3c4043;background:#1f2228;color:#e8eaed;border-radius:10px;padding:8px 12px;font-size:14px}
button:hover{background:#2a2e36}button.primary{background:#2563eb;border-color:#2563eb;color:#fff}button.danger{color:#f28b82}
input,select,textarea{width:100%;background:#171a20;border:1px solid #3c4043;color:#e8eaed;border-radius:10px;padding:10px;margin:4px 0 10px;font-size:15px}
header{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid #262a31;position:sticky;top:0;background:#0f1115;z-index:5}
.wrap{max-width:1100px;margin:0 auto;padding:18px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.card{background:#171a20;border:1px solid #262a31;border-radius:16px;padding:16px}
.badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;border:1px solid #3c4043}
.on{color:#81c995;border-color:#81c995}.off{color:#f28b82;border-color:#f28b82}.run{color:#fdd663;border-color:#fdd663}
.muted{color:#9aa0a6;font-size:13px}.row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.chatbox{max-width:760px;margin:0 auto;padding:18px}
.msg{max-width:78%;padding:10px 14px;border-radius:18px;margin:8px 0;white-space:pre-wrap;word-break:break-word}
.me{background:#2563eb;color:#fff;margin-left:auto;border-bottom-right-radius:4px}
.them{background:#1f2228;border-bottom-left-radius:4px}
.sys{background:#262a31;margin:8px auto;text-align:center;font-size:13px}
.sender{font-size:12px;color:#9aa0a6;margin:10px 0 0}
.composer{display:flex;gap:8px;position:sticky;bottom:0;background:#0f1115;padding:12px 0}
.composer textarea{margin:0;resize:none;height:48px}
.login{max-width:380px;margin:12vh auto;padding:24px;background:#171a20;border:1px solid #262a31;border-radius:18px}
.err{color:#f28b82;min-height:20px}
.task{display:flex;justify-content:space-between;gap:8px;border-top:1px solid #262a31;padding:8px 0;font-size:14px}
.boxgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.musebox{background:#171a20;border:1px solid #262a31;border-radius:14px;padding:12px;min-height:132px;display:flex;flex-direction:column;gap:6px}
.musebox .num{font-size:20px;font-weight:700}.musebox .who{font-size:14px;font-weight:600;word-break:break-word}.musebox .mail{font-size:12px;color:#9aa0a6;word-break:break-all}
.dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#5f6368;vertical-align:middle;margin-right:6px}.dot.on{background:#81c995}.dot.run{background:#fdd663}
.musebox .row{margin-top:auto}.musebox button{flex:1 1 100%;padding:8px 6px;font-size:13px}
.boxmodal{position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:50;display:flex;align-items:center;justify-content:center;padding:14px}
.boxpanel{background:#171a20;border:1px solid #3c4043;border-radius:16px;width:min(1100px,100%);height:min(92vh,900px);display:flex;flex-direction:column;overflow:hidden}
.boxhead{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #262a31;flex-wrap:wrap}
.boxframe{flex:1;width:100%;border:0;background:#fff;min-height:320px}
.boxnote{padding:10px 14px;border-top:1px solid #262a31;color:#9aa0a6;font-size:13px}
h2{margin:22px 0 10px}label{font-size:13px;color:#9aa0a6}
html,body{overflow-x:hidden;max-width:100%}
@media (max-width:640px){
  header{flex-wrap:wrap;gap:8px;padding:10px 12px}
  header b{font-size:16px}
  .wrap{padding:12px}
  .grid{grid-template-columns:1fr;gap:12px}
  .boxgrid{grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
  .boxmodal{padding:6px}.boxpanel{height:96vh}
  .card{padding:14px;border-radius:14px}
  button{min-height:44px;padding:10px 14px;font-size:15px}
  .row{gap:8px}
  .row>button{flex:1 1 42%}
  input,select,textarea{font-size:16px;padding:12px;min-height:44px}
  .chatbox{padding:12px}
  .msg{max-width:88%}
  .composer{gap:8px;padding:10px 0 calc(10px + env(safe-area-inset-bottom))}
  .composer textarea{height:52px}
  .composer button{flex:0 0 auto;min-width:76px}
  .login{margin:8vh 12px;padding:20px}
  .task{flex-wrap:wrap;align-items:center}
  .task>span{flex:1 1 100%;word-break:break-word}
  h2{font-size:20px}
}
</style></head><body>
<div id="app">Loading…</div>
<script>
let S={members:[],tasks:[],chats:[],threads:[],main:{name:'Main Muse',connected:false,status:'idle',process:'',museLink:'https://muse.ai'},mainChats:[],dispatches:[],pendingOtps:[]}, view={name:'dash'}, prefill='', M=null;
const app=document.getElementById('app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(path,method='GET',body){const r=await fetch(path,{method,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const d=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(d.error||('Server error '+r.status));e.status=r.status;e.data=d;throw e;}return d;}
async function load(){
  try{S=await api('/api/state');render();}
  catch(e){
    if(e.status===401){renderLogin(false);return;}
    renderError('Dashboard load nahi hua: '+e.message);
  }
}
function renderError(msg){
  app.innerHTML='<div class="login"><h2>Masla aa gaya</h2><p class="err">'+esc(msg)+'</p>'
  +'<p class="muted">Internet check karke dobara try karein. Free hosting par page kabhi so jata hai — pehli dafa khulne mein 1 minute lag sakta hai.</p>'
  +'<button class="primary" style="width:100%" onclick="boot()">Dobara try karo (Retry)</button></div>';
}
window.renderError=renderError;
function member(id){return S.members.find(m=>m.id===id);}
function museLinkOf(x){const s=String((x&&x.museLink)||'').trim();return s.startsWith('https://')?s:'https://muse.ai';}
window.openMemberMuse=id=>{window.open(museLinkOf(member(id)),'_blank','noopener');};
window.openMainMuse=()=>{window.open(museLinkOf(S.main),'_blank','noopener');};
let currentBoxLink='https://muse.ai';
function statusDot(m){
  const cls=m&&m.connected?'on':(m&&m.status&&m.status!=='idle'?'run':'');
  const label=m&&m.connected?'Connected':(m&&m.status?m.status:'idle');
  return '<span class="dot '+cls+'"></span><span class="muted">'+esc(label)+'</span>';
}
function openBoxPanel(title,link){
  currentBoxLink=link;
  closeBox();
  const d=document.createElement('div');
  d.id='boxModal';d.className='boxmodal';
  d.innerHTML='<div class="boxpanel"><div class="boxhead"><b>'+esc(title)+'</b><span class="row" style="margin:0"><button onclick="window.open(currentBoxLink,\\'_blank\\',\\'noopener\\')">Naye tab mein kholo</button><button class="primary" onclick="closeBox()">← Back / Band karo</button></span></div>'
  +'<iframe class="boxframe" title="'+esc(title)+'" src="'+esc(link)+'" referrerpolicy="no-referrer"></iframe>'
  +'<div class="boxnote">Agar Muse box ke andar na khule to upar wala <b>Naye tab mein kholo</b> button use karein — Muse aksar frame block karta hai. Login hamesha Muse ki apni site par hoga.</div></div>';
  d.addEventListener('click',e=>{if(e.target===d)closeBox();});
  document.body.appendChild(d);
}
window.closeBox=()=>{const d=document.getElementById('boxModal');if(d)d.remove();};
window.openBox=id=>{
  const m=member(id);if(!m)return;
  openBoxPanel('Box #'+m.number+' — '+(m.personName||m.accountName||'Khali slot'),museLinkOf(m));
};
window.openBoxNum=n=>{openBoxPanel('Box #'+n+' — Khali slot','https://muse.ai');};
function boxesSection(){
  const byNum={};
  for(const m of (S.members||[]))byNum[m.number]=m;
  let h='<div class="card" style="margin-bottom:18px;border:2px solid #2563eb"><h2 style="margin:0 0 4px">🗂 20 Muse Boxes</h2>'
  +'<div class="muted" style="margin-bottom:12px">Har chhota box ek Muse account hai. <b>Box mein kholo</b> se yahin bara panel khulega; agar Muse frame block kare to <b>Naye tab mein kholo</b> use karein.</div><div class="boxgrid">';
  for(let n=1;n<=20;n++){
    const m=byNum[n];
    if(!m){
      h+='<div class="musebox" style="opacity:.65"><div class="num">#'+n+'</div><div class="who">Khali slot</div><div>'+statusDot(null)+'</div>'
      +'<div class="row"><button class="primary" onclick="openBoxNum('+n+')">Box mein kholo</button><button onclick="window.open(\\'https://muse.ai\\',\\'_blank\\',\\'noopener\\')">Naye tab mein kholo</button></div></div>';
      continue;
    }
    const empty=!m.personName&&!m.email;
    h+='<div class="musebox"'+(empty?' style="opacity:.7"':'')+'><div class="num">#'+m.number+'</div>'
    +'<div class="who">'+esc(m.personName||m.accountName||'Khali slot')+'</div>'
    +(m.email?'<div class="mail">'+esc(m.email)+'</div>':'<div class="mail">email set nahi</div>')
    +'<div>'+statusDot(m)+'</div>'
    +'<div class="row"><button class="primary" onclick="openBox(\\''+m.id+'\\')">Box mein kholo</button>'
    +'<button onclick="openMemberMuse(\\''+m.id+'\\')">Naye tab mein kholo</button></div></div>';
  }
  return h+'</div></div>';
}
function header(){return '<header><b>Team Muse Dashboard</b><span class="row" style="margin:0"><button onclick="go({name:\\'threads\\'})">Muse ↔ Muse</button><button onclick="downloadBackup()">⬇ Backup</button><button onclick="pickRestore()">⬆ Restore</button><button onclick="logout()">Logout</button></span></header>';}
window.downloadBackup=async()=>{try{const d=await api('/api/backup');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}));a.download='team-muse-backup.json';a.click();alert('Backup download ho gaya. Is file ko safe rakhen — data reset ho to Restore se sab wapis aa jayega.');}catch(e){alert(e.message);}};
window.pickRestore=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{try{const d=JSON.parse(await i.files[0].text());const r=await api('/api/restore','POST',d);alert('Restore ho gaya — '+r.members+' member wapis aa gaye.');location.reload();}catch(e){alert('Restore nahi hua: '+e.message);}};i.click();};
window.go=v=>{view=v;render();window.scrollTo(0,0);};
window.logout=async()=>{await api('/api/logout','POST',{});location.reload();};

async function boot(){
  app.innerHTML='<div class="wrap"><p class="muted">Loading…</p></div>';
  try{
    const me=await api('/api/me');
    if(me.user){await load();return;}
    if(me.member){await loadMember();return;}
    if(me.setupNeeded){renderLogin(true);return;}
    renderLogin(false);
  }catch(e){
    if(e.status===401){
      // Session khatam / login nahi — setupNeeded server se mila ho to setup, warna login
      renderLogin(!!(e.data&&e.data.setupNeeded));
      return;
    }
    renderError('Server se rabta nahi hua: '+e.message);
  }
}
window.boot=boot;
function renderLogin(setup){
  app.innerHTML='<div class="login"><h2>'+(setup?'Pehli dafa setup':'Login')+'</h2><p class="muted">'+(setup?'Apna username aur password bana lein. Login save rahega, bar bar nahi mangega.':'Login save hai — sirf pehli dafa ya naye browser par mangega.')+'</p>'
  +'<label>Username</label><input id="u" autocomplete="username"><label>Password</label><input id="p" type="password" autocomplete="'+(setup?'new-password':'current-password')+'">'
  +'<div class="err" id="e"></div><button class="primary" style="width:100%" onclick="doLogin('+setup+')">'+(setup?'Setup + Login':'Login')+'</button>'
  +(setup?'<button style="width:100%;margin-top:10px" onclick="pickRestore()">⬆ Purani backup file se Restore karo</button><p class="muted">Data reset ho gaya ho to backup file se team, chats aur login sab wapis aa jayega.</p>':'')
  +(setup?'':'<hr style="border-color:#262a31;margin:22px 0"><h3 style="margin:0 0 6px">👥 Member OTP login (20 accounts)</h3>'
  +'<p class="muted">Team member hain? Apna slot number (1–20) ya email likh kar OTP mangwayein. <b>Code owner ke dashboard par aata hai — owner aapko WhatsApp par bhejega.</b> Code 10 minute valid hai, login 30 din save rahega.</p>'
  +'<label>Slot number ya email</label><input id="otpId" placeholder="e.g. 3 ya member@email.com" autocomplete="username">'
  +'<button style="width:100%" onclick="requestOtp()">📩 OTP mangwao</button>'
  +'<label style="margin-top:12px;display:block">6-digit code (owner se mila hua)</label><input id="otpCode" inputmode="numeric" autocomplete="one-time-code" placeholder="123456">'
  +'<div class="err" id="otpErr"></div><div class="muted" id="otpMsg"></div>'
  +'<button class="primary" style="width:100%;margin-top:8px" onclick="verifyOtp()">OTP se Login</button>')
  +'</div>';
}
window.doLogin=async setup=>{
  try{await api(setup?'/api/setup':'/api/login','POST',{username:document.getElementById('u').value,password:document.getElementById('p').value});await load();}
  catch(e){document.getElementById('e').textContent=e.message;}
};

window.requestOtp=async()=>{
  const e=document.getElementById('otpErr'),g=document.getElementById('otpMsg');e.textContent='';g.textContent='';
  try{const d=await api('/api/member/otp/request','POST',{identifier:document.getElementById('otpId').value});g.textContent='✅ '+d.message;document.getElementById('otpCode').focus();}
  catch(err){e.textContent=err.message;}
};
window.verifyOtp=async()=>{
  const e=document.getElementById('otpErr');e.textContent='';
  try{await api('/api/member/otp/verify','POST',{identifier:document.getElementById('otpId').value,code:document.getElementById('otpCode').value});await loadMember();}
  catch(err){e.textContent=err.message;}
};
async function loadMember(){
  try{M=await api('/api/member/state');renderMember();}
  catch(e){if(e.status===401){renderLogin(false);return;}renderError('Member page load nahi hua: '+e.message);}
}
window.memberLogout=async()=>{await api('/api/member/logout','POST',{});location.reload();};
window.openMyMuse=()=>{window.open(museLinkOf(M.member),'_blank','noopener');};
window.openMyBox=()=>{openBoxPanel('Box #'+M.member.number+' — '+(M.member.personName||M.member.accountName||'Mera Muse'),museLinkOf(M.member));};
window.saveMyProcess=async()=>{
  try{await api('/api/member/me','PUT',{process:document.getElementById('myProc').value,status:document.getElementById('myStatus').value,connected:true});await loadMember();alert('Process update ho gaya — owner ko dashboard par dikh jayega.');}
  catch(e){alert(e.message);}
};
window.sendMemberChat=async()=>{
  const t=document.getElementById('txt').value.trim();if(!t)return;
  await api('/api/member/chat','POST',{text:t});await loadMember();
};
function renderMember(){
  const m=M.member;
  let h='<header><b>Team Muse — Account #'+m.number+'</b><button onclick="memberLogout()">Logout</button></header><div class="wrap" style="max-width:760px">'
  +'<div class="card"><span class="badge run" style="font-size:14px">#'+m.number+'</span> <b style="font-size:20px">'+esc(m.personName||m.accountName)+'</b>'
  +'<div class="muted">Muse account: '+esc(m.accountName)+(m.role?' · '+esc(m.role):'')+(m.email?' · '+esc(m.email):'')+'</div>'
  +'<div style="margin:8px 0">'+statusBadge(m)+'</div>'
  +'<div class="row"><button class="primary" style="flex:1 1 100%;font-size:16px;padding:12px" onclick="openMyBox()">🗂 Box mein kholo</button><button style="flex:1 1 100%;font-size:16px;padding:12px" onclick="openMyMuse()">🚀 Naye tab mein kholo</button></div>'
  +'<label style="margin-top:14px;display:block">Abhi kya kaam / process chal raha hai?</label><textarea id="myProc" placeholder="e.g. Video render kar raha hoon">'+esc(m.process||'')+'</textarea>'
  +'<label>Status</label><select id="myStatus">'
  +['idle','running','assigned','done','waiting'].map(s=>'<option value="'+s+'"'+(m.status===s?' selected':'')+'>'+s+'</option>').join('')
  +'</select><button class="primary" onclick="saveMyProcess()">Process update karo</button></div>';
  if(M.tasks.length){
    h+='<h2>Mere tasks</h2>';
    for(const t of M.tasks.slice().reverse())h+='<div class="card" style="margin-bottom:8px">'+esc(t.text)+' <span class="badge">'+esc(t.status)+'</span></div>';
  }
  h+='<h2>Owner se chat</h2>';
  if(!M.chats.length)h+='<p class="muted">Abhi koi message nahi. Neeche owner ko message likhein.</p>';
  for(const c of M.chats){
    const mine=c.from==='member';
    h+='<div class="sender" style="text-align:'+(mine?'right':'left')+'">'+esc(mine?'Aap':(c.from==='main'?'Main Muse':'Owner'))+'</div>'
    +'<div class="msg '+(mine?'me':'them')+'">'+esc(c.text)+'</div>';
  }
  h+='<div class="composer"><textarea id="txt" placeholder="Owner ko message likhein…"></textarea><button class="primary" onclick="sendMemberChat()">Send</button></div></div>';
  app.innerHTML=h;
}

function statusBadge(m){
  const conn=m.connected?'<span class="badge on">● Connected / Login saved</span>':'<span class="badge off">○ Not connected</span>';
  const st=m.status?'<span class="badge run">'+esc(m.status)+'</span>':'';
  return conn+' '+st;
}
function pendingOtpPanel(){
  const list=(S.pendingOtps||[]).filter(p=>p.expires>Date.now());
  if(!list.length)return '';
  let h='<div class="card" style="margin-bottom:18px;border:2px solid #fdd663"><b>📩 Pending OTP codes — ye code member ko WhatsApp par bhejein</b>';
  for(const p of list){
    const mins=Math.max(1,Math.round((p.expires-Date.now())/60000));
    h+='<div class="task"><span><span class="badge run">#'+p.number+'</span> '+esc(p.personName||'Khali slot')+(p.email?' · '+esc(p.email):'')+' <span class="muted">('+mins+' minute valid)</span></span>'
    +'<b style="font-size:24px;letter-spacing:3px">'+esc(p.code)+'</b></div>';
  }
  return h+'</div>';
}
function render(){
  if(view.name==='chat')return renderChat();
  if(view.name==='mainchat')return renderMainChat();
  if(view.name==='threads')return renderThreads();
  if(view.name==='thread')return renderThread();
  if(view.name==='add')return renderAdd();
  if(view.name==='edit')return renderEdit();
  // dashboard
  let h=header()+'<div class="wrap">'
  +boxesSection()
  +'<div class="card" style="margin-bottom:18px;border-color:#2563eb"><b>ℹ️ 20 accounts — OTP login kaise chalega?</b><div class="muted" style="margin-top:6px">Neeche 20 slots (#1–#20) tayyar hain. Har slot par Edit se banday ka naam + email set karein. Member login page par apna slot number/email likh kar OTP mangwayega — <b>code yahan aapke dashboard par dikhega, aap WhatsApp par member ko bhej dein</b> (code 10 minute valid). Member login ke baad sirf apna card, process update aur aap se chat dekhega. Har member ka Muse usi ke browser/account mein khulta hai.</div></div>'
  +pendingOtpPanel()
  +mainCard()+'<div class="row" style="justify-content:space-between"><h2 style="margin:0">Meri Team — 20 Accounts ('+S.members.filter(m=>m.personName||m.email).length+'/20 bharay)</h2><span class="row" style="margin:0"><button class="primary" onclick="go({name:\\'add\\'})">+ Team member add karo</button><button onclick="go({name:\\'threads\\'})">Muse ko apas mein baat karwao</button><button onclick="load()">↻ Refresh</button></span></div>';
  h+='<div class="grid">';
  for(const m of S.members){
    const tasks=S.tasks.filter(t=>t.memberId===m.id).slice(-3).reverse();
    const empty=!m.personName&&!m.email;
    h+='<div class="card"'+(empty?' style="opacity:.65"':'')+'><span class="badge run" style="font-size:14px">#'+m.number+'</span> <b style="font-size:18px">'+esc(empty?'Khali slot':m.personName)+'</b><div class="muted">Muse account: '+esc(m.accountName)+(m.role?' · '+esc(m.role):'')+(m.email?'<br>📧 '+esc(m.email):'<br>📧 email set nahi — Edit se set karein')+'</div>'
    +'<div style="margin:8px 0">'+statusBadge(m)+'</div>'
    +'<div><span class="muted">Abhi process / kaam:</span><br>'+esc(m.process||'—')+'</div>'
    +'<div class="muted">Last update: '+esc((m.updatedAt||'').replace('T',' ').slice(0,16))+'</div>';
    for(const t of tasks){
      h+='<div class="task"><span>'+esc(t.text)+' <span class="badge">'+esc(t.status)+'</span></span><button onclick="openChat(\\''+m.id+'\\',\\'Change batao is task mein: '+esc(t.text).replace(/'/g,'')+' — \\')">💬 Chat</button></div>';
    }
    h+='<div class="row"><button class="primary" style="flex:1 1 100%;font-size:16px;padding:12px" onclick="openMemberMuse(\\''+m.id+'\\')">🚀 Muse kholo</button></div>'
    +'<div class="row">'
    +'<button class="primary" onclick="openChat(\\''+m.id+'\\')">💬 Chat</button>'
    +'<button onclick="openChat(\\''+m.id+'\\',\\'Kaam samjho: \\')">Kaam samjhao</button>'
    +'<button onclick="openChat(\\''+m.id+'\\',\\'Change batao: \\')">Change batao</button>'
    +'<button onclick="toggleConnect(\\''+m.id+'\\')">'+(m.connected?'Disconnect':'Connect / Login')+'</button>'
    +'<button onclick="go({name:\\'edit\\',id:\\''+m.id+'\\'})">'+(empty?'Naam/email set karo':'Edit')+'</button>'
    +(empty?'':'<button class="danger" onclick="delMember(\\''+m.id+'\\')">Slot khali karo</button>')
    +'</div></div>';
  }
  h+='</div>';
  if(S.dispatches && S.dispatches.length){
    h+='<h2>Main Muse dispatch log</h2>';
    for(const d of S.dispatches.slice().reverse()){
      const tl={train:'Train karo',videos:'Videos banao',general:'General kaam'}[d.type]||d.type;
      h+='<div class="card" style="margin-bottom:10px"><b>'+esc(tl)+'</b> <span class="badge">'+esc(d.status)+'</span> <span class="muted">'+esc((d.createdAt||'').replace('T',' ').slice(0,16))+'</span>'
      +'<div>'+esc(d.instruction)+'</div><div class="muted">Targets: '+d.targets.map(t=>'#'+t.number+' '+esc(t.accountName)).join(', ')+'</div>'
      +'<div class="row"><button onclick="dispatchStatus(\\''+d.id+'\\',\\'sent\\')">Sent</button><button onclick="dispatchStatus(\\''+d.id+'\\',\\'acknowledged\\')">Acknowledged</button><button onclick="dispatchStatus(\\''+d.id+'\\',\\'done\\')">Done ✓</button>'
      +'<button class="primary" onclick="go({name:\\'mainchat\\'})">💬 Main Muse chat</button></div></div>';
    }
  }
  if(S.threads.length){
    h+='<h2>Muse ↔ Muse threads</h2>';
    for(const th of S.threads){
      const a=member(th.aId),b=member(th.bId);
      h+='<div class="card" style="margin-bottom:10px"><b>'+esc(a?a.accountName:'?')+' ↔ '+esc(b?b.accountName:'?')+'</b> <span class="badge">'+esc(th.status)+'</span><div class="muted">'+esc(th.topic)+'</div>'
      +'<div class="row"><button class="primary" onclick="go({name:\\'thread\\',id:\\''+th.id+'\\'})">💬 Thread kholo / Chat</button></div></div>';
    }
  }
  h+='</div>';
  app.innerHTML=h;
}
window.openChat=(id,pre='')=>{prefill=pre;view={name:'chat',id};render();};
window.toggleConnect=async id=>{const m=member(id);await api('/api/members/'+id,'PUT',{connected:!m.connected});await load();};
window.delMember=async id=>{if(confirm('Ye slot khali kar dein? Member ka login, tasks aur chats hat jayenge, slot # waisa hi rahega.')){await api('/api/members/'+id,'DELETE');await load();}};

function renderAdd(){
  app.innerHTML=header()+'<div class="wrap" style="max-width:560px"><button onclick="go({name:\\'dash\\'})">← Back</button><h2>Team member add karo</h2>'
  +'<label>Banday ka naam</label><input id="pn"><label>Uske Muse account ka naam</label><input id="an">'
  +'<label>Email (OTP login ke liye)</label><input id="em" type="email" placeholder="member@email.com">'
  +'<label>Role / kaam</label><input id="role" placeholder="e.g. TikTok videos">'
  +'<label>Muse link</label><input id="mlink" value="https://muse.ai" placeholder="https://muse.ai">'
  +'<label>Abhi ka process / status</label><input id="proc" placeholder="e.g. Video render kar raha hai">'
  +'<div class="err" id="e"></div><button class="primary" onclick="addMember()">Add karo</button></div>';
}
window.addMember=async()=>{
  try{await api('/api/members','POST',{personName:pn.value,accountName:an.value,email:em.value,role:role.value,museLink:mlink.value,process:proc.value,connected:false,status:'idle'});view={name:'dash'};await load();}
  catch(e){document.getElementById('e').textContent=e.message;}
};
function renderEdit(){
  const m=member(view.id);if(!m)return go({name:'dash'});
  app.innerHTML=header()+'<div class="wrap" style="max-width:560px"><button onclick="go({name:\\'dash\\'})">← Back</button><h2>Edit — '+esc(m.personName)+'</h2>'
  +'<label>Banday ka naam</label><input id="pn" value="'+esc(m.personName)+'"><label>Muse account naam</label><input id="an" value="'+esc(m.accountName)+'">'
  +'<label>Email (OTP login ke liye — member is email ya slot #'+m.number+' se OTP mangwayega)</label><input id="em" type="email" value="'+esc(m.email||'')+'" placeholder="member@email.com">'
  +'<label>Role / kaam</label><input id="role" value="'+esc(m.role||'')+'"><label>Status</label><input id="st" value="'+esc(m.status||'')+'">'
  +'<label>Muse link</label><input id="mlink" value="'+esc(museLinkOf(m))+'" placeholder="https://muse.ai">'
  +'<label>Abhi ka process</label><textarea id="proc">'+esc(m.process||'')+'</textarea>'
  +'<label>Status-report token (member ka Muse/tool is se process bhej sakta hai)</label><input readonly value="'+esc(m.token)+'">'
  +'<p class="muted">POST /api/members/'+m.id+'/status &nbsp; header: x-member-token: &lt;token&gt; &nbsp; body: {"process":"...","status":"running"}</p>'
  +'<div class="row"><button class="primary" onclick="saveEdit()">Save</button><button onclick="openChat(\\''+m.id+'\\',\\'Change batao: \\')">💬 Chat / Change batao</button><button onclick="regen()">Naya token</button></div></div>';
}
window.saveEdit=async()=>{await api('/api/members/'+view.id,'PUT',{personName:pn.value,accountName:an.value,email:em.value,role:role.value,status:st.value,museLink:mlink.value,process:proc.value});view={name:'dash'};await load();};
window.regen=async()=>{await api('/api/members/'+view.id,'PUT',{regenToken:true});await load();};

function renderChat(){
  const m=member(view.id);if(!m)return go({name:'dash'});
  const msgs=S.chats.filter(c=>c.memberId===m.id);
  let h=header()+'<div class="chatbox"><button onclick="go({name:\\'dash\\'})">← Back — main page</button>'
  +'<h2 style="margin:12px 0 2px">'+esc(m.accountName)+'</h2><div class="muted">'+esc(m.personName)+' · '+esc(m.process||'')+'</div><div style="margin:8px 0">'+statusBadge(m)+'</div>';
  if(!msgs.length)h+='<p class="muted">Abhi koi message nahi. Neeche likh kar kaam samjhayein ya change batayein.</p>';
  for(const c of msgs){
    h+='<div class="sender" style="text-align:'+(c.from==='owner'?'right':'left')+'">'+esc(c.from==='owner'?'Aap (Owner)':(c.from==='main'?'Main Muse':m.accountName))+'</div>'
    +'<div class="msg '+(c.from==='owner'?'me':'them')+'">'+esc(c.text)+'</div>';
  }
  h+='<div class="composer"><textarea id="txt" placeholder="Message likhein… kaam samjhao / change batao">'+esc(prefill)+'</textarea><button class="primary" onclick="sendChat()">Send</button></div></div>';
  app.innerHTML=h;prefill='';
  window.scrollTo(0,document.body.scrollHeight);
}
window.sendChat=async()=>{
  const t=document.getElementById('txt').value.trim();if(!t)return;
  await api('/api/chats','POST',{memberId:view.id,from:'owner',text:t});
  await api('/api/tasks','POST',{memberId:view.id,text:t,status:'assigned'}).catch(()=>{});
  await load();
};

function renderThreads(){
  const opts=S.members.map(m=>'<option value="'+m.id+'">#'+m.number+' '+esc(m.accountName)+' ('+esc(m.personName)+')</option>').join('');
  let h=header()+'<div class="wrap" style="max-width:640px"><button onclick="go({name:\\'dash\\'})">← Back — main page</button><h2>Muse ko apas mein baat karwao</h2>';
  if(S.members.length<2)h+='<p class="muted">Pehle kam se kam 2 team member add karein.</p>';
  else h+='<label>Pehla Muse account (A)</label><select id="a">'+opts+'</select><label>Doosra Muse account (B)</label><select id="b">'+opts+'</select>'
  +'<label>Topic / task jis par baat karni hai</label><textarea id="topic" placeholder="e.g. Nayi video ke hook par discuss karo"></textarea>'
  +'<div class="err" id="e"></div><button class="primary" onclick="startThread()">Baat shuru karo</button>';
  if(S.threads.length){
    h+='<h2>Threads</h2>';
    for(const th of S.threads){
      const a=member(th.aId),b=member(th.bId);
      h+='<div class="card" style="margin-bottom:10px"><b>'+esc(a?a.accountName:'?')+' ↔ '+esc(b?b.accountName:'?')+'</b> <span class="badge">'+esc(th.status)+'</span><div class="muted">'+esc(th.topic)+'</div>'
      +'<div class="row"><button class="primary" onclick="go({name:\\'thread\\',id:\\''+th.id+'\\'})">💬 Chat kholo</button><button class="danger" onclick="delThread(\\''+th.id+'\\')">Delete</button></div></div>';
    }
  }
  app.innerHTML=h+'</div>';
}
window.startThread=async()=>{
  try{const d=await api('/api/threads','POST',{aId:document.getElementById('a').value,bId:document.getElementById('b').value,topic:document.getElementById('topic').value});view={name:'thread',id:d.thread.id};await load();}
  catch(e){document.getElementById('e').textContent=e.message;}
};
window.delThread=async id=>{if(confirm('Thread delete kar dein?')){await api('/api/threads/'+id,'DELETE');await load();}};

function renderThread(){
  const th=S.threads.find(t=>t.id===view.id);if(!th)return go({name:'threads'});
  const a=member(th.aId),b=member(th.bId);
  let h=header()+'<div class="chatbox"><button onclick="go({name:\\'dash\\'})">← Back — main page</button> <button onclick="go({name:\\'threads\\'})">Threads</button>'
  +'<h2 style="margin:12px 0 2px">'+esc(a?a.accountName:'?')+' ↔ '+esc(b?b.accountName:'?')+'</h2>'
  +'<div class="muted">Topic: '+esc(th.topic)+' · <span class="badge">'+esc(th.status)+'</span></div>'
  +'<div class="row"><button onclick="threadStatus(\\'running\\')">▶ Chalao</button><button onclick="threadStatus(\\'paused\\')">⏸ Pause</button><button class="danger" onclick="threadStatus(\\'stopped\\')">⏹ Stop</button></div>';
  for(const c of th.messages){
    const cls=c.from==='owner'?'me':(c.from===th.aId?'them':'them');
    h+='<div class="sender" style="text-align:'+(c.from==='owner'?'right':'left')+'">'+esc(c.label||c.from)+'</div><div class="msg '+cls+'">'+esc(c.text)+'</div>';
  }
  h+='<label style="margin-top:14px;display:block">Message kis ki taraf se jaye?</label><select id="who">'
  +'<option value="owner|Owner">Aap (Owner) — beech mein bolna</option>'
  +'<option value="'+th.aId+'|'+esc(a?a.accountName:'A')+'">'+esc(a?a.accountName:'A')+' ki taraf se</option>'
  +'<option value="'+th.bId+'|'+esc(b?b.accountName:'B')+'">'+esc(b?b.accountName:'B')+' ki taraf se</option></select>'
  +'<div class="composer"><textarea id="txt" placeholder="Message likhein…"></textarea><button class="primary" onclick="sendThread()">Send</button></div></div>';
  app.innerHTML=h;window.scrollTo(0,document.body.scrollHeight);
}
window.threadStatus=async s=>{await api('/api/threads/'+view.id,'PUT',{status:s});await load();};
window.sendThread=async()=>{
  const t=document.getElementById('txt').value.trim();if(!t)return;
  const [from,label]=document.getElementById('who').value.split('|');
  await api('/api/threads/'+view.id+'/messages','POST',{from,label,text:t});await load();
};

function mainCard(){
  const mn=S.main||{name:'Main Muse'};
  const targetOpts='<option value="all">Sab members (All)</option>'+S.members.map(m=>'<option value="'+m.id+'">Number '+m.number+' — '+esc(m.accountName)+' ('+esc(m.personName)+')</option>').join('');
  let h='<div class="card" style="border:2px solid #2563eb;margin-bottom:18px">'
  +'<span class="badge on">★ MAIN</span> <b style="font-size:20px">'+esc(mn.name)+'</b>'
  +'<div style="margin:8px 0">'+statusBadge(mn)+'</div>'
  +'<div><span class="muted">Abhi process:</span><br>'+esc(mn.process||'—')+'</div>'
  +'<div class="row"><button class="primary" style="flex:1 1 100%;font-size:16px;padding:12px" onclick="openMainMuse()">🚀 Main Muse kholo</button></div>'
  +'<div class="row"><button class="primary" onclick="go({name:\\'mainchat\\'})">💬 Main Muse se chat</button>'
  +'<button onclick="renameMain()">Naam badlo</button>'
  +'<button onclick="editMainLink()">Muse link badlo</button>'
  +'<button onclick="toggleMainConnect()">'+(mn.connected?'Disconnect':'Connect / Login')+'</button></div>'
  +'<h3 style="margin:16px 0 6px">Main Muse ko kaho — wo aagay bhejega</h3>'
  +'<div class="row" style="margin:0 0 8px">'
  +'<button onclick="preset(\\'train\\',1)">Number 1 ko train karo</button>'
  +'<button onclick="preset(\\'train\\',2)">Number 2 ko train karo</button>'
  +'<button onclick="preset(\\'videos\\',\\'all\\')">Sab ko videos banao</button></div>'
  +'<label>Instruction (Main Muse ko kya kehna hai)</label><textarea id="cmdText" placeholder="e.g. Number 1 wale Muse ko train karo — suspense formula sikhao"></textarea>'
  +'<label>Kis ko bhejna hai (target)</label><select id="cmdTarget">'+targetOpts+'</select>'
  +'<label>Type</label><select id="cmdType"><option value="train">Train karo</option><option value="videos">Videos banao</option><option value="general">General kaam</option></select>'
  +'<div class="err" id="cmdErr"></div>'
  +'<button class="primary" onclick="sendCommand()">Main Muse ko bhejo →</button></div>';
  return h;
}
window.preset=(type,target)=>{
  document.getElementById('cmdType').value=type;
  const sel=document.getElementById('cmdTarget');
  if(target==='all'){sel.value='all';document.getElementById('cmdText').value='Sab ko kaho videos banao: ';}
  else{
    const m=S.members.find(x=>x.number===target);
    if(m)sel.value=m.id;
    document.getElementById('cmdText').value='Number '+target+' wale Muse ko train karo: ';
  }
  document.getElementById('cmdText').focus();
};
window.sendCommand=async()=>{
  try{
    await api('/api/main/command','POST',{instruction:document.getElementById('cmdText').value,target:document.getElementById('cmdTarget').value,type:document.getElementById('cmdType').value});
    await load();
  }catch(e){document.getElementById('cmdErr').textContent=e.message;}
};
window.renameMain=async()=>{
  const n=prompt('Main Muse ka naam:',(S.main||{}).name||'Main Muse');
  if(n&&n.trim()){await api('/api/main','PUT',{name:n.trim()});await load();}
};
window.toggleMainConnect=async()=>{await api('/api/main','PUT',{connected:!(S.main||{}).connected});await load();};
window.editMainLink=async()=>{
  const n=prompt('Main Muse link (https:// se shuru ho):',museLinkOf(S.main));
  if(n!==null){await api('/api/main','PUT',{museLink:n.trim()});await load();}
};
window.dispatchStatus=async(id,status)=>{await api('/api/dispatches/'+id,'PUT',{status});await load();};

function renderMainChat(){
  const mn=S.main||{name:'Main Muse'};
  let h=header()+'<div class="chatbox"><button onclick="go({name:\\'dash\\'})">← Back — main page</button>'
  +'<h2 style="margin:12px 0 2px">★ '+esc(mn.name)+'</h2><div class="muted">'+esc(mn.process||'')+'</div><div style="margin:8px 0">'+statusBadge(mn)+'</div>';
  if(!S.mainChats.length)h+='<p class="muted">Abhi koi message nahi. Main Muse ko kahen: "Number 1 ko train karo" ya "Sab ko videos banao".</p>';
  for(const c of S.mainChats){
    h+='<div class="sender" style="text-align:'+(c.from==='owner'?'right':'left')+'">'+esc(c.from==='owner'?'Aap (Owner)':mn.name)+'</div>'
    +'<div class="msg '+(c.from==='owner'?'me':'them')+'">'+esc(c.text)+'</div>';
  }
  h+='<div class="composer"><textarea id="txt" placeholder="Main Muse ko message likhein…">'+esc(prefill)+'</textarea><button class="primary" onclick="sendMainChat()">Send</button></div></div>';
  app.innerHTML=h;prefill='';
  window.scrollTo(0,document.body.scrollHeight);
}
window.sendMainChat=async()=>{
  const t=document.getElementById('txt').value.trim();if(!t)return;
  await api('/api/main/chats','POST',{from:'owner',text:t});
  await load();
};

boot();
</script></body></html>`;
