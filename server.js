// Zero-dependency server. CoinGecko key stays server-side in env, never in code/repo.
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=process.env.PORT||4173, KEY=process.env.COINGECKO_PRO_API_KEY||'';
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
async function cg(p){const r=await fetch('https://pro-api.coingecko.com/api/v3'+p,{headers:{'x-cg-pro-api-key':KEY,accept:'application/json'}});if(!r.ok)throw new Error('CoinGecko '+r.status);return r.json();}
function norm(d){const inc={};(d.included||[]).forEach(x=>inc[x.id]=x.attributes||{});
 return d.data.map(p=>{const a=p.attributes,r=p.relationships||{};const dex=(inc[r.dex?.data?.id]||{}).name||'';
  return{address:a.address,name:a.name,dex,created:a.pool_created_at,price:+a.base_token_price_usd||0,
  reserve:+a.reserve_in_usd||0,fdv:+a.fdv_usd||0,vol24:+a.volume_usd.h24||0,vol1:+a.volume_usd.h1||0,
  chg1:+a.price_change_percentage.h1||0,chg6:+a.price_change_percentage.h6||0,chg24:+a.price_change_percentage.h24||0,
  tx24:a.transactions.h24.buys+a.transactions.h24.sells,traders24:a.transactions.h24.unique_traders||0,
  buys24:a.transactions.h24.buys,sells24:a.transactions.h24.sells};});}
let cache=null,cacheAt=0;
http.createServer(async(req,res)=>{
 if(req.url==='/api/pools'){
   res.setHeader('content-type','application/json');
   if(KEY&&Date.now()-cacheAt<60000&&cache)return res.end(JSON.stringify(cache));
   if(KEY){try{const q='?include=base_token,quote_token,dex&page=1';
     const[t,n]=await Promise.all([cg('/onchain/networks/solana/trending_pools'+q),cg('/onchain/networks/solana/new_pools'+q)]);
     const m=new Map();[...norm(t),...norm(n)].forEach(p=>m.set(p.address,p));
     cache={live:true,captured_at:new Date().toISOString(),source:'CoinGecko API onchain Solana trending_pools + new_pools',pools:[...m.values()].sort((a,b)=>b.vol24-a.vol24)};
     cacheAt=Date.now();return res.end(JSON.stringify(cache));}catch(e){/* fall through to snapshot */}}
   const snap=JSON.parse(fs.readFileSync(path.join(__dirname,'public/snapshot.json')));
   return res.end(JSON.stringify({live:false,...snap}));
 }
 const f=path.join(__dirname,'public',req.url==='/'?'index.html':req.url.split('?')[0]);
 if(!f.startsWith(path.join(__dirname,'public'))||!fs.existsSync(f)){res.writeHead(404);return res.end('not found');}
 res.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);
}).listen(PORT,()=>console.log('LongTail LP Planner http://localhost:'+PORT+(KEY?' (live CoinGecko)':' (snapshot fallback)')));
