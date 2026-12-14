const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);k.flat().forEach(x=>e.append(x));return e};
async function api(u,m='GET',b){const r=await fetch(u,{method:m,headers:b?{'Content-Type':'application/json'}:{},body:b&&JSON.stringify(b)});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Request failed');return d}
const LBL={brief_submitted:'Brief submitted',files_received:'Files received',in_progress:'In progress',quality_check:'Quality check',ready_for_review:'Ready for review',delivered:'Delivered'};
let me=null,sock=null,thread=null,reg=false;
const show=id=>['site','auth','dash'].forEach(x=>$('#'+x).hidden=x!==id);

/* auth */
function mode(r){reg=r;$('#nl').hidden=!r;$('#ah').textContent=r?'Create your account':'Client login';$('#af button').textContent=r?'Create account':'Log in';
 $('#sw').textContent=r?'Already registered? Log in':'New here? Create an account';$('#ap').autocomplete=r?'new-password':'current-password';$('#aerr').textContent=''}
$('#sw').onclick=e=>{e.preventDefault();mode(!reg)};
$('#loginBtn').onclick=()=>{if(me)startApp();else{mode(false);show('auth')}};
$('#startBtn').onclick=()=>{if(me)startApp();else{mode(true);show('auth')}};
$('#af').onsubmit=async e=>{e.preventDefault();$('#aerr').textContent='';
 try{me=await api(reg?'/api/register':'/api/login','POST',{name:$('#an').value,email:$('#ae').value,password:$('#ap').value});$('#ap').value='';startApp()}
 catch(x){$('#aerr').textContent=x.message}};
$('#out').onclick=async()=>{await api('/api/logout','POST');me=null;if(sock)sock.close();sock=null;$('#loginBtn').textContent='Client login';show('site')};
$$('nav a,.brand,.hero .pill').forEach(a=>a.addEventListener('click',()=>show('site')));

/* app */
function startApp(){const adm=me.role==='admin';$('#who').textContent=me.name;$('#loginBtn').textContent='Dashboard';
 $('[data-tab=brief]').hidden=adm;$('#chatTab').textContent=adm?'Client chats':'Chat';$('.chat').classList.toggle('adm',adm);
 if(!sock){sock=io();sock.on('msg',onMsg)}show('dash');tab(adm?'orders':'brief')}
function tab(n){$$('.tab').forEach(t=>t.hidden=t.id!=='t-'+n);$$('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===n));
 if(n==='orders')loadOrders();if(n==='chat')openChat()}
$$('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));

/* brief */
$('#bf').onsubmit=async e=>{e.preventDefault();$('#berr').textContent='';
 try{await api('/api/orders','POST',{kind:$('#bk').value,description:$('#bd').value,format:$('#bfm').value,link:$('#bl').value,rush:$('#br').checked});
  e.target.reset();tab('orders')}catch(x){$('#berr').textContent=x.message}};

/* orders */
async function loadOrders(){const box=$('#ol');box.textContent='';let o;try{o=await api('/api/orders')}catch(x){box.append(el('p',{className:'sub',textContent:x.message}));return}
 if(!o.length){box.append(el('p',{className:'sub',textContent:'No orders yet. Send your first brief.'}));return}
 o.forEach(r=>{const c=el('div',{className:'o'}),top=el('div',{className:'row'},el('h3',{textContent:'#'+r.id+' · '+r.kind+(r.rush?' (rush)':'')+(me.role==='admin'?' · '+r.client:'')}));
  if(me.role==='admin'){const s=el('select');Object.keys(LBL).forEach(k=>s.append(el('option',{value:k,textContent:LBL[k],selected:k===r.status})));
   s.onchange=()=>api('/api/orders/'+r.id,'PATCH',{status:s.value}).catch(x=>alert(x.message));top.append(s)}
  else top.append(el('span',{className:'st',textContent:LBL[r.status]}));
  c.append(top,el('p',{textContent:r.details.description}));
  if(r.details.format)c.append(el('p',{textContent:'Format: '+r.details.format}));
  if(r.link)c.append(el('a',{href:r.link,target:'_blank',rel:'noopener noreferrer',textContent:'Open files'}));
  box.append(c)})}

/* chat */
function addMsg(m){const b=el('div',{className:'b'+(m.sender===me.id?' me':'')},el('small',{textContent:m.name}),el('span',{textContent:m.body}));$('#msgs').append(b);$('#msgs').scrollTop=1e9}
async function loadMsgs(){const m=await api('/api/messages/'+thread);$('#msgs').textContent='';m.forEach(addMsg)}
async function loadThreads(){const t=await api('/api/threads'),box=$('#threads');box.textContent='';
 if(!t.length)box.append(el('p',{className:'sub',textContent:'No chats yet.'}));
 t.forEach(x=>box.append(el('button',{type:'button',textContent:x.name,onclick:()=>{thread=x.id;$('#cw').textContent='Chat with '+x.name;$('#cf').hidden=false;loadMsgs()}})))}
function openChat(){if(me.role==='admin'){thread=null;$('#cf').hidden=true;$('#msgs').textContent='';$('#cw').textContent='Choose a client';loadThreads()}
 else{thread=me.id;$('#cw').textContent='Chat with the Akisora team';loadMsgs()}}
function onMsg(m){if(me.role==='admin'){m.thread===thread?addMsg(m):loadThreads()}else addMsg(m)}
$('#cf').onsubmit=e=>{e.preventDefault();const b=$('#cm').value.trim();if(!b||!sock)return;sock.emit('msg',{thread,body:b});$('#cm').value=''};

api('/api/me').then(u=>{me=u;$('#loginBtn').textContent='Dashboard'}).catch(()=>{});
