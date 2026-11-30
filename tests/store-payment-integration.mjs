import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomBytes,randomUUID} from 'node:crypto';
import {build} from 'esbuild';
import {Miniflare} from 'miniflare';
import {unzipSync, strFromU8} from 'fflate';
const dir=mkdtempSync(join(tmpdir(),'ogs-payment-'));
await build({entryPoints:['server/store-payment.ts'],outfile:join(dir,'payment.mjs'),bundle:true,platform:'node',format:'esm',define:{'import.meta.env.DEV':'false'}});
const {storePayment,paymentMac}=await import(pathToFileURL(join(dir,'payment.mjs')));
// Published ECPay AIO checksum vector: https://developers.ecpay.com.tw/2902/
assert.equal(await paymentMac({TradeDesc:'促銷方案',PaymentType:'aio',MerchantTradeDate:'2023/03/12 15:30:23',MerchantTradeNo:'ecpay20230312153023',MerchantID:'3002607',ReturnURL:'https://www.ecpay.com.tw/receive.php',ItemName:'Apple iphone 15',TotalAmount:'30000',ChoosePayment:'ALL',EncryptType:'1'},'pwFHCqoQZGmho4w6','EkRm7iFT261dpevs'),'6C51C9E6888DE861FD62FB1DD17029FC742634498FD813DC43D4243B5685B840');
await build({
  entryPoints: ['server/clicker-orders.ts'], outfile: join(dir, 'orders.mjs'), bundle: true,
  platform: 'node', format: 'esm', define: { 'import.meta.env.DEV': 'false' },
  banner: { js: 'import { createRequire as localRequire } from "node:module"; const require = localRequire(import.meta.url);' },
  plugins: [{ name: 'local-wasm', setup({ onResolve, onLoad }) {
    onResolve({ filter: /manifold\.wasm\?module$/ }, () => ({ path: 'wasm', namespace: 'local' }));
    onLoad({ filter: /.*/, namespace: 'local' }, () => ({
      contents: `export default new WebAssembly.Module(Buffer.from("${readFileSync('node_modules/manifold-3d/manifold.wasm').toString('base64')}", "base64"))`,
    }));
  } }],
});
const { clickerOrderApi } = await import(pathToFileURL(join(dir, 'orders.mjs')));
const mf=new Miniflare({modules:true,script:'export default {fetch(){return new Response("test")}}',compatibilityDate:'2026-05-22',d1Databases:['DB'],inspectorPort:0});
try {
const DB=await mf.getD1Database('DB');
await DB.exec('CREATE TABLE catalog (id TEXT, kind TEXT, status TEXT, data TEXT);');
for (const migration of ['0003_cynical_viper','0004_logistics_notifications','0005_unusual_fallen_one','0006_wise_paladin','0008_test_shipment_audit','0009_store_pickup_shipments']) {
  for (const sql of readFileSync('drizzle/' + migration + '.sql', 'utf8').split('--> statement-breakpoint')) {
    if (sql.trim()) await DB.prepare(sql).run();
  }
}
await DB.prepare('INSERT INTO catalog VALUES (?,?,?,?)').bind('keynade-mx','physical','published',JSON.stringify({name:'Keynade MX',price:499,saleStatus:'available'})).run();
const env={DB,OGS_ECPAY_PAYMENT_ENABLED:'true',OGS_ECPAY_PAYMENT_MERCHANT_ID:'9876543',OGS_ECPAY_PAYMENT_HASH_KEY:randomBytes(8).toString('hex'),OGS_ECPAY_PAYMENT_HASH_IV:randomBytes(8).toString('hex'),OGS_STORE_HOME_SHIPPING_FEE:'100'};
const base='https://onegoods.studio';
const request=(path,body,settings=env)=>storePayment(new Request(base+'/api/store-payment/'+path,body?{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify(body)}:undefined),settings);
const config=async settings=>(await request('config',null,settings)).json();
assert.equal((await config(env)).enabled,true);
for(const invalid of [{OGS_ECPAY_PAYMENT_ENABLED:undefined},{OGS_ECPAY_PAYMENT_ENABLED:'false'},{OGS_ECPAY_PAYMENT_ENABLED:'TRUE'},{OGS_ECPAY_PAYMENT_HASH_KEY:undefined},{OGS_STORE_HOME_SHIPPING_FEE:undefined},{OGS_ECPAY_PAYMENT_MERCHANT_ID:'3002607'}]) assert.equal((await config({...env,...invalid})).enabled,false);
assert.equal((await (await storePayment(new Request('http://localhost:5173/api/store-payment/config'),env)).json()).enabled,undefined); // Production bundle rejects local routes.
const payload={requestId:randomUUID(),productId:'keynade-mx',quantity:1,total:599,city:'臺北市',district:'南港區',postalCode:'115',street:'測試路1號',unit:'3樓之2',contact:'測試收件人',phone:'0900000000',email:'test@example.com'};
const customDesign = { style: 'press', text: 'Olivia', font: 'chiron-round', colors: { border: '#f2c879', fill: '#efb39e', ink: '#fffcf5' } };
const customEnv = { ...env, ASSETS: { fetch: async asset => {
  assert.equal(new URL(asset.url).pathname, '/assets/fonts/keyring/ChironGoRoundTC-700B.woff');
  return new Response(readFileSync('public/assets/fonts/keyring/ChironGoRoundTC-700B.woff'));
} } };
const thumbnail = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRXcAAAAASUVORK5CYII=';
const customPayload = { ...payload, requestId: randomUUID(), productId: 'connected-name-clicker', kind: 'custom', design: customDesign, spellingConfirmed: true, thumbnail, total: 430 };
assert.equal((await config(customEnv)).customClickerEnabled, true);
const { sizeMm, ...quote } = await (await request('quote', customPayload, customEnv)).json();
assert.deepEqual(quote, { name: '連字按壓款', quantity: 1, subtotal: 330, shipping: 100, amount: 430 });
assert.equal(sizeMm.length, 2);
assert(sizeMm.every(size => Number.isFinite(size) && size > 0));
for (const changes of [{ spellingConfirmed: false }, { thumbnail: undefined }, { thumbnail: 'data:image/svg+xml;base64,PHN2Zz4=' }]) {
  assert.equal((await request('checkout', { ...customPayload, ...changes }, customEnv)).status, 400);
}
for (const style of ['nameplate', 'keyboard', 'articulated']) {
  assert.equal((await request('quote', { ...customPayload, design: { ...customDesign, style } }, customEnv)).status, 400);
}
assert.equal((await request('quote', { ...customPayload, quantity: 2 }, customEnv)).status, 400);
assert.equal((await request('checkout', { ...customPayload, total: 1 }, customEnv)).status, 409);
const customPayment = await (await request('checkout', customPayload, customEnv)).json();
assert.equal(customPayment.fields.TotalAmount, '430');
const customId = customPayment.fields.CustomField1;
const savedCustom = await DB.prepare('SELECT snapshot, payment_reference FROM store_orders WHERE id=?').bind(customId).first();
const savedSnapshot = JSON.parse(savedCustom.snapshot);
assert.deepEqual(savedSnapshot.design, { ...customDesign, sizeMm, unitPrice: 330 });
assert.equal(savedSnapshot.thumbnail, thumbnail);
assert.equal(savedSnapshot.spellingConfirmed, true);
assert.equal(JSON.parse(savedSnapshot.requestSnapshot).thumbnail, undefined);
assert.equal(savedCustom.payment_reference, null);
assert.deepEqual(await (await request('checkout', customPayload, customEnv)).json(), customPayment);
assert.equal((await request('checkout', { ...customPayload, design: { ...customDesign, text: 'Aurelia' } }, customEnv)).status, 409);

const admin = { email: 'operator@example.com' };
const adminEnv = { ...customEnv, BUCKET: {}, OGS_ADMIN_EMAILS: admin.email };
const download = (id, format, user = admin) => clickerOrderApi(new Request(base + '/api/admin/clicker-orders/' + id + '/' + format), adminEnv, user);
assert.equal((await download(customId, 'preview', null)).status, 401);
assert.equal((await download(customId, 'preview', { email: 'other@example.com' })).status, 403);
const preview = await download(customId, 'preview');
assert.equal(preview.headers.get('Content-Type'), 'image/png');
assert.equal(Buffer.from(await preview.arrayBuffer()).toString('base64'), thumbnail.split(',')[1]);
assert.equal((await download(customId, '3mf')).status, 404);
const { physicalItems } = await (await clickerOrderApi(new Request(base + '/api/admin/clicker-orders?q=' + customId), adminEnv, admin)).json();
assert.equal(physicalItems.length, 1);
assert.equal(physicalItems[0].hasThumbnail, true);
assert.equal(physicalItems[0].thumbnail, undefined);
assert.deepEqual(physicalItems[0].design, savedSnapshot.design);

for (const invalid of [
 {city:'不存在縣'}, {city:'臺北市',district:'板橋區'}, {district:'__proto__'},
 {postalCode:'100'}, {postalCode:'100000'}, {city:'澎湖縣',district:'馬公市',postalCode:'880'},
 {city:'臺東縣',district:'蘭嶼鄉',postalCode:'952'},
 {city:'屏東縣',district:'琉球鄉',postalCode:'929'},
]) assert.equal((await request('checkout',{...payload,...invalid})).status,400);
assert.equal((await request('checkout',{...payload,total:559})).status,409);
assert.equal((await request('checkout',payload,{...env,OGS_ECPAY_PAYMENT_ENABLED:'false'})).status,503);
const checkout=await (await request('checkout',payload)).json();
assert.equal(checkout.action,'https://payment.ecpay.com.tw/Cashier/AioCheckOut/V5');
assert.equal(checkout.fields.TotalAmount,'599');assert.equal(checkout.fields.ChoosePayment,'Credit');
assert.equal(checkout.fields.ReturnURL,base+'/api/store-payment/notify');
assert.equal(checkout.fields.CheckMacValue,await paymentMac(checkout.fields,env.OGS_ECPAY_PAYMENT_HASH_KEY,env.OGS_ECPAY_PAYMENT_HASH_IV));
assert.equal((await (await request('checkout',payload)).json()).fields.MerchantTradeNo,checkout.fields.MerchantTradeNo);
assert.equal((await request('checkout',{...payload,unit:'4樓'})).status,409);
const orderId=checkout.fields.CustomField1;
const status=async()=> (await request('status?id='+orderId+'&token='+payload.requestId)).json();
const callback=async(changes={},settings=env,duplicate=false)=>{
 const fields={MerchantID:env.OGS_ECPAY_PAYMENT_MERCHANT_ID,MerchantTradeNo:checkout.fields.MerchantTradeNo,TradeAmt:'599',RtnCode:'1',SimulatePaid:'0',TradeNo:'20261123000001',PaymentType:'Credit_CreditCard',CustomField1:orderId,...changes};
 fields.CheckMacValue=await paymentMac(fields,env.OGS_ECPAY_PAYMENT_HASH_KEY,env.OGS_ECPAY_PAYMENT_HASH_IV);
 const body=new URLSearchParams(fields).toString()+(duplicate?'&TradeAmt=599':'');
 return storePayment(new Request(base+'/api/store-payment/notify',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body}),settings);
};
const forged=new URLSearchParams({MerchantID:env.OGS_ECPAY_PAYMENT_MERCHANT_ID,MerchantTradeNo:checkout.fields.MerchantTradeNo,TradeAmt:'599',RtnCode:'1',SimulatePaid:'0',TradeNo:'20261123000001',PaymentType:'Credit_CreditCard',CheckMacValue:'0'.repeat(64)});
assert.equal((await storePayment(new Request(base+'/api/store-payment/notify',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:forged}),env)).status,400);
assert.equal((await callback({MerchantID:'1234567'})).status,400);
assert.equal((await callback({TradeAmt:'559'})).status,409);
assert.equal((await callback({CustomField1:'OGS-P-000000000000'})).status,409);
assert.equal((await callback({},env,true)).status,400);
assert.equal((await callback({PaymentType:'ATM_TAISHIN'})).status,400);
assert.equal((await callback({SimulatePaid:'2'})).status,400);
assert.equal(await (await callback({SimulatePaid:'1'})).text(),'1|OK');
assert.equal(await (await callback({RtnCode:'0'})).text(),'1|OK');
assert.equal((await status()).paid,false);
// Pausing new checkout must not drop an already-created order's verified notification.
assert.equal(await (await callback({},{...env,OGS_ECPAY_PAYMENT_ENABLED:'false'})).text(),'1|OK');
assert.equal((await status()).paid,true);
assert.equal(await (await callback()).text(),'1|OK');
assert.equal((await callback({TradeNo:'20261123000002'})).status,409);
assert.equal((await (await request('checkout',payload)).json()).receipt,base+'/order-receipt.html?id='+orderId+'&token='+payload.requestId);
assert.equal((await request('status?id='+orderId+'&token='+randomUUID())).status,404);
const saved=await DB.prepare('SELECT snapshot,payment_reference FROM store_orders WHERE id=?').bind(orderId).first();
assert.equal(JSON.parse(saved.snapshot).delivery.address.unit,'3樓之2');
assert.equal(saved.payment_reference,'20261123000001');
assert.equal((await DB.prepare('SELECT COUNT(*) AS n FROM store_orders').first()).n,2);
assert.equal(await (await callback({ MerchantTradeNo: customPayment.fields.MerchantTradeNo, CustomField1: customId,
  TradeAmt: '430', TradeNo: '20261123000003' })).text(), '1|OK');
