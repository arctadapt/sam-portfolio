const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/js/script.js','utf8');
const segment=source.slice(source.indexOf('// Detail proyek:'),source.indexOf('// Kemiringan halus'));
assert(segment.length>1000);
class Fake{
 constructor(dataset={}){this.dataset=dataset;this.hidden=false;this.disabled=false;this.textContent='';this.attrs={};this.handlers={};this.inert=false;const c=new Set();this.classList={add:(...xs)=>xs.forEach(x=>c.add(x)),contains:x=>c.has(x),toggle:(x,v)=>{if(v===undefined)v=!c.has(x);v?c.add(x):c.delete(x);return v}};}
 setAttribute(k,v){this.attrs[k]=String(v)} getAttribute(k){return this.attrs[k]}
 addEventListener(k,fn){this.handlers[k]=fn} click(){if(!this.disabled)this.handlers.click?.()}
 focus(){doc.activeElement=this} contains(e){return e===this||e===prev||e===next}
 getBoundingClientRect(){return {top:100}} scrollIntoView(){}
}
const doc={activeElement:null};
const cards=Array.from({length:10},(_,i)=>{const c=new Fake({category:i<4?'work':'personal'});c.button=new Fake();c.detail=new Fake();return c});
const compact=new Fake();compact.matches=false;
const toolbar=new Fake(),nav=new Fake(),grid=new Fake(),previous=new Fake(),prev=previous,next=new Fake();
const result=new Fake(),pageNum=new Fake(),stat=new Fake(),log=new Fake();
const filters=['all','work','personal'].map(projectFilter=>new Fake({projectFilter}));
const elements={'#project-grid':grid,'#project-toolbar':toolbar,'#project-pages':nav,'#project-result':result,'#project-page-number':pageNum,'#project-prev':prev,'#project-next':next,'#project-count':stat,'#term-project-count':log};
const $=(s,r)=>s==='.card-h'?r.button:s==='.more'?r.detail:elements[s];
const $$=(s,r)=>s==='#project-grid > .card'?cards:s==='[data-project-filter]'?filters:[];
vm.runInNewContext(segment,{document:doc,$,$$,matchMedia:()=>compact,reduce:true,onScroll:()=>{},WeakMap,Set,Math,String});
const visible=()=>cards.filter(c=>!c.hidden);
assert.equal(visible().length,4);assert.equal(result.textContent,'Menampilkan 1–4 dari 10 proyek');
assert.equal(prev.disabled,true);next.click();assert.equal(result.textContent,'Menampilkan 5–8 dari 10 proyek');
next.click();assert.equal(visible().length,2);assert.equal(next.disabled,true);assert.equal(result.textContent,'Menampilkan 9–10 dari 10 proyek');
filters[2].click();assert.equal(visible().length,4);assert(visible().every(c=>c.dataset.category==='personal'));assert.equal(filters[2].getAttribute('aria-pressed'),'true');
const card=visible()[0];card.button.click();assert.equal(card.detail.inert,false);assert.equal(card.button.getAttribute('aria-expanded'),'true');card.button.click();assert.equal(card.detail.inert,true);
filters[1].click();assert.equal(visible().length,4);assert.equal(nav.hidden,true);
compact.matches=true;compact.handlers.change();assert.equal(visible().length,2);assert.equal(nav.hidden,false);next.click();assert.equal(result.textContent,'Menampilkan 3–4 dari 4 proyek');
filters[0].click();assert.equal(visible().length,2);assert.equal(result.textContent,'Menampilkan 1–2 dari 10 proyek');
assert.equal(stat.dataset.n,'10');assert.equal(log.textContent,'10');
console.log('PASS project-state tests: 10 items, desktop/mobile sizes, all pages, filter categories, expansion, inert state, aria-pressed.');
