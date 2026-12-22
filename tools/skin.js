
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


/* ===== CICLO DO BOI: jornada em dias, cada animal é um ponto ===== */
function vgCiclo(c,an){var ent=+c.entrada,rS=+c.rSai,eS=+c.eSai,rc=+c.rc,gan=eS*30*rc/100/15;
 var dR=c.rGmd>0?(rS-ent)*30/c.rGmd:0,dE=c.eGmd>0?(eS-rS)*30/c.eGmd:0,T=Math.max(dR+dE,1),FIM=T*1.08;
 var pts=[];an.forEach(function(a){var p=pesoAtual(a);if(!(p>0))return;var x=p/30,d,f;
  if(x<ent){d=0;f='pre'}else if(x<rS){d=(x-ent)*30/(c.rGmd||1);f='rec'}else if(x<eS){d=dR+(x-rS)*30/(c.eGmd||1);f='eng'}else{d=T+Math.min((x-eS)*30/(c.eGmd||1),T*.07);f='pro'}pts.push({d:d,f:f})});
 var n={pre:0,rec:0,eng:0,pro:0};pts.forEach(function(p){n[p.f]++});
 var vaiEng=pts.filter(function(p){return p.f==='rec'&&p.d>=dR-30}).length,vaiAb=pts.filter(function(p){return p.f==='eng'&&p.d>=T-30}).length;
 var COR={pre:'#b8ad9c',rec:'#5b6676',eng:'#c8813a',pro:'#1f2937'};
 var NB=60,bins=[];for(var i=0;i<NB;i++)bins.push([]);pts.forEach(function(p){var k=Math.min(NB-1,Math.floor(p.d/FIM*NB));bins[k].push(p.f)});
 var mx=Math.max.apply(null,bins.map(function(b){return b.filter(function(z){return z!=='pre'}).length}).concat([1])),per=Math.max(1,Math.ceil(mx/12));
 var X=function(d){return (d/FIM*100).toFixed(2)+'%'};
 var cols=bins.map(function(b,k){if(!b.length)return'';var ord=['pre','rec','eng','pro'],dots='';ord.forEach(function(f){var q=b.filter(function(z){return z===f}).length;for(var j=0;j<Math.ceil(q/per);j++)dots+='<i style="background:'+COR[f]+'"></i>'});
  return '<div class="jb-c" style="left:'+(k/NB*100).toFixed(2)+'%;width:'+(100/NB).toFixed(2)+'%" title="'+b.length+' cab.">'+dots+'</div>'}).join('');
 var seg=function(a,b,cor){return '<i style="left:'+X(a)+';width:calc('+X(b)+' - '+X(a)+');background:'+cor+'"></i>'};
 var mark=function(d,t,s,al){return '<div class="jb-m" style="left:'+X(d)+'"><span></span></div><div class="jb-ml '+(al||'')+'" style="left:'+X(d)+'"><b>'+t+'</b>'+s+'</div>'};
 var lab=function(a,b,t,s){return '<div class="jb-l" style="left:'+X(a)+';width:calc('+X(b)+' - '+X(a)+')"><b>'+t+'</b><span>'+s+'</span></div>'};
 var svg='<div class="jb">'+
  '<div class="jb-top"><span class="jb-k">Onde está cada animal na jornada</span><span class="jb-leg">cada ponto = '+(per>1?per+' cabeças':'1 cabeça')+'</span></div>'+
  '<div class="jb-dots">'+cols+'</div>'+
  '<div class="jb-bar">'+seg(0,dR,COR.rec)+seg(dR,T,COR.eng)+seg(T,FIM,COR.pro)+'</div>'+
  '<div class="jb-ms">'+mark(0,'Dia 0',num(ent,1)+' @ · entrada','l')+mark(dR,'Dia '+num(dR),num(rS,1)+' @ · vai para engorda')+mark(T,'Dia '+num(T),num(eS,1)+' @ · abate','r')+'</div>'+
  '<div class="jb-mob"><div><i style="background:'+COR.rec+'"></i><b>Dia 0</b> · '+num(ent,1)+' @ · entrada na recria</div><div><i style="background:'+COR.eng+'"></i><b>Dia '+num(dR)+'</b> · '+num(rS,1)+' @ · vai para engorda</div><div><i style="background:'+COR.pro+'"></i><b>Dia '+num(T)+'</b> · '+num(eS,1)+' @ · abate</div></div>'+'<div class="jb-ls">'+lab(0,dR,'Recria',esc(c.rReg)+' · '+num(c.rGmd,3)+' kg/dia')+lab(dR,T,'Engorda',esc(c.eReg)+' · '+num(c.eGmd,3)+' kg/dia')+'</div></div>';
 var k=function(cor,v,t,s){return '<div class="jk"><div class="jk-v"><i style="background:'+cor+'"></i>'+num(v)+'</div><div class="jk-t">'+t+'</div><div class="jk-s">'+s+'</div></div>'};
 var stages='<div class="jks">'+
  k(COR.rec,n.rec+n.pre,'na recria',n.pre?n.pre+' ainda abaixo de '+num(ent,1)+' @':'entre '+num(ent,1)+' e '+num(rS,1)+' @')+
  k(COR.eng,n.eng,'na engorda','entre '+num(rS,1)+' e '+num(eS,1)+' @')+
  k(COR.pro,n.pro,'prontos para abate','acima de '+num(eS,1)+' @')+
  '<div class="jk jk-prox"><div class="jk-h">Próximos 30 dias</div><div class="jk-r"><b>'+num(vaiEng)+'</b> cab. chegam a '+num(rS,1)+' @ e vão para a engorda</div><div class="jk-r"><b>'+num(vaiAb)+'</b> cab. chegam ao peso de abate</div></div></div>';
 var resumo='Ciclo planejado de <b>'+num(T)+' dias</b>: entra com '+num(ent,1)+' @ e sai com <b>'+num(gan,2)+' @ no gancho</b> (rendimento de '+num(rc,1)+'%).';
 return {svg:svg,stages:stages,resumo:resumo}}

