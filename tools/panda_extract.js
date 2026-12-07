const items=[];const seen={};let pages=0;
function matchArr(h,s){let d=0,inS=false,esc=false;for(let i=s;i<h.length;i++){const c=h[i];if(inS){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inS=false;continue}
 if(c==='"')inS=true;else if(c==='['||c==='{')d++;else if(c===']'||c==='}'){d--;if(d===0)return i+1}}return -1}
for(let p=1;p<=15;p++){
 const r=await fetch('/ar/plp?collection=discounted&page='+p);
 let h=await r.text();
 h=h.split('\\"').join('"');
 let idx=0;let c=0;
 while(true){
  const k=h.indexOf('"varieties":[',idx);if(k<0)break;
  const s=k+12;const e=matchArr(h,s);if(e<0)break;
  idx=e;
  let arr;try{arr=JSON.parse(h.slice(s,e))}catch(x){continue}
  const before=h.slice(Math.max(0,k-700),k);
  const cm=before.match(/"category":\{[^}]*?"name":"([^"]*)"/);
  const bm=before.match(/"brand":\{[^}]*?"name":"([^"]*)"/);
  const nm=before.match(/"name":"([^"]*)","filter"/);
  arr.forEach(function(v){c++;if(seen[v.id])return;seen[v.id]=1;
   items.push({cat:cm?cm[1]:'',brand:bm?bm[1]:'',id:v.id,price:+v.price,was:+v.undiscounted_price||null,size:v.size,unit:v.unit,barcode:v.barcode,name:nm?nm[1]:v.description,multi:arr.length,avail:v.availability,label:v.discount_label,show:v.show_discount})});
 }
 pages++;
 await new Promise(function(r){setTimeout(r,400)});
}
return items;