const paidCustom = await DB.prepare('SELECT snapshot,payment_reference FROM store_orders WHERE id=?').bind(customId).first();
assert.equal(paidCustom.payment_reference, '20261123000003');
assert.deepEqual(JSON.parse(paidCustom.snapshot).design, savedSnapshot.design);
const opened3mf = async (id, assembly) => {
  const file = await download(id, '3mf');
  assert.equal(file.status, 200);
  assert.equal(file.headers.get('Content-Type'), 'model/3mf');
  const archive = unzipSync(new Uint8Array(await file.arrayBuffer()));
  assert(strFromU8(archive['3D/3dmodel.model']).includes(assembly));
  assert(archive['Metadata/project_settings.config']);
};
await opened3mf(customId, 'OGS Three-colour Clicker');

let fixtureTrade = 20261123000004;
const insertPaidDesign = async (id, design) => {
  await DB.prepare('INSERT INTO store_orders (id, request_id, snapshot, amount, created_at, payment_reference) VALUES (?,?,?,?,?,?)')
    .bind(id, randomUUID(), JSON.stringify({ kind: 'custom', design, subtotal: 200 }), 200, new Date().toISOString(), String(fixtureTrade++)).run();
};
const { style: ignoredStyle, ...legacyDesign } = customDesign;
const legacyId = 'OGS-P-123456789ABC';
await insertPaidDesign(legacyId, legacyDesign);
await opened3mf(legacyId, 'OGS Three-colour Clicker');
const nameplateId = 'OGS-P-FEDCBA987654';
const nameplateDesign = { style: 'nameplate', text: 'Olivia', font: customDesign.font, sizeMm: [60,20], colors: { border: '#a087c1', ink: '#fffcf5' }, unitPrice: 200 };
await insertPaidDesign(nameplateId, nameplateDesign);
assert.deepEqual(await (await download(nameplateId, 'design.json')).json(), nameplateDesign);
assert.equal((await download(nameplateId, '3mf')).status, 404);
const keyboardId = 'OGS-P-111111111111';
await insertPaidDesign(keyboardId, {
  style: 'keyboard', text: 'A', base: '#393142', keys: [{ text: 'A', font: customDesign.font, cap: '#a087c1', ink: '#fffcf5' }],
});
await opened3mf(keyboardId, 'OGS Mechanical Keyboard Clicker');
console.log('PASS: official checksum; explicit enable gate; server pricing; idempotent order; signed callbacks; replay/conflict rejection; paused-checkout notifications; receipt access; preserved floor/unit. No real ECPay transaction or production database used.');
} finally {await mf.dispose();}
