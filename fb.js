/* Aboio · camada online: Firebase (login + banco) no lugar do banco do Claude.
   Expõe window.claude.use('db'|'user'|'downloads') com a mesma interface que o app já usa. */
(function(){
'use strict';
const CFG=window.FIREBASE_CONFIG||{};const FID=window.FAZENDA_ID||'fazenda';
const configurado=!!(CFG.apiKey&&!/^COLE/.test(CFG.apiKey)&&CFG.projectId);
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const ehVaqApp=!!window.APP_VAQUEIRO||/[?&]app=vaqueiro/.test(location.search);
const SWURL=(()=>{try{return new URL('sw.js',document.currentScript.src).href}catch(e){return 'sw.js'}})();

/* ---------- download de arquivos (Excel, PDF, backup) ---------- */
const downloads={save:async({filename,data})=>{
 const tipo=/\.pdf$/i.test(filename)?'application/pdf':/\.xlsx$/i.test(filename)?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':/\.json$/i.test(filename)?'application/json':'application/octet-stream';
 const blob=new Blob([data],{type:tipo});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}};

/* ---------- estilos da tela de login e da conta ---------- */
const css=`#fbOv{position:fixed;inset:0;z-index:9000;background:#1f2937;color:#f3ede0;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto;font-family:inherit}
#fbOv .bx{width:100%;max-width:380px;text-align:center}#fbOv img{width:170px;max-width:60%;margin:0 auto 18px;display:block}
#fbOv h2{color:#c8813a;font-size:18px;margin:0 0 6px}#fbOv p{font-size:14px;color:#c3c8d0;margin:0 0 14px;line-height:1.45}
#fbOv input{width:100%;box-sizing:border-box;padding:13px 12px;border-radius:10px;border:1px solid #3a4658;background:#18212e;color:#f7f4ee;font-size:16px;margin-bottom:10px}
#fbOv button{width:100%;padding:13px;border-radius:10px;border:0;font-size:16px;font-weight:600;cursor:pointer;margin-bottom:8px}
#fbOv .pri{background:#c8813a;color:#fff}#fbOv .sec{background:transparent;color:#c8813a;border:1px solid #8a5a2c}
#fbOv .lnk{background:none;color:#a3aab5;font-weight:400;font-size:14px;padding:6px}#fbOv .er{color:#ff9b8a;font-size:14px;min-height:18px;margin:2px 0 8px}
#fbAcc{background:transparent;border:1px solid var(--gold,#c8813a);color:var(--gold,#c8813a);border-radius:999px;width:32px;height:32px;font-size:15px;cursor:pointer;flex:0 0 auto;display:flex;align-items:center;justify-content:center;padding:0}
.fb-row{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e5e0d5;font-size:14px}.fb-row:last-child{border-bottom:0}
.fb-tag{font-size:12px;padding:2px 8px;border-radius:999px;background:#f3e4d3;color:#8a5226}.fb-grid{display:grid;grid-template-columns:1fr 130px auto;gap:8px;align-items:end;margin-top:8px}
@media(max-width:560px){.fb-grid{grid-template-columns:1fr}}
.fb-vq{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:4px}.fb-vq label{display:flex;gap:4px;align-items:center;font-size:13px;cursor:pointer}.fb-us{padding:10px 0;border-bottom:1px solid #e5e0d5}.fb-us:last-child{border-bottom:0}.fb-us .fb-l1{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.fb-us input.fb-nm{flex:1;min-width:140px;padding:6px 8px;border:1px solid #d9d2c3;border-radius:8px;font:inherit}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');

function overlay(html){let o=$('#fbOv');if(!o){o=document.createElement('div');o.id='fbOv';document.body.appendChild(o)}o.innerHTML='<div class="bx">'+(typeof LOGO!=='undefined'?'<img src="'+LOGO+'" alt="Aboio · Gestão Pecuária">':'')+html+'</div>';return o}
function semOverlay(){const o=$('#fbOv');if(o)o.remove()}
const quandoPronto=f=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',f):f();

/* ---------- sem configuração: avisa e para ---------- */
if(!configurado||!window.firebase){
 window.claude={use:async n=>n==='downloads'?downloads:null};
 quandoPronto(()=>overlay(window.firebase?'<h2>Falta configurar o Firebase</h2><p>Abra o arquivo <b>config.js</b>, cole os dados do seu projeto Firebase e publique o site de novo. O passo a passo está no guia de instalação.</p>':'<h2>Sem conexão</h2><p>Na primeira vez o app precisa de internet para carregar. Conecte-se e toque em tentar de novo.</p><button class="pri" onclick="location.reload()">Tentar de novo</button>'));
 return}

firebase.initializeApp(CFG);
const auth=firebase.auth();const fs=firebase.firestore();
const FV=firebase.firestore.FieldValue,TS=firebase.firestore.Timestamp;
const raiz=fs.collection('fazendas').doc(FID);
let usuario=null,papel=LS.get('fbPapel'),resolverPronto;const pronto=new Promise(r=>resolverPronto=r);
window.FB_PAPEL=papel;window.FB_MEMBROS=(()=>{try{return JSON.parse(LS.get('fbMembros')||'null')}catch(e){return null}})()||{};window.FB_PERFIL=(()=>{try{return JSON.parse(LS.get('fbPerfil')||'null')}catch(e){return null}})();

const MSG={'auth/invalid-credential':'E-mail ou senha incorretos.','auth/wrong-password':'E-mail ou senha incorretos.','auth/user-not-found':'E-mail ou senha incorretos.','auth/invalid-email':'E-mail inválido.','auth/email-already-in-use':'Este e-mail já tem conta. Use "Entrar".','auth/weak-password':'A senha precisa ter pelo menos 6 caracteres.','auth/network-request-failed':'Sem internet. Conecte-se para entrar pela primeira vez.','auth/too-many-requests':'Muitas tentativas. Aguarde alguns minutos.','permission-denied':'Sem permissão.'};
const msgErro=e=>MSG[e&&e.code]||((e&&e.message)||'Erro inesperado');

/* ---------- tela de login ---------- */
function telaLogin(modo){modo=modo||'entrar';
 const o=overlay(`<h2>${ehVaqApp?'Modo vaqueiro':'Gestão da fazenda'}</h2><p>${modo==='criar'?'Crie sua senha de acesso. Use o e-mail que o administrador cadastrou para você.':'Entre com seu e-mail e senha.'}</p>
 <form id="fbF"><input id="fbE" type="email" autocomplete="username" placeholder="E-mail" required><input id="fbS" type="password" autocomplete="${modo==='criar'?'new-password':'current-password'}" placeholder="Senha" required minlength="6">
 <div class="er" id="fbEr"></div><button class="pri" type="submit">${modo==='criar'?'Criar acesso':'Entrar'}</button></form>
 <button class="sec" id="fbM">${modo==='criar'?'Já tenho acesso — entrar':'Primeiro acesso — criar senha'}</button><button class="lnk" id="fbR">Esqueci a senha</button>`);
 const er=t=>o.querySelector('#fbEr').textContent=t;
 o.querySelector('#fbM').onclick=()=>telaLogin(modo==='criar'?'entrar':'criar');
 o.querySelector('#fbR').onclick=async()=>{const e=o.querySelector('#fbE').value.trim();if(!e){er('Digite seu e-mail acima e toque de novo em "Esqueci a senha".');return}
  try{await auth.sendPasswordResetEmail(e);er('');o.querySelector('#fbEr').textContent='Enviamos um link para '+e+' redefinir a senha.'}catch(x){er(msgErro(x))}};
 o.querySelector('#fbF').onsubmit=async ev=>{ev.preventDefault();er('');const b=ev.target.querySelector('button');b.disabled=true;b.textContent='Aguarde…';
  const e=o.querySelector('#fbE').value.trim(),s=o.querySelector('#fbS').value;
  try{modo==='criar'?await auth.createUserWithEmailAndPassword(e,s):await auth.signInWithEmailAndPassword(e,s)}
  catch(x){er(msgErro(x));b.disabled=false;b.textContent=modo==='criar'?'Criar acesso':'Entrar'}};
}

/* ---------- papel do usuário na fazenda ---------- */
async function descobrirPapel(u){
 const mref=raiz.collection('membros').doc(u.uid);
 let m=null;try{m=await mref.get()}catch(e){if(papel)return papel;throw e}
 if(m.exists)return m.data().papel;
 // ainda não é membro: fazenda nova (primeiro acesso do dono) ou convite pelo e-mail
 let faz=null;try{faz=await raiz.get()}catch(e){faz=null}
 const email=(u.email||'').toLowerCase();
 if(faz&&!faz.exists){
  return await new Promise(res=>{const o=overlay(`<h2>Criar a fazenda</h2><p>Nenhuma fazenda cadastrada ainda neste banco. Você (<b>${esc(email)}</b>) será o administrador.</p><button class="pri" id="fbC">Criar como administrador</button><button class="lnk" id="fbX">Sair</button>`);
   o.querySelector('#fbX').onclick=()=>auth.signOut();
   o.querySelector('#fbC').onclick=async()=>{try{await raiz.set({dono:u.uid,criadoEm:FV.serverTimestamp(),email});await mref.set({papel:'admin',email,criadoEm:FV.serverTimestamp()});res('admin')}catch(x){o.querySelector('p').textContent='Não foi possível criar: '+msgErro(x)}}})}
 try{const c=await raiz.collection('convites').doc(email).get();
  if(c.exists){const cd=c.data(),p=cd.papel||'leitor';await mref.set({papel:p,email,nome:cd.nome||null,vq:cd.vq||null,criadoEm:FV.serverTimestamp()});try{await c.ref.delete()}catch(e){}return p}}catch(e){}
 return null}

auth.onAuthStateChanged(async u=>{
 usuario=u;
 if(!u){LS.set('fbPapel',null);papel=null;quandoPronto(()=>telaLogin());return}
 quandoPronto(()=>overlay('<p>Carregando…</p>'));
 let p=null;try{p=await descobrirPapel(u)}catch(e){p=null}
 if(!p){quandoPronto(()=>{const o=overlay(`<h2>Sem acesso</h2><p>O e-mail <b>${esc(u.email)}</b> ainda não foi liberado nesta fazenda. Peça ao administrador para cadastrar esse e-mail em <b>Conta › Usuários</b> e depois toque em tentar de novo.</p><button class="pri" onclick="location.reload()">Tentar de novo</button><button class="lnk" id="fbX">Sair</button>`);o.querySelector('#fbX').onclick=()=>auth.signOut()});return}
 papel=p;window.FB_PAPEL=p;LS.set('fbPapel',p);
 try{raiz.collection('membros').onSnapshot(qs=>{const M={};qs.docs.forEach(d=>{const m=d.data();M[d.id]={nome:m.nome||null,email:m.email||null}});const mud=JSON.stringify(M)!==JSON.stringify(window.FB_MEMBROS);window.FB_MEMBROS=M;LS.set('fbMembros',JSON.stringify(M));if(mud&&typeof window.render==='function')try{window.render()}catch(e){}},()=>{})}catch(e){}
 try{raiz.collection('membros').doc(u.uid).onSnapshot(d=>{if(!d.exists)return;const m=d.data();const pf={nome:m.nome||null,vq:Array.isArray(m.vq)?m.vq:null,papel:m.papel,email:m.email||u.email};const mud=JSON.stringify(pf)!==JSON.stringify(window.FB_PERFIL);window.FB_PERFIL=pf;LS.set('fbPerfil',JSON.stringify(pf));if(mud&&typeof window.render==='function')try{window.render()}catch(e){}},()=>{})}catch(e){}
 if(p==='vaqueiro'){LS.set('modoVq','1');if(location.hash!=='#vaqueiro')location.hash='vaqueiro'}
 quandoPronto(()=>{semOverlay();botaoConta()});resolverPronto(u);
});

/* acesso de vaqueiro fica preso ao modo vaqueiro */
addEventListener('hashchange',()=>{if((window.FB_PAPEL==='vaqueiro'||ehVaqApp)&&location.hash!=='#vaqueiro'){if(window.FB_PAPEL==='vaqueiro')LS.set('modoVq','1');location.hash='vaqueiro'}});

/* ---------- banco: sincronização por diferença (só baixa o que mudou) ---------- */
const IDB=(()=>{let p=null;const open=()=>p||(p=new Promise((res,rej)=>{const r=indexedDB.open('aboio-fb-'+FID,1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=(m,f)=>open().then(d=>new Promise((res,rej)=>{const t=d.transaction('c',m);const r=f(t.objectStore('c'));t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)}));
 return{get:k=>tx('readonly',s=>s.get(k)).catch(()=>null),set:(k,v)=>tx('readwrite',s=>s.put(v,k)).catch(()=>{}),limpar:()=>tx('readwrite',s=>s.clear()).catch(()=>{})}})();
const mapErro=e=>{const c=e&&e.code;return{code:c==='permission-denied'?'invalid_argument':c==='resource-exhausted'?'quota_exceeded':c==='unauthenticated'?'revoked':'rede',message:e&&e.message}};
/* o Firestore não aceita lista dentro de lista: esses campos vão como texto e voltam ao ler */
const enc=v=>{if(Array.isArray(v))return v.some(Array.isArray)?{__j:JSON.stringify(v)}:v.map(enc);if(v&&typeof v==='object'){const o={};for(const k in v)if(v[k]!==undefined)o[k]=enc(v[k]);return o}return v};
const dec=v=>{if(Array.isArray(v))return v.map(dec);if(v&&typeof v==='object'&&!(v instanceof TS)){if(typeof v.__j==='string'&&Object.keys(v).length===1){try{return JSON.parse(v.__j)}catch(e){return null}}const o={};for(const k in v)o[k]=dec(v[k]);return o}return v};
const prep=b=>enc(JSON.parse(JSON.stringify(b)));
const limpo=d=>{const b=dec(Object.assign({},d));delete b._ts;delete b._del;return b};
function colecao(nome){const ref=raiz.collection(nome);
 return{
  doc:id=>({
   set:body=>ref.doc(id).set(Object.assign(prep(body),{_ts:FV.serverTimestamp()})).catch(e=>{throw mapErro(e)}),
   delete:()=>ref.doc(id).set({_del:true,_ts:FV.serverTimestamp()}).catch(e=>{throw mapErro(e)})}),
  onSnapshot(next,err){let cache={ts:0,docs:{}},parar=null,vivo=true,saveT;
   const emitir=fromCache=>{const docs=Object.keys(cache.docs).map(id=>({id,exists:true,data:()=>cache.docs[id]}));next({docs,metadata:{fromCache}})};
   IDB.get(nome).then(c=>{if(!vivo)return;if(c&&c.docs)cache=c;if(Object.keys(cache.docs).length)emitir(true);
    const q=cache.ts?ref.where('_ts','>',TS.fromMillis(cache.ts)):ref;
    parar=q.onSnapshot({includeMetadataChanges:false},snap=>{let mudou=false;
     snap.docChanges().forEach(ch=>{if(ch.type==='removed')return;const d=ch.doc;const v=d.data({serverTimestamps:'estimate'});
      const t=d.metadata.hasPendingWrites?null:d.get('_ts');if(t&&t.toMillis()>cache.ts)cache.ts=t.toMillis();
      if(v._del)delete cache.docs[d.id];else cache.docs[d.id]=limpo(v);mudou=true});
     if(mudou||!snap.metadata.fromCache)emitir(snap.metadata.fromCache);
     if(mudou){clearTimeout(saveT);saveT=setTimeout(()=>IDB.set(nome,cache),800)}
    },e=>err&&err(mapErro(e).code==='invalid_argument'?{code:'revoked'}:mapErro(e)))});
   return()=>{vivo=false;parar&&parar()}}}}
const db={collection:colecao};

/* ---------- interface que o app usa ---------- */
const user={id:async()=>{await pronto;return usuario.uid},email:async()=>{await pronto;return usuario&&usuario.email||null},can:async()=>{await pronto;return papel!=='leitor'}};
window.claude={use:async n=>n==='downloads'?downloads:n==='user'?(await pronto,user):n==='db'?(await pronto,db):null};

/* ---------- botão e painel da conta ---------- */
const VQS=[['nutri','Nutrição'],['lotes','Lotes'],['tar','Tarefas'],['chuva','Chuvas']];const vqBox=(sel,attr)=>`<div class="fb-vq"><span class="small mut" style="width:100%">Vê no modo vaqueiro:</span>${VQS.map(([k,l])=>`<label><input type="checkbox" ${attr} value="${k}"${!sel||sel.includes(k)?' checked':''}> ${l}</label>`).join('')}</div>`;
function toastFb(t){if(typeof window.toast==='function')window.toast(t)}
const NOMES={admin:'Administrador',editor:'Editor (lança tudo)',vaqueiro:'Vaqueiro (só modo vaqueiro)',leitor:'Só leitura'};
function botaoConta(){if($('#fbAcc'))return;const st=$('#status');if(!st)return;const b=document.createElement('button');b.id='fbAcc';b.title='Conta e usuários';b.textContent='👤';b.onclick=painelConta;st.after(b)}
function modal(titulo,corpo){const w=document.createElement('div');w.className='modal-bg';w.style.cssText='position:fixed;inset:0;z-index:8000;background:rgba(0,0,0,.45);display:flex;align-items:flex-start;justify-content:center;padding:24px 12px;overflow:auto';
 w.innerHTML=`<div class="card" style="width:100%;max-width:620px;margin:0;background:var(--card,#fff)"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0">${titulo}</h3><button class="btn sm" data-fx="x">Fechar</button></div><div class="fb-c">${corpo}</div></div>`;
 w.addEventListener('click',e=>{if(e.target===w||e.target.dataset.fx==='x')w.remove()});document.body.appendChild(w);return w}
async function painelConta(){
 const adm=papel==='admin'&&!ehVaqApp;
 const w=modal('Conta',`<div class="fb-row"><div><b>${esc(usuario.email)}</b><div class="small mut">${NOMES[papel]||papel}</div></div><button class="btn sm" data-fx="sair">Sair</button></div>
 ${adm?`<h3 style="margin:16px 0 4px">Usuários</h3><div class="small mut">Cadastre o e-mail da pessoa e o tipo de acesso. Ela entra no site, toca em <b>Primeiro acesso — criar senha</b> e usa esse mesmo e-mail.</div>
 <div class="fb-grid" style="grid-template-columns:1fr 1fr 130px auto"><label class="fld" style="margin:0"><span>Nome</span><input data-fx="nm" placeholder="ex.: Junior"></label><label class="fld" style="margin:0"><span>E-mail</span><input data-fx="em" type="email" placeholder="pessoa@email.com"></label><label class="fld" style="margin:0"><span>Acesso</span><select data-fx="pp"><option value="vaqueiro">Vaqueiro</option><option value="editor">Editor</option><option value="leitor">Só leitura</option><option value="admin">Administrador</option></select></label><button class="btn pri" data-fx="add">Liberar</button></div><div data-fx="vqn">${vqBox(null,'data-nv')}</div>
 <div data-fx="lista" class="small" style="margin-top:10px">Carregando…</div>
 <h3 style="margin:18px 0 4px">Dados</h3><div class="small mut">Importe o arquivo de <b>Backup completo</b> baixado do sistema antigo (no Claude). Registros com o mesmo código são atualizados, sem duplicar.</div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><label class="btn">⬆ Importar backup (.json)<input data-fx="imp" type="file" accept=".json,application/json" hidden></label><button class="btn" data-fx="bk">⬇ Baixar backup</button></div><div data-fx="prog" class="small" style="margin-top:8px"></div>`:''}
 ${adm?`<h3 style="margin:18px 0 4px">App do vaqueiro</h3><div class="small mut">No celular do vaqueiro, abra o endereço abaixo e toque em <b>Instalar app</b> (Android) ou <b>Compartilhar › Adicionar à Tela de Início</b> (iPhone).</div><div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><code style="background:#f3eee5;padding:6px 10px;border-radius:8px">${esc(new URL('vaqueiro/',SWURL).href)}</code><button class="btn sm" data-fx="cpv">Copiar</button></div>`:''}
 <div class="small mut" style="margin-top:16px">Fazenda: ${esc(FID)} · ${navigator.onLine?'online':'sem internet'}</div>`);
 const q=s=>w.querySelector('[data-fx="'+s+'"]');
 q('sair').onclick=async()=>{if(!(await confirmar('Sair desta conta neste aparelho?')))return;LS.set('fbPapel',null);LS.set('fbPerfil',null);LS.set('fbMembros',null);LS.set('modoVq',null);await IDB.limpar();try{indexedDB.deleteDatabase('aboio-dados')}catch(e){}await auth.signOut();location.reload()};
 if(!adm)return;
 const cv=q('cpv');if(cv)cv.onclick=async()=>{try{await navigator.clipboard.writeText(new URL('vaqueiro/',SWURL).href);alert('Endereço copiado')}catch(e){alert(new URL('vaqueiro/',SWURL).href)}};
 const lista=async()=>{try{const [ms,cs]=await Promise.all([raiz.collection('membros').get(),raiz.collection('convites').get()]);
  let h=ms.docs.map(d=>{const m=d.data();const eu=d.id===usuario.uid;return`<div class="fb-us"><div class="fb-l1"><input class="fb-nm" data-nm="${d.id}" value="${esc(m.nome||'')}" placeholder="Nome da pessoa"><span class="small mut">${esc(m.email||d.id)}${eu?' (você)':''}</span><span style="flex:1"></span>${eu?`<span class="fb-tag">${NOMES[m.papel]||m.papel}</span>`:`<select data-uid="${d.id}">${Object.keys(NOMES).map(k=>`<option value="${k}"${k===m.papel?' selected':''}>${NOMES[k]}</option>`).join('')}</select><button class="btn sm" data-rm="${d.id}">Remover</button>`}</div>${vqBox(Array.isArray(m.vq)?m.vq:null,`data-vq="${d.id}"`)}</div>`}).join('');
  h+=cs.docs.map(d=>{const c=d.data();return`<div class="fb-us"><div class="fb-l1"><b>${esc(c.nome||'')}</b><span class="small mut">${esc(d.id)} · aguardando primeiro acesso</span><span style="flex:1"></span><span class="fb-tag">${NOMES[c.papel]||''}</span><button class="btn sm" data-rc="${esc(d.id)}">Cancelar</button></div>${Array.isArray(c.vq)?`<div class="small mut" style="margin-top:4px">Vê no modo vaqueiro: ${c.vq.map(k=>(VQS.find(x=>x[0]===k)||[,k])[1]).join(', ')||'nada'}</div>`:''}</div>`}).join('');
  q('lista').innerHTML=h||'Nenhum usuário.';
  q('lista').querySelectorAll('select[data-uid]').forEach(s=>s.onchange=()=>raiz.collection('membros').doc(s.dataset.uid).update({papel:s.value}).catch(e=>alert(msgErro(e))));
  q('lista').querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{if(!(await confirmar('Remover o acesso deste usuário?')))return;await raiz.collection('membros').doc(b.dataset.rm).delete().catch(e=>alert(msgErro(e)));lista()});
  q('lista').querySelectorAll('[data-nm]').forEach(i=>i.onchange=()=>raiz.collection('membros').doc(i.dataset.nm).update({nome:i.value.trim()||null}).then(()=>toastFb('Nome salvo')).catch(e=>alert(msgErro(e))));
  q('lista').querySelectorAll('[data-vq]').forEach(cb=>cb.onchange=()=>{const uid=cb.dataset.vq;const v=[...q('lista').querySelectorAll('[data-vq="'+uid+'"]')].filter(x=>x.checked).map(x=>x.value);raiz.collection('membros').doc(uid).update({vq:v}).then(()=>toastFb('Permissões salvas')).catch(e=>alert(msgErro(e)))});
  q('lista').querySelectorAll('[data-rc]').forEach(b=>b.onclick=async()=>{await raiz.collection('convites').doc(b.dataset.rc).delete().catch(e=>alert(msgErro(e)));lista()});
 }catch(e){q('lista').textContent='Sem internet para listar os usuários.'}};
 lista();
 q('add').onclick=async()=>{const e=q('em').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(e)){alert('Digite um e-mail válido.');return}
  const nm=q('nm').value.trim(),vq=[...w.querySelectorAll('[data-nv]')].filter(x=>x.checked).map(x=>x.value);
  try{await raiz.collection('convites').doc(e).set({papel:q('pp').value,nome:nm||null,vq:vq.length===4?null:vq,criadoEm:FV.serverTimestamp(),por:usuario.uid});q('em').value='';q('nm').value='';lista()}catch(x){alert(msgErro(x))}};
 q('bk').onclick=()=>{const b=document.querySelector('[data-act="backupJson"]');if(b)b.click();else{location.hash='painel';setTimeout(()=>{const b2=document.querySelector('[data-act="backupJson"]');b2&&b2.click()},400)}};
 q('imp').onchange=async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;const P=q('prog');P.textContent='Lendo o arquivo…';
  let j;try{j=JSON.parse(await f.text())}catch(e){P.textContent='Arquivo inválido.';return}
  if(!j||!/^(checon-fazenda|aboio)$/.test(j.app)||!j.cols){P.textContent='Este arquivo não é um backup do sistema da fazenda.';return}
  const docs=[];Object.entries(j.cols).forEach(([c,m])=>Object.entries(m||{}).forEach(([id,b])=>{if(id&&!id.includes('/'))docs.push([c,id,b])}));
  if(!(await confirmar('Importar '+docs.length.toLocaleString('pt-BR')+' registros (backup de '+String(j.geradoEm||'').slice(0,10)+')?')))return;
  let ok=0;P.textContent='Importando… 0 de '+docs.length;
  const falhas=[];const um=([c,id,b])=>raiz.collection(c).doc(id).set(Object.assign(prep(b),{_ts:FV.serverTimestamp()}));
  try{for(let i=0;i<docs.length;i+=400){const parte=docs.slice(i,i+400);const lote=fs.batch();parte.forEach(([c,id,b])=>lote.set(raiz.collection(c).doc(id),Object.assign(prep(b),{_ts:FV.serverTimestamp()})));
    try{await lote.commit()}catch(e){if(e&&e.code==='permission-denied')throw e;for(const d of parte){try{await um(d)}catch(x){falhas.push(d[0]+'/'+d[1]+': '+msgErro(x))}}}
    ok=Math.min(i+400,docs.length);P.textContent='Importando… '+ok.toLocaleString('pt-BR')+' de '+docs.length.toLocaleString('pt-BR')}
   P.innerHTML='Importação concluída: '+(docs.length-falhas.length).toLocaleString('pt-BR')+' registros ✓'+(falhas.length?'<br>Não importados ('+falhas.length+'):<br>'+falhas.slice(0,20).map(esc).join('<br>'):'')}
  catch(e){P.textContent='Parou em '+ok+' registros: '+msgErro(e)+'. Pode importar de novo, não duplica.'}};
}
/* confirmação na própria tela (alguns navegadores bloqueiam as janelas do sistema) */
const confirmar=t=>new Promise(res=>{const w=document.createElement('div');w.style.cssText='position:fixed;inset:0;z-index:9500;background:rgba(15,20,30,.55);display:flex;align-items:center;justify-content:center;padding:16px';
 w.innerHTML='<div class="card" style="max-width:420px;width:100%;margin:0;background:var(--card,#fff)"><p style="margin:0 0 14px;font-size:15px">'+esc(t)+'</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-c="0">Cancelar</button><button class="btn pri" data-c="1">Confirmar</button></div></div>';
 w.addEventListener('click',e=>{const c=e.target.getAttribute&&e.target.getAttribute('data-c');if(c!==null||e.target===w){w.remove();res(c==='1')}});document.body.appendChild(w)});
