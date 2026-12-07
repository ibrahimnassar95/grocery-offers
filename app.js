(function(){
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>(+n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const AR='٠١٢٣٤٥٦٧٨٩';
const norm=s=>String(s||'').replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ًٌٍَُِّْـ]/g,'').toLowerCase();
let D=null,view='offers',st={q:'',store:'all',cat:'all',sort:'pct',limit:40};
function dstr(iso){if(!iso)return '';const d=new Date(iso+(iso.length<=10?'T00:00:00+03:00':''));return d.toLocaleDateString('ar-SA-u-nu-latn-ca-gregory',{day:'numeric',month:'long',year:'numeric'})}
function dtime(iso){const d=new Date(iso);return d.toLocaleDateString('ar-SA-u-nu-latn-ca-gregory',{day:'numeric',month:'long',year:'numeric'})+' - '+d.toLocaleTimeString('ar-SA-u-nu-latn',{hour:'2-digit',minute:'2-digit'})}
function ageDays(){return Math.floor((Date.now()-new Date(D.meta.updated).getTime())/864e5)}
function header(){
  const a=ageDays();
  const old=a>=7?`<small style="color:var(--red)">⚠️ البيانات قديمة (${a} يوم). العروض قد تكون انتهت.</small>`:(a>=3?`<small style="color:var(--gold)">مرّ ${a} أيام على التحديث، تأكد من الأسعار في المتجر.</small>`:'<small>الأسعار من صفحات العروض الرسمية للمتاجر، وليست لحظية.</small>');
  const c={};D.offers.forEach(o=>c[o.store]=(c[o.store]||0)+1);
  return `<div class="top"><h1>أرخصها 🛒</h1></div>
  <div class="upd"><div style="font-size:22px">🗓️</div><div><b>آخر تحديث: ${dtime(D.meta.updated)}</b>${old}</div></div>
  <div class="stats">${Object.keys(D.meta.stores).map(k=>`<div class="stat">${esc(D.meta.stores[k].name)}<b>${c[k]||0} عرض</b></div>`).join('')}</div>`;
}
function endTxt(o){
  const s=D.meta.stores[o.store];
  const e=o.end||(s.valid_to);
  if(!e)return '<span>تاريخ الانتهاء غير معلن</span>';
  const ended=new Date(e+'T23:59:59+03:00')<new Date();
  return ended?`<span style="color:var(--red)">انتهى ${dstr(e)}</span>`:`<span>ينتهي ${dstr(e)}</span>`;
}
function card(o,extra){
  const s=D.meta.stores[o.store];
  const tag=o.url?'a':'div';const href=o.url?` href="${esc(o.url)}" target="_blank" rel="noopener"`:'';
  return `<${tag} class="o"${href}><div class="nm"><div class="t">${esc(o.name)}</div>
  <div class="m"><span class="st ${o.store}">${esc(s.name)}</span>${endTxt(o)}${o.promo?`<span class="promo">${esc(o.promo)}</span>`:''}</div></div>
  <div class="pr"><div class="n">${fmt(o.price)} <small>ر.س</small></div>${o.was?`<div class="w">${fmt(o.was)}</div>`:''}${o.pct?`<div class="p">-${o.pct}%</div>`:''}</div></${tag}>`;
}
function filtered(){
  const q=norm(st.q).trim();const w=q?q.split(/\s+/):[];
  let r=D.offers.filter(o=>(st.store==='all'||o.store===st.store)&&(st.cat==='all'||o.cat===st.cat)&&(!w.length||w.every(x=>norm(o.name+' '+(o.name_en||'')).includes(x))));
  const by={pct:(a,b)=>(b.pct||0)-(a.pct||0),low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price};
  return r.sort(by[st.sort]);
}
function vOffers(){
  const r=filtered();
  $('#app').innerHTML=header()+`<input type="search" id="q" placeholder="ابحث: سكر، أرز، بيض، حليب..." value="${esc(st.q)}" autocomplete="off">
  <div class="chips" id="cs"><button class="chip ${st.store==='all'?'on':''}" data-s="all">كل المتاجر</button>${Object.keys(D.meta.stores).map(k=>`<button class="chip ${st.store===k?'on':''}" data-s="${k}">${esc(D.meta.stores[k].name)}</button>`).join('')}</div>
  <div class="chips" id="cc"><button class="chip ${st.cat==='all'?'on':''}" data-c="all">كل الأقسام</button>${Object.keys(D.meta.cats).map(k=>`<button class="chip ${st.cat===k?'on':''}" data-c="${k}">${esc(D.meta.cats[k])}</button>`).join('')}</div>
  <div class="row2"><span>${r.length} عرض</span><span style="flex:1"></span>ترتيب: <select id="so"><option value="pct" ${st.sort==='pct'?'selected':''}>أكبر خصم</option><option value="low" ${st.sort==='low'?'selected':''}>الأرخص سعراً</option><option value="high" ${st.sort==='high'?'selected':''}>الأعلى سعراً</option></select></div>
  <div id="list">${r.length?r.slice(0,st.limit).map(card).join(''):'<div class="empty">ما فيه عروض مطابقة.<br>جرب كلمة ثانية أو متجر ثاني.</div>'}</div>
  ${r.length>st.limit?`<button class="more" id="mr">عرض المزيد (${r.length-st.limit})</button>`:''}`;
  const qi=$('#q');qi.oninput=e=>{st.q=e.target.value;st.limit=40;const pos=e.target.selectionStart;vOffers();const n=$('#q');n.focus();n.setSelectionRange(pos,pos)};
  $('#cs').onclick=e=>{const b=e.target.closest('[data-s]');if(b){st.store=b.dataset.s;st.limit=40;vOffers()}};
  $('#cc').onclick=e=>{const b=e.target.closest('[data-c]');if(b){st.cat=b.dataset.c;st.limit=40;vOffers()}};
  $('#so').onchange=e=>{st.sort=e.target.value;vOffers()};
  const m=$('#mr');if(m)m.onclick=()=>{st.limit+=40;const y=scrollY;vOffers();scrollTo(0,y)};
}
function vCmp(){
  const O={};D.offers.forEach(o=>O[o.id]=o);
  const gs=D.groups.map(g=>({g,items:g.ids.map(i=>O[i]).sort((a,b)=>a.price-b.price)})).sort((a,b)=>b.items.length-a.items.length);
  $('#app').innerHTML=header()+`<div class="note">نفس المنتج أو منتجات متشابهة بنفس الحجم، مرتبة من الأرخص. الأخضر هو الأرخص. اقرأ اسم المنتج لأن العلامات التجارية قد تختلف.</div>`+
  (gs.length?gs.map(({g,items})=>{
    const lo=items[0].price,hi=items[items.length-1].price;const stores=new Set(items.map(x=>x.store)).size;
    const cheapestByStore={};items.forEach(x=>{if(!(x.store in cheapestByStore))cheapestByStore[x.store]=x});
    const best=items[0];
    return `<div class="g"><h3><span>${esc(g.label)}</span><small>${items.length} عروض في ${stores} متاجر</small></h3>
    ${items.map((x,i)=>`<div class="gi ${i===0?'best':''}"><div class="nm"><span class="st ${x.store}">${esc(D.meta.stores[x.store].name)}</span>${i===0?'<span class="best-tag">الأرخص</span>':''}<div style="margin-top:4px">${esc(x.name)}</div></div><div class="pr"><div class="n">${fmt(x.price)} <small>ر.س</small></div>${x.was?`<div class="w">${fmt(x.was)}</div>`:''}</div></div>`).join('')}
    ${hi>lo?`<div class="save">الفرق بين الأرخص والأغلى: ${fmt(hi-lo)} ر.س (${Math.round((1-lo/hi)*100)}%)</div>`:''}</div>`}).join(''):'<div class="empty">لا توجد مقارنات في هذا التحديث.</div>')+
  `<div class="note">المقارنة تعمل فقط على المنتجات التي ظهرت في عروض أكثر من متجر في نفس التحديث. ليست مقارنة لكل أسعار السوق.</div>`;
}
function vAbout(){
  const S=D.meta.stores;
  $('#app').innerHTML=`<div class="top"><h1>عن التطبيق</h1></div>
  <div class="card"><h3>ما هو؟</h3><p>يجمع التطبيق العروض المنشورة على الصفحات الرسمية للمتاجر ويعرضها في مكان واحد، ويقارن الأسعار للمنتجات المتشابهة. غير مرتبط بأي متجر وليس تطبيقاً رسمياً لأي منها.</p></div>
  <div class="card"><h3>المصادر</h3><ul style="padding-inline-start:18px;margin:0">${Object.keys(S).map(k=>`<li><b>${esc(S[k].name)}</b>: ${esc(S[k].note||'')}<br><a href="${esc(S[k].src)}" target="_blank" rel="noopener">${esc(S[k].src.replace(/^https?:\/\//,''))}</a></li>`).join('')}</ul></div>
  <div class="card"><h3>مهم تعرفه</h3><ul style="padding-inline-start:18px;margin:0">
  <li>البيانات تتحدث دورياً وليست لحظية. شوف تاريخ "آخر تحديث" في أعلى الصفحة.</li>
  <li>أسعار بنده ولولو وكارفور من متاجرهم الإلكترونية، وقد تختلف عن أسعار الفروع حسب المدينة والتوفر.</li>
  <li>أسعار العثيم من منشور العروض الأسبوعي (PDF) وتشمل جزءاً منه فقط. تواريخ الانتهاء معلنة في المنشور.</li>
  <li>لا توجد بيانات نستو والدانوب في هذا الإصدار: نستو لا تنشر أسعاراً قابلة للقراءة على موقعها، والدانوب تنشر منشوراً مصوراً لم يُقرأ بعد.</li>
  <li>قبل الشراء تأكد من السعر في المتجر.</li></ul></div>
  <div class="card"><h3>أضف للشاشة الرئيسية</h3><p>من سفاري: زر المشاركة ثم "إضافة إلى الشاشة الرئيسية".</p></div>`;
}
function render(){({offers:vOffers,cmp:vCmp,about:vAbout}[view]||vOffers)()}
$('#nav').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;view=b.dataset.v;document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x===b));render();scrollTo(0,0)};
fetch('data/offers.json?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{D=d;render()}).catch(()=>{$('#app').innerHTML='<div class="empty">تعذر تحميل بيانات العروض.<br>تأكد من الاتصال ثم أعد المحاولة.</div>'});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
