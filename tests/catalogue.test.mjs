import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { findProducts, createTools } from '../src/catalogue-tools.mjs';

const feed = JSON.parse(await readFile(new URL('../fixtures/catalogue.json', import.meta.url),'utf8'));
const tools = createTools(async () => feed);
test('declares exactly three read-only tools', async () => {
  assert.deepEqual((await tools.listTools()).map(t=>t.name), ['search_products','get_product','list_collections']);
});
test('16-inch fit is evidence-based; 13-inch or unknown fit excluded', () => {
  const r=findProducts(feed.products,{query:'backpack',laptop_inches:16});
  assert.equal(r.matching_products,2);
  assert.deepEqual(r.results.map(p=>p.handle),['atlas-18','ridge-20']);
});
test('price and color filters', () => {
  const r=findProducts(feed.products,{query:'backpack',color:'black',max_price:250});
  assert.deepEqual(r.results.map(p=>p.handle),['ridge-20']);
});
test('no unsupported 17-inch fit', () => {
  assert.equal(findProducts(feed.products,{query:'backpack',laptop_inches:17}).matching_products,0);
});
test('no products claim to be available for purchase', () => {
  assert.equal(findProducts(feed.products,{available_only:true}).matching_products,0);
  assert.ok(feed.products.every(x=>x.forSale===false&&x.available===false));
});
test('detail lookup preserves exact reference price and variants', async()=>{
  const p=JSON.parse(await tools.callTool('get_product',{handle:'atlas-18'}));
  assert.equal(p.currency,'USD'); assert.equal(p.price,189);
  assert.equal(p.variants[0].price,189); assert.equal(p.url,'/products/atlas-18');
});
test('unknown product does not fabricate an answer',async()=>{
  const p=JSON.parse(await tools.callTool('get_product',{handle:'not-real'}));
  assert.ok(p.error);
});
test('category counts and rejection of write tools',async()=>{
  const p=JSON.parse(await tools.callTool('list_collections'));
  assert.deepEqual(p.collections,[{name:'Bags',products:4},{name:'Luggage',products:1}]);
  await assert.rejects(()=>tools.callTool('add_to_cart',{}),/Unknown shopping tool/);
});