const alert=t=>{typeof toast==='function'?toast(t):console.warn(t)};

/* ---------- botão "Instalar na tela inicial" ---------- */
(function(){
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
 const movel=/android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
 const nome=ehVaqApp?'Aboio Vaqueiro':'Aboio';
 let evt=null;
 const fechado=()=>{const t=+LS.get('instFechado')||0;return Date.now()-t<3*864e5};
 document.head.insertAdjacentHTML('beforeend','<style>#fbInst{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:9600;display:flex;align-items:center;gap:6px;background:#c8813a;color:#fff;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.28);padding:4px 4px 4px 16px;font:600 15px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:calc(100vw - 24px);white-space:nowrap}body:has(#fbOv) #fbInst{bottom:calc(18px + env(safe-area-inset-bottom))}#fbInst button{border:0;background:none;color:#fff;font:inherit;cursor:pointer;padding:9px 4px}#fbInst .x{background:rgba(255,255,255,.2);border-radius:999px;width:30px;height:30px;padding:0;font-size:16px;line-height:30px}#fbIos{position:fixed;inset:0;z-index:9700;background:rgba(15,20,30,.6);display:flex;align-items:flex-end;justify-content:center;padding:16px}#fbIos .bx{background:#fdfbf7;color:#1f2937;border-radius:16px;padding:18px 18px 14px;max-width:420px;width:100%;font:15px/1.5 system-ui,-apple-system,sans-serif}#fbIos ol{margin:8px 0 12px;padding-left:20px}#fbIos button{width:100%;padding:11px;border:0;border-radius:10px;background:#1f2937;color:#fff;font:600 15px system-ui,sans-serif}</style>');
 function mostra(){if(standalone()||fechado()||document.getElementById('fbInst'))return;if(!evt&&!movel)return;
  const b=document.createElement('div');b.id='fbInst';b.innerHTML='<button class="i">📲 Instalar o app na tela inicial</button><button class="x" aria-label="Agora não">✕</button>';document.body.appendChild(b);
  b.querySelector('.x').onclick=()=>{LS.set('instFechado',String(Date.now()));b.remove()};
  b.querySelector('.i').onclick=async()=>{if(evt){evt.prompt();try{const r=await evt.userChoice;if(r&&r.outcome==='accepted')b.remove()}catch(e){}evt=null}else{instrManual()}}}
 function instrManual(){const w=document.createElement('div');w.id='fbIos';const and=/android/i.test(navigator.userAgent),inApp=/wv\)|FBAN|FBAV|Instagram|WhatsApp|Line\//i.test(navigator.userAgent);w.innerHTML='<div class="bx"><b>Instalar '+nome+' na tela inicial</b>'+(ios?'<ol><li>Abra este link no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (o quadrado com a seta, na barra de baixo).</li><li>Escolha <b>Adicionar à Tela de Início</b> e toque em <b>Adicionar</b>.</li></ol>':'<ol>'+(inApp?'<li>Toque em <b>⋮</b> e escolha <b>Abrir no Chrome</b>.</li>':'')+'<li>No Chrome, toque em <b>⋮</b> (os três pontinhos no canto de cima).</li><li>Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li><li>Confirme em <b>Instalar</b>.</li></ol>')+'<button>Entendi</button></div>';w.onclick=e=>{if(e.target===w||e.target.tagName==='BUTTON')w.remove()};document.body.appendChild(w)}
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();evt=e;quandoPronto(mostra)});
 addEventListener('appinstalled',()=>{const b=document.getElementById('fbInst');b&&b.remove()});
 if(movel)quandoPronto(()=>setTimeout(mostra,3500));
})();

/* ---------- app instalável: registra o service worker ---------- */
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register(SWURL).catch(()=>{}));
})();
