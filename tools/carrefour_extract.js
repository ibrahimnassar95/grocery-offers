for(let i=0;i<8;i++){window.scrollTo(0,document.body.scrollHeight);await new Promise(function(r){setTimeout(r,1000)})}
const out={};
Array.from(document.querySelectorAll('a[href*="/p/"]')).forEach(function(a){
 if(!a.innerText.trim())return;
 const id=(a.href.match(/\/p\/(\d+)/)||[])[1];if(!id||out[id])return;
 const card=a.parentElement;
 out[id]={id:id,name:a.innerText.trim(),url:a.href.split('?')[0],txt:card.innerText.replace(/Previous slide|Next slide/g,'').split('\n').map(function(s){return s.trim()}).filter(Boolean)};
});
return Object.values(out);
