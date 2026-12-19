'use strict';
const $ = selector => document.querySelector(selector);
const catalog = atlas.items;
const scales = {a:['局部相互作用','Local interactions'],c:['单链','Single chain'],n:['链间与纳米结构','Interchain & nano'],x:['介观形貌','Mesoscale'],mx:['多尺度','Multiscale']};
const props = {m:['力学','Mechanics'],t:['热学','Thermal'],i:['传输','Transport'],e:['电学','Electrical'],o:['光学','Optics'],s:['溶液与相容性','Solution & miscibility']};
const category = $('#category'), search = $('#query'), scale = $('#scale'), prop = $('#prop');
const dlg = $('dialog'), num = n => String(n).padStart(2,'0');
const icon = id => '<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
const fragment = () => Number(location.hash.match(/^#s([1-9]|1[0-3])$/)?.[1] || 0);
let lang=0, selected=fragment(), shown=[], current=0;
try { lang=Number(localStorage.getItem('atlas-language')==='en'); } catch {}
const tr=(zh,en)=>lang?en:zh;
const title = id => id ? atlas.topics[id-1][lang] : tr('全部结构','All structures');
const normalize = value => value.toLowerCase().normalize('NFKC').replace(/[–—−_·.,/\s-]+/g,'');
const fields = catalog.map(item => normalize([...item.name,...item.note,...atlas.topics[item.topic-1],item.aliases,num(item.id)].join('|')));
function options(el,choices,label) {
  const prior=el.value;
  el.setAttribute('aria-label',label);
  el.replaceChildren(new Option(label,''));
  for (const [key,text] of Object.entries(choices)) el.add(new Option(text[lang],key));
  el.value=prior;
}
function controls(){
  document.documentElement.lang=lang?'en':'zh-CN';
  document.title=tr('聚合物结构图集','Polymer Microstructures')+' · Polymer Atlas';
  $('#brand').title=tr('返回全部结构','Show all structures');
  $('#topics').textContent=tr('主题目录','Topics');
  $('#lang').textContent=tr('English','中文');
  search.placeholder=tr('搜索名称、编号或关键词…','Search by name, number or keyword…');
  search.setAttribute('aria-label',search.placeholder);
  options(scale,scales,tr('全部尺度','All scales'));
  options(prop,props,tr('相关性质','Properties'));
  options(category,Object.fromEntries(atlas.topics.map((t,i)=>[i+1,t])),tr('全部主题','All topics'));
  category.value=selected||'';
  $('nav').innerHTML=Array.from({length:atlas.topics.length+1},(_,i)=>
    '<a href="#'+(i?'s'+i:'all')+'" data-topic="'+i+'">'+(i?'<i>'+num(i)+'</i>':'<svg class="ic" viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>')+
    title(i)+(i>=11?'<small>'+tr('新增','NEW')+'</small>':'')+'</a>').join('');
  $('#clear').textContent=tr('重置','Reset');
  $('#close').setAttribute('aria-label',tr('关闭','Close'));
  $('#prev span').textContent=tr('上一张','Previous');
  $('#next span').textContent=tr('下一张','Next');
  $('footer').textContent=tr('聚合物结构图集 · 13 个主题 · 64 张图。示意图未按统一比例绘制，性质标签仅供检索。图中英文标注保留原样。','Polymer Atlas · 13 topics · 64 figures. Schematics use different scales. Property tags are for discovery, not measured data.');
}
function render(){
  for (const a of document.querySelectorAll('nav a')) {
    if (+a.dataset.topic===selected) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  for (const sel of [category,scale,prop]) sel.classList.toggle('active',!!sel.value);
  const words=search.value.trim().split(/\s+/).map(normalize);
  shown=catalog.filter((it,i)=>(!selected||it.topic===selected)&&(!scale.value||it.scale===scale.value)
    &&it.prop.includes(prop.value)&&words.every(w=>/^#?\d{1,2}$/.test(w)?it.id===Number(w.replace('#','')):fields[i].includes(w)));
  $('h1').textContent=title(selected);
  $('#count').textContent=shown.length+tr(' 张',shown.length===1?' figure':' figures');
  $('#clear').hidden=!(search.value||scale.value||prop.value||selected);
  $('#cards').innerHTML=shown.map((it,i)=>{
    const dl=tr('下载','Download')+' '+it.name[lang]+' PNG';
    return `<article>
      <button class="open" data-index="${i}" aria-label="${tr('放大','View')} ${it.name[lang]}" aria-haspopup="dialog">
        <span class="thumb"><img loading="${i<4?'eager':'lazy'}" src="previews/${it.id}.webp" alt="${it.name[lang]}"><span class="expand">${icon('zoom')}</span></span>
        <span class="meta"><span class="kicker">${num(it.id)}　${title(it.topic)}</span>
        <b>${it.name[lang]}</b><small>${it.name[1-lang]}</small></span>
      </button>
      <a class="save" href="${it.image}" download title="${dl}" aria-label="${dl}">${icon('down')}</a>
    </article>`;
  }).join('')||'<p class="empty">'+tr('没有匹配的结构。请更换关键词或重置筛选。','No matches. Try a different keyword or reset the filters.')+'</p>';
}
function filter(){
  render(); window.scrollTo(0,0);
}
function selectTopic(id,update=true){
  selected=id;
  category.value=id||'';
  if(update){
    const hash=id?'#s'+id:'#all';
    if(hash!==location.hash)location.hash=hash;
  }
  filter();
}
function reset(){
  search.value=prop.value=scale.value='';
  selectTopic(0);
}
function display(index){
  current=(index+shown.length)%shown.length;
  const it=shown[current];
  const img=$('#full');
  img.alt=it.name[lang];img.src=it.image;
  $('#position').textContent=(current+1)+' / '+shown.length;
  $('#topic').textContent=num(it.id)+'　'+title(it.topic);
  $('#name').textContent=it.name[lang];
  $('#other').textContent=it.name[1-lang];
  $('#note').textContent=it.note[lang];
  $('#keywords').innerHTML=[scales[it.scale][lang],...Array.from(it.prop,p=>props[p][lang])].map(label=>'<span>'+label+'</span>').join('');
  const file=(path,type)=>'<a download href="'+path+'">'+icon('down')+tr('下载 ','Download ')+type+'</a>';
  $('#files').innerHTML=file(it.image,'PNG')+(it.svg?file(it.svg,'SVG'):'');
  const kind=it.svg?tr('结构图','Structural diagram'):it.id>=57&&it.id<=61?tr('几何模型','Geometric model'):tr('AI 概念示意图','AI-generated illustration');
  $('#provenance').textContent=it.size.join(' × ')+' px · '+kind;
  $('.step').hidden=shown.length===1;
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=0;
}
$('#brand').onclick=e=>{e.preventDefault();reset()};
$('nav').onclick=e=>{
  const a=e.target.closest('a');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();
  if(+a.dataset.topic===0)reset();else selectTopic(+a.dataset.topic);
};
category.onchange=()=>selectTopic(+category.value);
window.onhashchange=()=>{if(fragment()!==selected){dlg.close();selectTopic(fragment(),false)}};
$('#clear').onclick=reset;
search.oninput=filter;
scale.onchange=prop.onchange=filter;
$('#lang').onclick=()=>{
  lang=1-lang;
  try {localStorage.setItem('atlas-language',lang?'en':'zh');} catch {}
  controls();render();
};
$('#cards').onclick=e=>{
  const btn=e.target.closest('.open');
  if(btn)display(+btn.dataset.index);
};
$('#prev').onclick=()=>display(current-1);
$('#next').onclick=()=>display(current+1);
$('#close').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
dlg.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();display(current+(e.key==='ArrowRight'?1:-1));
  }
};
let touch;
$('#full').ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
$('#full').ontouchend=e=>{
  if(!touch||e.touches.length)return;
  const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*1.7)display(current+(x>0?-1:1));
  touch=null;
};
controls();
render();
