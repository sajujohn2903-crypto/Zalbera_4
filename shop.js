/* Zalbera x Shopify (headless)
   Reads live prices and stock from the Shopify Storefront API and sends the bag to Shopify's checkout.
   The public storefront token is meant to be used in the browser: it can only read products and create carts. */
(function(){
  const SHOP={domain:'yfacbg-kg.myshopify.com', token:'06ac51e00c5418a571eba652f274babc', version:'2026-10'};
  const API=`https://${SHOP.domain}/api/${SHOP.version}/graphql.json`;
  const KEY='zal-shop-v1', TTL=5*60*1000;
  let data=null, waiting=[];

  async function gql(query,variables){
    const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Storefront-Access-Token':SHOP.token},body:JSON.stringify({query,variables})});
    if(!r.ok) throw new Error('Shopify responded '+r.status);
    const j=await r.json(); if(j.errors&&j.errors.length) throw new Error(j.errors[0].message); return j.data;
  }

  const Q=`{ products(first:50){ nodes{ handle title availableForSale
    variants(first:5){ nodes{ id title availableForSale price{amount currencyCode} compareAtPrice{amount} } } } } }`;

  function shape(nodes){
    const out={};
    nodes.forEach(p=>{const v=p.variants.nodes[0]; if(!v) return;
      out[p.handle]={title:p.title, variant:v.id, available:!!(p.availableForSale&&v.availableForSale),
        price:+v.price.amount, was:v.compareAtPrice?+v.compareAtPrice.amount:0, currency:v.price.currencyCode}});
    return out;
  }

  function ready(){waiting.splice(0).forEach(f=>{try{f(data)}catch(e){console.warn(e)}})}

  /* cached for a few minutes so moving between pages feels instant */
  try{const c=JSON.parse(sessionStorage.getItem(KEY)||'null'); if(c&&Date.now()-c.t<TTL){data=c.d}}catch(_){}

  const load=gql(Q).then(d=>{data=shape(d.products.nodes);try{sessionStorage.setItem(KEY,JSON.stringify({t:Date.now(),d:data}))}catch(_){}
    document.documentElement.dataset.shop='live'; ready(); return data})
    .catch(e=>{console.warn('[Zalbera] Shopify not reachable:',e.message); document.documentElement.dataset.shop='offline'; if(data) ready(); return data});
  if(data) setTimeout(ready,0);

  window.ZShop={
    get:id=>data&&data[id]||null,
    onReady:f=>{ if(data) setTimeout(()=>f(data),0); waiting.push(f) },
    money:(n,cur)=>(cur||(data&&Object.values(data)[0]||{}).currency||'AED')+' '+(Math.round(n*100)/100).toLocaleString('en',{minimumFractionDigits:n%1?2:0}),
    /* lines: [{id, qty}] → opens Shopify checkout. Returns an error message if it can't. */
    async checkout(lines){
      await load;
      if(!data) return 'Checkout can’t reach the store right now. Please try again in a moment.';
      const missing=lines.filter(l=>!data[l.id]).map(l=>l.id);
      if(missing.length) return 'One of these fragrances isn’t available online yet. Please remove it and try again.';
      const sold=lines.filter(l=>!data[l.id].available);
      if(sold.length) return data[sold[0].id].title+' is sold out right now. Please remove it to continue.';
      try{
        const d=await gql(`mutation($input:CartInput!){ cartCreate(input:$input){ cart{ checkoutUrl } userErrors{ message } } }`,
          {input:{lines:lines.map(l=>({merchandiseId:data[l.id].variant, quantity:Math.max(1,Math.min(9,l.qty|0))}))}});
        const res=d.cartCreate; if(res.userErrors&&res.userErrors.length) return res.userErrors[0].message;
        location.href=res.cart.checkoutUrl; return null;
      }catch(e){ console.warn(e); return 'Checkout can’t reach the store right now. Please try again in a moment.' }
    }
  };
})();
