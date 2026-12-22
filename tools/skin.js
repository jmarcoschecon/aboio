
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
  return '<div class="cy-b" style="left:'+P(v).toFixed(2)+'%;width:calc('+(P(v+bw)-P(v)).toFixed(2)+'% - 2px);height:'+Math.max(4,n/mx*100).toFixed(1)+'%;background:'+cor+'" title="'+num(v,1)+' a '+num(v+bw,1)+' @: '+n+' cab."><span class="cy-bn">'+n+'</span></div>'}).join('');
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
var pvAberto={};
function sideMenu(){var nm=(get('config','geral')||{}).nome||'Minha fazenda',at=pvSecAtual();
 return '<button type="button" class="pl-farm" data-act="farm" title="Dados da fazenda"><span><b>'+esc(nm)+'</b><small>Pecuária de corte</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>'+
 '<div class="pl-nav">'+PV_SEC.map(function(sec){var k=sec[0],open=(k in pvAberto)?pvAberto[k]:k===at,cur=k===at;
  return '<div class="pl-g'+(open?' open':'')+(cur?' cur':'')+'" data-k="'+k+'"><button type="button" class="pl-sec" aria-expanded="'+open+'">'+pvIc(k)+'<span>'+sec[1]+'</span><svg class="pl-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>'+
  '<div class="pl-items">'+sec[2].map(function(it){var on=pvOn(it);return '<a href="#'+it[0]+'" class="pl-it'+(on?' on':'')+'"'+pvAttrs(it)+(on?' aria-current="page"':'')+'>'+it[2]+'</a>'}).join('')+'</div></div>'}).join('')+'</div>'+
 (canWrite?'<a href="#vaqueiro" class="pl-vq" data-act="abrirVq">'+pvIc('vq')+'<span>Modo vaqueiro</span></a>':'')}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.pl-sec');if(!b)return;var g=b.parentNode,k=g.getAttribute('data-k'),o=!g.classList.contains('open');pvAberto[k]=o;g.classList.toggle('open',o);b.setAttribute('aria-expanded',o)});
function navHtml(side){if(side)return sideMenu();return pvSecLinks('pv-bt',true)}
function pvTopo(){var t=document.querySelector('.top');if(!t)return;var n=document.getElementById('pvTabs');
 if(!n){n=document.createElement('nav');n.id='pvTabs';n.setAttribute('aria-label','Seções');var h=t.querySelector('h1');h.after(n)}
 n.innerHTML=pvSecLinks('pv-tab',false);
 var v=document.getElementById('pvVq');if(false&&!v&&typeof canWrite!=='undefined'&&canWrite){v=document.createElement('a');v.id='pvVq';v.href='#vaqueiro';v.setAttribute('data-act','abrirVq');v.innerHTML=pvIc('vq')+'<span>Modo vaqueiro</span>';var st=document.getElementById('status');st.parentNode.insertBefore(v,st)}
 var s=document.getElementById('pvSub');if(!s){s=document.createElement('nav');s.id='pvSub';s.setAttribute('aria-label','Páginas');var l=document.querySelector('.layout');l.parentNode.insertBefore(s,l)}
 var at=pvSecAtual(),sec=PV_SEC.filter(function(x){return x[0]===at})[0];
 s.innerHTML='<div class="pv-subin">'+sec[2].map(function(it){var on=pvOn(it);return '<a href="#'+it[0]+'" class="pv-st'+(on?' on':'')+'"'+pvAttrs(it)+(on?' aria-current="page"':'')+'>'+it[2]+'</a>'}).join('')+'</div>';
 var a=s.querySelector('.on');if(a&&a.scrollIntoView&&innerWidth<900){try{s.querySelector('.pv-subin').scrollLeft=a.offsetLeft-16}catch(e){}}
 var b=document.getElementById('fbAcc');if(b&&!b.dataset.pv){b.dataset.pv=1;b.innerHTML=pvIc('conta')}}
(function(){var r1=render;render=function(){var x=r1.apply(this,arguments);try{pvTopo()}catch(e){}return x};try{pvTopo()}catch(e){}})();
setInterval(function(){var b=document.getElementById('fbAcc');if(b&&!b.dataset.pv){b.dataset.pv=1;b.innerHTML=pvIc('conta')}},1500);
