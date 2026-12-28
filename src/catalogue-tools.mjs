const normal = value => String(value ?? '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const words = value => normal(value).split(' ').filter(Boolean);
const asString = value => Array.isArray(value) ? value.join(' ') : String(value ?? '');
const stop = new Set(['a','an','the','for','with','in','of','and','to','my','i','want','need','find','me','under','over','dollars','inch','inches','please','fits','fit','bag','bags','on','is','it','me','do','you']);
const synonyms = { carryon: 'carry', cabin: 'carry', suitcases: 'suitcase', roller: 'suitcase', case: 'suitcase', cases: 'suitcase', rucksack: 'backpack', daypack: 'backpack', shopper: 'tote', duffel: 'weekender', duffle: 'weekender', holdall: 'weekender', colour: 'color' };
const tokenise = value => words(value).filter(x => !stop.has(x)).map(x => synonyms[x] ?? x);
const suitcaseWord = p => /(carry on|check in) luggage$/i.test(p.category ?? '') ? 'suitcase' : '';
function searchText(p) {
  return normal([suitcaseWord(p),p.title,p.family,p.category,p.color,p.colorName,p.material,asString(p.features),p.stay,p.size,p.collection,p.description,p.fits,p.perfectFor,(p.variants || []).map(v => v.title).join(' ')].join(' '));
}
function confirmedLaptopSize(p) {
  const fit = String(p.perfectFor || '') + '. ' + String(p.fits || '');
  const m = fit.match(/(?:laptop|notebook)[^.]{0,40}?(\d+(?:\.\d+)?)[\s-]*(?:inch|inches|["”])/i)
    || fit.match(/(\d+(?:\.\d+)?)[\s-]*(?:inch|inches|["”])[^.]{0,30}(?:laptop|notebook)/i);
  return m ? Number(m[1]) : null;
}
function matchTerm(text, term) {
  const at = ' ' + text; // a term counts from the start of a word
  return at.includes(' ' + term) || (term.length > 3 && at.includes(' ' + term.replace(/s$/, '')));
}
const clean = p => ({handle:p.handle,title:p.title,family:p.family,url:p.url,category:p.category,color:p.color,colorName:p.colorName,price:p.price,available:p.available,features:p.features,fits:p.fits,perfectFor:p.perfectFor,weight:p.weight,stay:p.stay,material:p.material,size:p.size});
export function findProducts(products, args = {}) {
  const tokens = tokenise(String(args.query ?? '').slice(0,160));
  const category = normal(args.category), color = normal(args.color), feature = normal(args.feature);
  const max = Number.isFinite(args.max_price) && args.max_price >= 0 ? args.max_price : Infinity;
  const laptop = Number.isFinite(args.laptop_inches) && args.laptop_inches > 0 ? args.laptop_inches : null;
  const availableOnly = args.available_only === true;
  const results = products.flatMap(p => {
    if (availableOnly && !p.available) return [];
    if (p.price > max) return [];
    if (category && !normal(p.category + ' ' + p.family + ' ' + p.collection).includes(category)) return [];
    if (color && !normal([asString(p.color), p.colorName].join(' ')).includes(color)) return [];
    if (feature && !normal(asString(p.features)).includes(feature)) return [];
    if (laptop !== null && (confirmedLaptopSize(p) === null || confirmedLaptopSize(p) < laptop)) return [];
    const text = searchText(p), title = normal(p.title + ' ' + p.family + ' ' + p.category + ' ' + suitcaseWord(p));
    const matching = tokens.filter(t => matchTerm(text,t));
    if (tokens.length && !matching.length) return [];
    const score = matching.length * 3 + matching.filter(t => matchTerm(title,t)).length * 2;
    return [{p,score}];
  }).sort((a,b)=>b.score-a.score || a.p.price-b.p.price || a.p.title.localeCompare(b.p.title));
  const count = results.length, group = args.distinct_families !== false && !color;
  const seen = new Set();
  const chosen = results.filter(({p}) => {
    const key = group ? p.family : p.handle;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return {matching_products: count, results: chosen.slice(0,Math.min(12,Math.max(1,Number(args.limit)||8))).map(({p})=>clean(p))};
}
const schemas = [
  {name:'search_products',description:'Search the products shown in the Tarrow study. Use explicit filters when known. Use simple product terms, e.g. carry on, trunk, backpack, tote, tag. Returns demo prices, URLs and catalogue evidence. Nothing is for sale, so available is always false; leave available_only out. If no results, relax only optional filters or report no match.',inputSchema:{type:'object',properties:{query:{type:'string'},category:{type:'string'},color:{type:'string'},feature:{type:'string'},max_price:{type:'number'},laptop_inches:{type:'number'},available_only:{type:'boolean'},distinct_families:{type:'boolean'},limit:{type:'number'}}}},
  {name:'get_product',description:'Read full current product details and variants by exact handle returned from search_products. Call before every recommendation to verify the demo price, the colours, the facts and the product URL.',inputSchema:{type:'object',properties:{handle:{type:'string'}},required:['handle']}},
  {name:'list_collections',description:'List catalogue product collections and the number of products shown. These are categories in the shop catalogue, not inventory quantities.',inputSchema:{type:'object',properties:{}}}
];
export function createTools(getCatalogue) {
  return {async listTools(){ return schemas; }, async callTool(name, args = {}) {
    const {currency,products} = await getCatalogue();
    if(name==='search_products') return JSON.stringify({currency,...findProducts(products,args)});
    if(name==='get_product'){
      const p=products.find(x=>x.handle===String(args.handle ?? ''));
      return JSON.stringify(p?{currency,...p}:{error:'No product with that handle in the live catalogue.'});
    }
    if(name==='list_collections'){
      const counts = {};
      for(const p of products) if(p.collection) counts[p.collection]=(counts[p.collection]||0)+1;
      return JSON.stringify({currency,collections:Object.entries(counts).map(([name,availableProducts])=>({name,products:availableProducts}))});
    }
    throw new Error('Unknown shopping tool');
  }};
}
export function catalogReader(endpoint, fetcher=fetch) {
  return async function () {
    const url = new URL(endpoint, location.origin);
    if (url.origin !== location.origin) throw new Error('Invalid catalogue address');
    const response = await fetcher(url.href,{credentials:'same-origin',cache:'no-store',headers:{Accept:'text/html'},signal:AbortSignal.timeout(10000)});
    if (!response.ok) throw new Error('Tarrow catalogue is temporarily unavailable');
    const doc = new DOMParser().parseFromString(await response.text(),'text/html');
    const payload = doc.getElementById('TarrowAiCatalog');
    if (!payload) throw new Error('Catalogue unavailable. Open the store before retrying.');
    const data = JSON.parse(payload.value);
    if(data.version!==1 || !Array.isArray(data.products) || typeof data.currency!=='string') throw new Error('Invalid catalogue response');
    if(data.pages>1) throw new Error('Catalogue is too large for this preview.');
    const products = data.products.filter(p=>p && typeof p.handle==='string' && typeof p.title==='string' && Number.isFinite(p.price) && typeof p.url==='string' && /^\/(?!\/)/.test(p.url));
    return {currency:data.currency,products};
  };
}
