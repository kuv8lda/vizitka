/* Browser-only port of pinned khlebny_bot/cart.py, ui.py and checkout snapshot rules. */
'use strict';
(function(){
 const src=globalThis.KhlebnySource || require('./source-data.js'), L=src.limits, T=src.texts;
 const byId=new Map(src.catalog.map(x=>[String(x.id),Object.freeze({...x})]));
 const fmt=(template,args={})=>template.replace(/\{([a-z]+)\}/g,(_,k)=>String(args[k]??''));
 const rub=cents=>{const r=Math.floor(cents/100),k=cents%100;return String(r).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(k?','+String(k).padStart(2,'0'):'')+' '+T.CURRENCY;};
 const pageSlice=(items,page,size)=>{const pages=Math.max(1,Math.ceil(items.length/size));page=Math.max(0,Math.min(Number.isInteger(page)?page:0,pages-1));return {items:items.slice(page*size,(page+1)*size),page,pages};};
 const add=(cart,id)=>{id=String(id);if(!byId.has(id)||(cart.get(id)||0)>=L.maxQty)return false;cart.set(id,(cart.get(id)||0)+1);return true;};
 const setQty=(cart,id,qty)=>{id=String(id);if(!cart.has(id)||!Number.isInteger(qty)||qty<L.minQty||qty>L.maxQty)return false;cart.set(id,qty);return true;};
 const remove=(cart,id)=>cart.delete(String(id));
 const snapshot=cart=>[...cart].filter(([id])=>byId.has(id)).map(([id,qty])=>({...byId.get(id),qty}));
 const total=items=>items.reduce((sum,x)=>sum+x.price_cents*x.qty,0);
 const count=cart=>[...cart.values()].reduce((s,n)=>s+n,0);
 const line=x=>fmt(T.CART_LINE,{name:x.name,qty:x.qty,sum:rub(x.price_cents*x.qty)});
 const menu=page=>{const p=pageSlice(src.catalog,page,L.menuPage);return {...p,text:T.MENU_TITLE+'\n'+fmt(T.PAGE,{page:p.page+1,pages:p.pages})};};
 const cartView=(cart,page=0)=>{const all=snapshot(cart),p=pageSlice(all,page,L.cartPage);const title=T.CART_TITLE+(p.pages>1?' · '+fmt(T.PAGE,{page:p.page+1,pages:p.pages}):'');return {...p,text:all.length?[title,...p.items.map(line),fmt(T.CART_TOTAL,{total:rub(total(all))})].join('\n'):T.CART_EMPTY,total:total(all)};};
 const oneLine=text=>text.trim().split(/\s+/u).join(' ');
 const validText=(text,max)=>typeof text==='string'&&[...text.trim()].length>=1&&[...text.trim()].length<=max;
 const confirmText=(items,name,comment)=>[T.CHECKOUT_CONFIRM_TITLE,fmt(T.CHECKOUT_NAME_LINE,{name:oneLine(name)})+' · '+fmt(T.CART_TOTAL,{total:rub(total(items))}),fmt(T.CHECKOUT_COMMENT_LINE,{comment:oneLine(comment)||T.NO_COMMENT}),T.DEMO_NOTE].join('\n');
 const canOrder=(timestamps,now)=>timestamps.filter(t=>now-t<3600000).length<L.orderHour;
 const D={src,L,T,byId,fmt,rub,pageSlice,add,setQty,remove,snapshot,total,count,line,menu,cartView,oneLine,validText,confirmText,canOrder};globalThis.KhlebnyDomain=D;if(typeof module!=='undefined')module.exports=D;
})();
