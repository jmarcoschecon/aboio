
/* ===== Aboio · visual novo (prévia): metas em barra no lugar do velocímetro ===== */
function vgGauge(v,m,dec){
 var has=m&&m.min!=null&&m.meta!=null&&m.min<m.meta;
 var top=Math.max(v||0,has?(m.max!=null?m.max*1.15:m.meta*1.25):(v||1)*1.25,1e-9);
 var pc=function(x){return Math.max(0,Math.min(100,x/top*100)).toFixed(1)+'%'};
 var cor='#5b6676';
 if(has&&v!=null&&isFinite(v)){if(m.max!=null&&v>m.max)cor='#a33a2c';else if(v>=m.meta)cor='#2f6b3a';else if(v>=m.min)cor='#9a5b1f';else cor='#a33a2c'}
 var fill=(v!=null&&isFinite(v))?'<i style="width:'+pc(v)+';background:'+cor+'"></i>':'';
 var zona=has?'<em style="left:0;width:'+pc(m.min)+'"></em>':'';
 var tick=has?'<b style="left:calc('+pc(m.meta)+' - 1px)" title="meta"></b>':'';
 return '<div class="mt-bar" role="img" aria-label="'+(v!=null&&isFinite(v)?num(v,dec):'sem dados')+(has?' de meta '+num(m.meta,dec):'')+'">'+zona+fill+tick+'</div>'+
  '<div class="mt-esc"><span>0</span>'+(has?'<span>meta '+num(m.meta,dec)+'</span>':'')+'<span>'+num(top,dec>1?1:0)+'</span></div>';
}
(function(){try{var t=document.querySelector('.top');if(t&&!document.getElementById('pvTag')){var s=document.createElement('span');s.id='pvTag';s.textContent=innerWidth<600?'Prévia':'Prévia do novo visual';s.style.cssText='font-size:12px;padding:4px 10px;border-radius:99px;background:#c8813a;color:#1f1b16;white-space:nowrap;font-weight:500';t.insertBefore(s,document.getElementById('status'))}}catch(e){}})();
setTimeout(function(){try{if(typeof render==='function')render()}catch(e){}},0);

var pvMais=false;
function pvDecora(){try{var g=document.querySelector('.vg-big');if(!g)return;g.classList.toggle('pv-mais',pvMais);
 if(!g.nextElementSibling||!g.nextElementSibling.classList.contains('pv-mais-btn')){var d=document.createElement('div');d.className='pv-mais-btn';d.innerHTML='<button type="button"></button>';g.after(d);
  d.firstChild.addEventListener('click',function(e){e.stopPropagation();pvMais=!pvMais;pvDecora()})}
 var b=g.nextElementSibling.firstChild;b.textContent=pvMais?'Mostrar menos':'Ver mais 7 números';b.setAttribute('aria-expanded',pvMais)}catch(e){}}
(function(){if(typeof render!=='function')return;var r0=render;render=function(){var x=r0.apply(this,arguments);pvDecora();return x};pvDecora()})();

