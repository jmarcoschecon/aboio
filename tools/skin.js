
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