/* ===== MENU: 5 seções no topo, páginas da seção em abas logo abaixo ===== */
var PV_IC={painel:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 rebanho:'<path d="M20 12 12 20 4 12V4h8z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
 comercial:'<path d="M7 4v14M3 14l4 4 4-4M17 20V6M13 10l4-4 4 4"/>',
 financeiro:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>',
 fazenda:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10M10 20v-5h4v5"/>',
 vq:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
 conta:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'};
var PV_SEC=[
 ['painel','Painel',[['painel','','Visão geral',{pa:'geral'}],['painel','','Valor do rebanho',{pa:'valor'}]]],
 ['rebanho','Rebanho',[['rebanho','animais','Animais'],['rebanho','lotes','Lotes e pastos'],['rebanho','pesagens','Pesagens'],['rebanho','nutricao','Suplementação'],['rebanho','sanidade','Sanidade'],['rebanho','nascimentos','Nascimentos'],['rebanho','mortes','Mortes']]],
 ['comercial','Compra e venda',[['rebanho','compras','Compras'],['rebanho','vendas','Vendas'],['rebanho','simulador','Simuladores']]],
 ['financeiro','Financeiro',[['financeiro','','Lançamentos',{fa:'lanc'}],['financeiro','','Fluxo de caixa',{fa:'fluxo'}],['financeiro','','DRE',{fa:'dre'}],['plano','contas','Plano de contas']]],
 ['fazenda','Fazenda',[['equipe','tarefas','Tarefas'],['equipe','funcionarios','Funcionários'],['estoque','itens','Estoque']]]];
function pvIc(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(PV_IC[k]||'')+'</svg>'}
function pvOn(it){try{return menuOn(it[0],it[1],it[3]||null)}catch(e){return false}}
function pvSecAtual(){for(var i=0;i<PV_SEC.length;i++)if(PV_SEC[i][2].some(pvOn))return PV_SEC[i][0];
 if(route==='rebanho'&&/compras|vendas|simulador/.test(sub.rebanho||''))return'comercial';if(route==='rebanho')return'rebanho';if(route==='financeiro'||route==='plano')return'financeiro';if(route==='equipe'||route==='estoque')return'fazenda';return'painel'}
function pvAttrs(it){var x=it[3]||{};return ' data-act="menu" data-r="'+it[0]+'" data-s="'+it[1]+'"'+(x.pa?' data-pa="'+x.pa+'"':'')+(x.fa?' data-fa="'+x.fa+'"':'')}
function pvSecLinks(cls,icon){var at=pvSecAtual();return PV_SEC.map(function(s){var on=s[0]===at,first=s[2][0];
 var nm=icon?({comercial:'Comercial',financeiro:'Finanças'}[s[0]]||s[1]):s[1];return '<a href="#'+first[0]+'" class="'+cls+(on?' on':'')+'"'+pvAttrs(first)+(on?' aria-current="page"':'')+'>'+(icon?pvIc(s[0]):'')+'<span>'+nm+'</span></a>'}).join('')}
function sideMenu(){return''}
function navHtml(side){if(side)return'';return pvSecLinks('pv-bt',true)}
function pvTopo(){var t=document.querySelector('.top');if(!t)return;var n=document.getElementById('pvTabs');
 if(!n){n=document.createElement('nav');n.id='pvTabs';n.setAttribute('aria-label','Seções');var h=t.querySelector('h1');h.after(n)}
 n.innerHTML=pvSecLinks('pv-tab',false);
 var v=document.getElementById('pvVq');if(!v&&typeof canWrite!=='undefined'&&canWrite){v=document.createElement('a');v.id='pvVq';v.href='#vaqueiro';v.setAttribute('data-act','abrirVq');v.innerHTML=pvIc('vq')+'<span>Modo vaqueiro</span>';var st=document.getElementById('status');st.parentNode.insertBefore(v,st)}
 var s=document.getElementById('pvSub');if(!s){s=document.createElement('nav');s.id='pvSub';s.setAttribute('aria-label','Páginas');var l=document.querySelector('.layout');l.parentNode.insertBefore(s,l)}
 var at=pvSecAtual(),sec=PV_SEC.filter(function(x){return x[0]===at})[0];
 s.innerHTML='<div class="pv-subin">'+sec[2].map(function(it){var on=pvOn(it);return '<a href="#'+it[0]+'" class="pv-st'+(on?' on':'')+'"'+pvAttrs(it)+(on?' aria-current="page"':'')+'>'+it[2]+'</a>'}).join('')+'</div>';
 var a=s.querySelector('.on');if(a&&a.scrollIntoView&&innerWidth<900){try{s.querySelector('.pv-subin').scrollLeft=a.offsetLeft-16}catch(e){}}
 var b=document.getElementById('fbAcc');if(b&&!b.dataset.pv){b.dataset.pv=1;b.innerHTML=pvIc('conta')}}
(function(){var r1=render;render=function(){var x=r1.apply(this,arguments);try{pvTopo()}catch(e){}return x};try{pvTopo()}catch(e){}})();
setInterval(function(){var b=document.getElementById('fbAcc');if(b&&!b.dataset.pv){b.dataset.pv=1;b.innerHTML=pvIc('conta')}},1500);