/* ===== ciclo do boi: novo desenho (prévia) ===== */
function vgCiclo(c,an){var ent=+c.entrada,rS=+c.rSai,eS=+c.eSai,rc=+c.rc;var gan=eS*30*rc/100/15;
 var dR=c.rGmd>0?(rS-ent)*30/c.rGmd:null,dE=c.eGmd>0?(eS-rS)*30/c.eGmd:null;
 var arrs=an.map(function(a){return pesoAtual(a)/30}).filter(function(x){return x>0});
 var lo=Math.floor(Math.min.apply(null,[ent].concat(arrs))),hi=Math.ceil(Math.max.apply(null,[eS+1.5].concat(arrs)));if(hi<=lo)hi=lo+1;
 var P=function(v){return Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100))};
 var cnt={pre:0,rec:0,eng:0,pro:0};arrs.forEach(function(a){if(a<ent)cnt.pre++;else if(a<rS)cnt.rec++;else if(a<eS)cnt.eng++;else cnt.pro++});
 var C={pre:'#d8d1c4',rec:'#5b6676',eng:'#c8813a',pro:'#1f2937'};
 var bw=.5,bins={};arrs.forEach(function(a){var k=Math.floor(a/bw)*bw;bins[k]=(bins[k]||0)+1});var mx=Math.max.apply(null,[1].concat(Object.values(bins)));
 var bars=Object.keys(bins).map(function(k){var v=+k,n=bins[k],mid=v+bw/2,cor=mid<ent?C.pre:mid<rS?C.rec:mid<eS?C.eng:C.pro;
  return '<div class="cy-b" style="left:'+P(v).toFixed(2)+'%;width:calc('+(P(v+bw)-P(v)).toFixed(2)+'% - 2px);height:'+Math.max(4,n/mx*100).toFixed(1)+'%;background:'+cor+'" title="'+num(v,1)+' a '+num(v+bw,1)+' @: '+n+' cab."></div>'}).join('');
 var seg=function(a,b,cor){return '<i style="left:'+P(a).toFixed(2)+'%;width:'+(P(b)-P(a)).toFixed(2)+'%;background:'+cor+'"></i>'};
 var nd=function(v,t1,t2){var p=P(v),al=p>88?'right':p<12?'left':'center';var tr=al==='center'?'translateX(-50%)':al==='right'?'translateX(-100%)':'none';
  return '<div class="cy-n" style="left:'+p.toFixed(2)+'%"><span></span></div><div class="cy-nl" style="left:'+p.toFixed(2)+'%;transform:'+tr+';text-align:'+al+'"><b>'+t1+'</b>'+t2+'</div>'};
 var svg='<div class="cy">'+
  '<div class="cy-cap"><span>Rebanho hoje por peso</span><span>'+num(arrs.length)+' cabeças com peso</span></div>'+
  '<div class="cy-h">'+bars+'</div>'+
  '<div class="cy-t">'+seg(lo,ent,C.pre)+seg(ent,rS,C.rec)+seg(rS,eS,C.eng)+seg(eS,hi,C.pro)+'</div>'+
  '<div class="cy-ns">'+nd(ent,num(ent,1)+' @','entrada')+nd(rS,num(rS,1)+' @','fim da recria')+nd(eS,num(eS,1)+' @','abate')+'</div></div>';
 var card=function(cor,t,reg,n,lbl,det){return '<div class="cy-s"><div class="cy-sh"><i style="background:'+cor+'"></i><b>'+t+'</b><span>'+reg+'</span></div><div class="cy-sn">'+num(n)+'<small> cab.</small></div><div class="cy-sl">'+lbl+'</div><div class="cy-sd">'+det+'</div></div>'};
 var arw='<div class="cy-ar" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg></div>';
 var stages='<div class="cy-ss">'+
  card(C.rec,'Recria',esc(c.rReg),cnt.rec+cnt.pre,'na faixa'+(cnt.pre?' · '+cnt.pre+' abaixo de '+num(ent,1)+' @':''),num(ent,1)+' → '+num(rS,1)+' @'+(dR!=null?'<br>'+num(dR)+' dias':'')+' · '+num(c.rGmd,3)+' kg/dia')+arw+
  card(C.eng,'Engorda',esc(c.eReg),cnt.eng,'na faixa',num(rS,1)+' → '+num(eS,1)+' @'+(dE!=null?'<br>'+num(dE)+' dias':'')+' · '+num(c.eGmd,3)+' kg/dia')+arw+
  card(C.pro,'Abate','frigorífico',cnt.pro,'prontos para abate',num(eS,1)+' @ vivo · rendimento '+num(rc,1)+'%<br>'+num(gan,2)+' @ no gancho')+'</div>';
 var resumo='Ciclo planejado de <b>'+(dR!=null&&dE!=null?num(dR+dE)+' dias':'—')+'</b>, de '+num(ent,1)+' @ na entrada a <b>'+num(gan,2)+' @</b> no gancho.';
 return {svg:svg,stages:stages,resumo:resumo}}

/* ===== menu novo (prévia) ===== */
var PV_IC={
 visao:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 valor:'<path d="M12 3v18M16.5 7H10a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H7"/>',
 animais:'<path d="M20 12 12 20 4 12V4h8z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
 lotes:'<path d="M3 8h18M3 16h18M6 5v14M12 5v14M18 5v14"/>',
 pesagens:'<path d="M12 4v16M7 20h10M5 8h14M5 8l-2.5 6h5zM19 8l-2.5 6h5z"/>',
 nutricao:'<path d="M4 10h16l-2 9H6z"/><path d="M8 10c0-3 1.8-5 4-5s4 2 4 5"/>',
 sanidade:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
 nasc:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
 mortes:'<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
 compras:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
 vendas:'<path d="M12 20V8M7 13l5-5 5 5M4 4h16"/>',
 sim:'<path d="M4 20v-6M4 10V4M12 20v-8M12 8V4M20 20v-4M20 12V4M2 14h4M10 8h4M18 16h4"/>',
 lanc:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
 fluxo:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
 dre:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
 plano:'<path d="M12 3 3 8l9 5 9-5z"/><path d="M3 13l9 5 9-5"/>',
 estoque:'<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
 tarefas:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11"/>',
 func:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5 6.5-5s5.7 1.5 6.5 5M16 4.6a3.5 3.5 0 0 1 0 6.8M18 15c2 .6 3.2 2.2 3.5 5"/>',
 vq:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
 mais:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
 conta:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
 chev:'<path d="m9 6 6 6-6 6"/>'};
var PV_MENU=[
 ['Painel',[['painel','','Visão geral',{pa:'geral'},'visao'],['painel','','Valor do rebanho',{pa:'valor'},'valor']]],
 ['Rebanho',[['rebanho','animais','Animais',0,'animais'],['rebanho','lotes','Lotes e pastos',0,'lotes'],['rebanho','pesagens','Pesagens',0,'pesagens'],['rebanho','nutricao','Suplementação',0,'nutricao'],['rebanho','sanidade','Sanidade',0,'sanidade'],['rebanho','nascimentos','Nascimentos',0,'nasc'],['rebanho','mortes','Mortes',0,'mortes']]],
 ['Comercial',[['rebanho','compras','Compras',0,'compras'],['rebanho','vendas','Vendas',0,'vendas'],['rebanho','simulador','Simuladores',0,'sim']]],
 ['Financeiro',[['financeiro','','Lançamentos',{fa:'lanc'},'lanc'],['financeiro','','Fluxo de caixa',{fa:'fluxo'},'fluxo'],['financeiro','','DRE',{fa:'dre'},'dre'],['plano','contas','Plano de contas',0,'plano']]],
 ['Fazenda',[['equipe','tarefas','Tarefas',0,'tarefas'],['equipe','funcionarios','Funcionários',0,'func'],['estoque','itens','Estoque',0,'estoque']]]];
function pvIc(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(PV_IC[k]||'')+'</svg>'}
function pvA(it,cls){var r=it[0],sb=it[1],l=it[2],x=it[3]||null,ic=it[4];var on=false;try{on=menuOn(r,sb,x)}catch(e){}
 return '<a href="#'+r+'" class="'+cls+(on?' on':'')+'" data-act="menu" data-r="'+r+'" data-s="'+sb+'"'+(x&&x.pa?' data-pa="'+x.pa+'"':'')+(x&&x.fa?' data-fa="'+x.fa+'"':'')+(on?' aria-current="page"':'')+'>'+pvIc(ic)+'<span>'+l+'</span></a>'}
function pvGrupos(cls){return PV_MENU.map(function(g){return '<div class="pv-g"><div class="pv-gt">'+g[0]+'</div>'+g[1].map(function(it){return pvA(it,cls)}).join('')+'</div>'}).join('')}
function sideMenu(){var nm=(get('config','geral')||{}).nome||'Minha fazenda';
 return '<div class="pv-brand"><img src="'+LOGO+'" alt="Aboio · Gestão Pecuária"></div>'+
  '<button type="button" class="pv-farm" data-act="farm" title="Dados da fazenda"><span><b>'+esc(nm)+'</b><small>Pecuária de corte</small></span>'+pvIc('chev')+'</button>'+
  '<div class="pv-nav">'+pvGrupos('pv-it')+'</div>'+
  (canWrite?'<a href="#vaqueiro" class="pv-it pv-vq" data-act="abrirVq">'+pvIc('vq')+'<span>Modo vaqueiro</span></a>':'')}
var PV_BOT=[['painel','','Painel',{pa:'geral'},'visao'],['rebanho','animais','Rebanho',0,'animais'],['rebanho','nutricao','Nutrição',0,'nutricao'],['financeiro','','Finanças',{fa:'lanc'},'lanc']];
function navHtml(side){if(side)return sideMenu();
 var main=PV_BOT.map(function(it){var a=pvA(it,'pv-bt');
   if(it[0]==='rebanho'&&it[1]==='animais'&&route==='rebanho'&&sub.rebanho!=='nutricao'&&!/ on/.test(a))a=a.replace('class="pv-bt','class="pv-bt on');
   if(it[0]==='painel'&&route==='painel'&&!/ on/.test(a))a=a.replace('class="pv-bt','class="pv-bt on');
   if(it[0]==='financeiro'&&(route==='financeiro'||route==='plano')&&!/ on/.test(a))a=a.replace('class="pv-bt','class="pv-bt on');
   return a}).join('');
 var maisOn=(route==='equipe'||route==='estoque');
 return main+'<button type="button" class="pv-bt'+(maisOn?' on':'')+'" id="pvMaisBt" aria-haspopup="dialog">'+pvIc('mais')+'<span>Mais</span></button>'}
function pvSheet(open){var s=document.getElementById('pvSheet');
 if(!s){s=document.createElement('div');s.id='pvSheet';s.setAttribute('role','dialog');s.setAttribute('aria-label','Menu');document.body.appendChild(s);
  s.addEventListener('click',function(e){if(e.target===s||e.target.closest('a,button[data-act]')||e.target.closest('.pv-x'))setTimeout(function(){pvSheet(false)},0)})}
 if(open){var nm=(get('config','geral')||{}).nome||'Minha fazenda';
  s.innerHTML='<div class="pv-sh"><div class="pv-shh"><b>'+esc(nm)+'</b><button type="button" class="pv-x" aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'+pvGrupos('pv-it')+(canWrite?'<a href="#vaqueiro" class="pv-it pv-vq" data-act="abrirVq">'+pvIc('vq')+'<span>Modo vaqueiro</span></a>':'')+'</div>';s.classList.add('on')}
 else s.classList.remove('on')}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#pvMaisBt'))pvSheet(true)});
function pvConta(){var b=document.getElementById('fbAcc');if(b&&!b.dataset.pv){b.dataset.pv=1;b.innerHTML=pvIc('conta')}}
setInterval(pvConta,1500);
