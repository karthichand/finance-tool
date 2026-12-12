/* V4 Indian Equity Research Platform — dependency-free browser app */
(() => {
"use strict";
const KEY="v4_equity_db";
const DEFAULTS=["NSE:SUBROS","NSE:LT","NSE:RVNL","NSE:PRAJ","NSE:HEG","NSE:ACLGATI","NSE:ADANIENT","NSE:ADANIPORTS","NSE:AFFLE","NSE:AIIL","NSE:APOLLOTYRE","NSE:ARE&M","NSE:AWFIS","NSE:BEL","NSE:BHEL","NSE:CGPOWER","NSE:CPSEETF","NSE:CYIENT","NSE:CYIENTDLM","NSE:DCXINDIA","NSE:DLF","NSE:EPACK","NSE:FEDERALBNK","NSE:GMRAIRPORT","NSE:GODREJIND","NSE:GOLDBETA","NSE:ICICIPRULI","NSE:INFY","NSE:IRCON","NSE:IRISDOREME","NSE:JSWENERGY","NSE:JWL","NSE:JYOTISTRUC","NSE:KALYANKJIL","NSE:LEMONTREE","NSE:LOKESHMACH","NSE:MANAPPURAM","NSE:MEDIASSIST","NSE:NCC","NSE:NHPC","NSE:NTPC","NSE:OLECTRA","NSE:PFC","NSE:POONAWALLA","NSE:PRAJIND","NSE:PRESTIGE","NSE:PURVA","NSE:RADICO","NSE:RAILTEL","NSE:RHFL","NSE:RPOWER","NSE:SILVER1","NSE:SJVN","NSE:SULA","NSE:TATAMOTORS","NSE:TATAMTRDVR","NSE:TATAPOWER","NSE:TITAN","NSE:TRIDENT","NSE:WELCORP","NSE:WELSPUNLIV","NSE:DCG","NSE:SMCGLOBAL","NSE:MOTILALOFS","NSE:HINDCOPPER","NSE:AARTIIND","NSE:AGI","NSE:GHCL","NSE:GRAPHITE","NSE:HBLENGINE","NSE:IREDA","NSE:JIOFIN","NSE:JSWINFRA","NSE:LXCHEM","NSE:MANINDS","NSE:NMDC","NSE:POWERGRID","NSE:RCF","NSE:SEQUENT","NSE:SHYAMMETL","NSE:SIGNATURE","NSE:TRENT"];
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const blank=()=>({inputs:{},quarters:Array.from({length:8},()=>({q:"",revenue:"",pat:"",margin:"",cfo:"",note:""})),evidence:[]});
const cleanId=v=>{let s=String(v??"").trim().toUpperCase().replace(/^["'`]+|["'`]+$/g,"").trim();if(!s)return"";if(s.endsWith(".NS"))s="NSE:"+s.slice(0,-3);else if(s.endsWith(".BO"))s="BSE:"+s.slice(0,-3);if(!/^(NSE|BSE):/.test(s))s=/^\d+$/.test(s)?"BSE:"+s:"NSE:"+s;s=s.replace(/^(NSE|BSE):\s*/,"$1:").replace(/\s+/g,"");return /^(NSE|BSE):[A-Z0-9&._-]{1,30}$/.test(s)?s:"";};
const ignored=new Set(["SYMBOL","SYMBOLS","SCRIP","SCRIP CODE","COMPANY","COMPANY NAME","NAME","NSE","BSE","EXCHANGE","CODE","STOCK","TICKER","SYMBOL NAME","SCRIP NAME"]);
function parseSymbols(raw){
 const lines=String(raw??"").replace(/\r\n?/g,"\n").split("\n");
 const first=(lines.find(x=>x.trim())||"").replace(/[|,;\t]/g," ").trim();
 const firstCell=first.split(/\s+/)[0].toUpperCase();
 const hasHeader=["SYMBOL","SYMBOLS","SCRIP","TICKER","STOCK"].includes(firstCell);
 const out=[];
 lines.forEach((line,index)=>{
  let row=line.trim();if(!row)return;
  if(/^\s*\|?\s*:?-{2,}/.test(row))return;
  const pipe=row.includes("|");
  if(pipe)row=row.replace(/^\s*\|/,"").replace(/\|\s*$/,"");
  let cells=pipe?row.split("|"):row.split(/[;,\t,]+/);
  if(hasHeader&&index>0)cells=cells.slice(0,1);
  cells.forEach(cell=>{
   let v=cell.trim().replace(/^\s*(?:[-*•]+\s*)?(?:\d+[.)\-:]\s*)?/,"").trim();
   v=v.replace(/^\[([^\]]+)\]\([^)]*\)$/,"$1").replace(/\s+(NSE|BSE)$/i,"").trim();
   if(!v||ignored.has(v.toUpperCase())||/^:?-{2,}:?$/.test(v))return;
   const id=cleanId(v);if(id)out.push(id);
  });
 });
 return [...new Set(out)];
}
function safeLoad(){
 try{const x=JSON.parse(localStorage.getItem(KEY)||"null");if(x&&Array.isArray(x.symbols)&&x.companies&&typeof x.companies==="object"){x.symbols=[...new Set(x.symbols.map(cleanId).filter(Boolean))];return x;}}catch(e){}
 return {symbols:DEFAULTS.map(cleanId).filter(Boolean),companies:{}};
}
let db=safeLoad();Object.values(db.companies||{}).forEach(c=>{if(String(c.autoResearch?.source||"").includes("Yahoo"))delete c.autoResearch;});if(String(db.researchMeta?.provider||"").includes("Yahoo"))delete db.researchMeta;let selected=db.symbols[0]||"NSE:SUBROS",activeTab="overview";
function company(id=selected){if(!id)return blank();if(!db.companies[id])db.companies[id]=blank();let c=db.companies[id];if(!c.inputs)c.inputs={};if(!Array.isArray(c.quarters))c.quarters=blank().quarters;if(!Array.isArray(c.evidence))c.evidence=[];return c;}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(db));return true;}catch(e){status("Could not save in this browser: "+e.message);return false;}}
function status(s,kind="info"){const el=$("importStatus");if(el){el.textContent=s;el.dataset.kind=kind;}}
function num(k,id=selected){const c=company(id),v=c.inputs[k];if(v!==""&&v!==undefined&&v!==null&&Number.isFinite(Number(v)))return Number(v);const av=c.autoResearch?.inputs?.[k];return av===undefined||av===null||!Number.isFinite(Number(av))?null:Number(av);}
const weights={Growth:.35,Value:.20,Trend:.20,Volume:.10,Rating:.15};
const ratingMap={"AAA":100,"AA+":95,"AA":90,"AA-":84,"A+":76,"A":68,"A-":60,"BBB+":50,"BBB":42,"BBB-":34,"BB":20,"B":8,"UNRATED":45};
const clamp=x=>Math.max(0,Math.min(100,x));
function score(id=selected){
 const c=company(id),i=c.inputs,n=k=>num(k,id),s={},a={};
 // Derive growth inputs from the eight-quarter table when the user has not supplied explicit growth metrics.
 const manualHas=c.quarters.some(r=>r.q||r.revenue!==""||r.pat!==""||r.margin!=="");const sourceQuarters=manualHas?c.quarters:(c.autoResearch?.quarters||c.quarters);const toNum=v=>v===""||v===null||v===undefined?NaN:Number(v);const q=sourceQuarters.map(r=>({revenue:toNum(r.revenue),pat:toNum(r.pat),margin:toNum(r.margin)}));
 const valid=(x,k)=>Number.isFinite(x[k]);
 const qRev=q[0]&&q[4]&&valid(q[0],"revenue")&&valid(q[4],"revenue")&&q[4].revenue!==0?((q[0].revenue/q[4].revenue)-1)*100:null;
 const qPat=q[0]&&q[4]&&valid(q[0],"pat")&&valid(q[4],"pat")&&q[4].pat!==0?((q[0].pat/q[4].pat)-1)*100:null;
 const revGrowth=n("revenueGrowth")??qRev,patGrowth=n("profitGrowth")??qPat;
 const margins=q.filter(x=>Number.isFinite(x.margin));
 const marginChange=n("marginChange")??(margins.length>=5?margins[0].margin-margins[4].margin:null);
 const pats=q.map(x=>x.pat).filter(Number.isFinite);
 const risingShare=n("risingShare")??(pats.length>=2?(pats.slice(0,-1).filter((v,j)=>v>pats[j+1]).length/(pats.length-1))*100:null);
 const gAvailable=[revGrowth,patGrowth,risingShare,marginChange].filter(v=>v!==null).length>=2;
 a.Growth=gAvailable;
 if(a.Growth)s.Growth=clamp(40+1.2*(revGrowth??0)+.6*(patGrowth??0)+30*((risingShare??50)/100-.5)+3*(marginChange??0));
 a.Value=n("pe")!==null&&["sectorPe","roe","de"].some(k=>n(k)!==null);
 if(a.Value){const pe=n("pe"),sp=n("sectorPe"),rel=pe!==null&&sp!==null&&sp!==0?((sp-pe)/sp*40):0,roe=Math.max(-20,Math.min(25,((n("roe")??12)-12)*1.5)),de=Math.max(-5,Math.min(25,-((n("de")??.5)-.5)*15));s.Value=clamp(50+rel+roe+de);}
 a.Trend=n("stockReturn")!==null&&n("marketReturn")!==null;
 if(a.Trend)s.Trend=clamp(50+2.2*(n("sectorReturn")??0)+1.5*(n("marketReturn")??0)+.8*((n("stockReturn")??n("sectorReturn")??0)-(n("sectorReturn")??0)));
 a.Volume=n("vol20")!==null&&n("vol6m")!==null;
 if(a.Volume){const ratio=n("vol20")!==null&&n("vol6m")?n("vol20")/n("vol6m"):1,dir=(n("stockReturn")??0)>0?1:-1;s.Volume=clamp(50+dir*(ratio-1)*40+.8*((n("delivery")??40)-40));}
 const rating=i.rating||c.autoResearch?.inputs?.rating||"";a.Rating=!!rating;const outlook=i.outlook||c.autoResearch?.inputs?.outlook||"Stable";const base=rating? (ratingMap[String(rating).toUpperCase().replace("−","-")]??50):50;s.Rating=clamp(base+(outlook==="Positive"?5:outlook==="Negative"?-10:outlook==="Watch Negative"?-18:0));
 let total=0,coverage=0;Object.entries(weights).forEach(([k,w])=>{total+=(s[k]??50)*w;if(a[k])coverage++;});
 return {scores:s,available:a,total,coverage,confidence:coverage*20,derived:{revenueGrowth:qRev,profitGrowth:qPat,marginChange,risingShare}};
}
const recommendation=v=>v>=75?"Strong Buy":v>=62?"Buy":v>=48?"Hold":v>=38?"Reduce":"Sell";
const numericFields=[["revenueGrowth","Revenue growth YoY (%)"],["profitGrowth","PAT growth YoY (%)"],["risingShare","Quarters with rising PAT (%)"],["marginChange","Operating margin change (pp)"],["pe","Company P/E"],["sectorPe","Sector median P/E"],["roe","ROE (%)"],["de","Debt / equity"],["sectorReturn","Sector 3-month return (%)"],["marketReturn","Nifty 3-month return (%)"],["stockReturn","Stock 3-month return (%)"],["vol20","20-day average volume"],["vol6m","6-month average daily volume"],["delivery","Delivery (%)"]];
function renderInputs(){const c=company(),d={...(c.autoResearch?.inputs||{}),...c.inputs};$("inputFields").innerHTML=numericFields.map(([k,l])=>'<label class="field">'+esc(l)+'<input type="number" step="any" data-input="'+k+'" value="'+esc(d[k]??"")+'" placeholder="Not entered"></label>').join("")+
'<label class="field">Long-term credit rating<select data-input="rating"><option value="">Not entered</option>'+["AAA","AA+","AA","AA-","A+","A","A-","BBB+","BBB","BBB-","BB","B","UNRATED"].map(v=>'<option '+(d.rating===v?"selected":"")+'>'+v+'</option>').join("")+'</select></label><label class="field">Rating outlook<select data-input="outlook">'+["Stable","Positive","Negative","Watch Negative"].map(v=>'<option '+((d.outlook||"Stable")===v?"selected":"")+'>'+v+'</option>').join("")+'</select></label>';}
function renderQuarters(){const c=company(),manualHas=c.quarters.some(r=>r.q||r.revenue!==""||r.pat!==""||r.margin!==""),q=manualHas?c.quarters:(c.autoResearch?.quarters||c.quarters);$("quarterRows").innerHTML=q.map((r,i)=>'<tr><td><input data-quarter="'+i+'" data-field="q" value="'+esc(r.q)+'" placeholder="Q2 FY27"></td><td><input type="number" data-quarter="'+i+'" data-field="revenue" value="'+esc(r.revenue)+'"></td><td><input type="number" data-quarter="'+i+'" data-field="pat" value="'+esc(r.pat)+'"></td><td><input type="number" data-quarter="'+i+'" data-field="margin" value="'+esc(r.margin)+'"></td><td><input type="number" data-quarter="'+i+'" data-field="cfo" value="'+esc(r.cfo)+'"></td><td><input data-quarter="'+i+'" data-field="note" value="'+esc(r.note)+'" placeholder="Source / notes"></td></tr>').join("");}
function renderEvidence(){const a=company().evidence;$("evidenceList").innerHTML=a.length?a.map((e,i)=>'<article class="evidence"><b>'+esc(e.item)+'</b><span class="pill">'+esc(e.status)+'</span><p>'+esc(e.date||"No date")+' · <a href="'+esc(e.url)+'" target="_blank" rel="noopener">Source</a></p><p>'+esc(e.notes)+'</p><button data-action="delete-evidence" data-index="'+i+'">Delete</button></article>').join(""):'<p class="muted">No evidence recorded for this company.</p>';}
function render(){
 $("stockCount").textContent=db.symbols.length;
 const list=$("watchlist");list.innerHTML="";
 db.symbols.forEach(id=>{const x=score(id),b=document.createElement("button");b.type="button";b.className="stock"+(id===selected?" selected":"");b.dataset.action="select-stock";b.dataset.symbol=id;b.innerHTML='<strong>'+esc(id)+'</strong><span>'+(x.coverage?recommendation(x.total):"Needs data")+'</span><b>'+x.total.toFixed(1)+'</b><small>Confidence '+x.confidence+'% · '+x.coverage+'/5 factors</small>';list.appendChild(b);});
 const scored=db.symbols.map(id=>score(id)).filter(x=>x.coverage);$("averageScore").textContent=scored.length?(scored.reduce((a,x)=>a+x.total,0)/scored.length).toFixed(1):"—";
 const allEvidence=db.symbols.flatMap(id=>company(id).evidence),verified=allEvidence.filter(e=>String(e.status).startsWith("Verified")).length;$("evidenceCoverage").textContent=allEvidence.length?Math.round(verified/allEvidence.length*100)+"%":"0%";
 if(!selected||!db.symbols.includes(selected))selected=db.symbols[0]||null;
 $("selectedTitle").textContent=selected||"No company selected";
 if(selected){const x=score(),c=company();$("compositeScore").textContent=x.total.toFixed(1);$("signal").textContent=x.coverage?recommendation(x.total):"Insufficient data";$("confidence").textContent=x.confidence+"%";$("factorCoverage").textContent=x.coverage+"/5";$("overviewConfidence").textContent=x.confidence+"%";$("factorScores").innerHTML=Object.entries(weights).map(([k,w])=>'<div class="factor"><div><b>'+k+'</b><span>'+(x.scores[k]??50).toFixed(1)+(x.available[k]?"":"*")+' · '+w*100+'%</span></div><div class="track"><i style="width:'+(x.scores[k]??50)+'%"></i></div></div>').join("");const auto=c.autoResearch;const autoCount=Object.keys(auto?.inputs||{}).length;const autoDate=auto?.asOf?new Date(auto.asOf).toLocaleString():"not loaded";$("summary").textContent="Automated source: "+(auto?.source||"not loaded")+". Data timestamp: "+autoDate+". Automated metrics available: "+autoCount+". Quarterly statements retrieved: "+(auto?.quarters?.length||0)+"/8. Manual evidence records: "+c.evidence.length+". Missing factors remain neutral and reduce confidence.";}
 else {$("compositeScore").textContent="—";$("signal").textContent="Not rated";$("confidence").textContent="0%";$("factorCoverage").textContent="0/5";}
 renderInputs();renderQuarters();renderEvidence();renderSourceLinks();
}
function renderSourceLinks(){const s=selected?selected.split(":")[1]:"";$("sourceLinks").innerHTML=s?'<a target="_blank" rel="noopener" href="https://www.nseindia.com/get-quotes/equity?symbol='+encodeURIComponent(s.replace(/&/g,""))+'">NSE quote</a><a target="_blank" rel="noopener" href="https://www.screener.in/company/'+encodeURIComponent(s.replace(/&/g,""))+'/">Screener</a><a target="_blank" rel="noopener" href="https://www.google.com/search?q='+encodeURIComponent(s+" investor relations quarterly results")+'">Company filings search</a><a target="_blank" rel="noopener" href="https://www.google.com/search?q='+encodeURIComponent(s+" credit rating CRISIL ICRA CARE")+'">Credit rating search</a>':"";}
function setTab(tab){activeTab=tab;document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==tab);}
function download(name,data,type){const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function csvCell(v){return '"'+String(v??"").replace(/"/g,'""')+'"';}
function addSymbols(raw){const found=parseSymbols(raw);if(!found.length){status("No valid tickers found. Try one per line: SUBROS, LT, RVNL, PRAJ, HEG.", "error");return;}const before=db.symbols.length;db.symbols=[...new Set([...db.symbols,...found])];found.forEach(id=>company(id));if(!selected)selected=found[0];persist();render();$("symbolsInput").value="";status(found.length+" valid symbol(s) detected; "+(db.symbols.length-before)+" new symbol(s) added. Watchlist total: "+db.symbols.length+".","success");}
// NSE public-report CSV import. The user downloads reports from NSE's own UI;
 // the browser parses them locally without scraping NSE or using an unofficial feed.
function csvRows(text){
 const rows=[];let row=[],cell="",quoted=false;
 for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}
 else if(ch===","&&!quoted){row.push(cell);cell="";}
 else if((ch==="\n"||ch==="\r")&&!quoted){if(ch==="\r"&&text[i+1]==="\n")i++;row.push(cell);if(row.some(v=>String(v).trim()))rows.push(row);row=[];cell="";}
 else cell+=ch;}
 row.push(cell);if(row.some(v=>String(v).trim()))rows.push(row);return rows;
}
function nseDate(v){const x=String(v||"").trim();if(!x)return null;let d=new Date(x);if(!Number.isNaN(d.getTime()))return d.toISOString().slice(0,10);const m=x.match(/^(\d{1,2})[-/ ]([A-Za-z]{3})[-/ ](\d{4})$/);if(m){d=new Date(m[2]+" "+m[1]+", "+m[3]);if(!Number.isNaN(d.getTime()))return d.toISOString().slice(0,10);}return null;}
function importNseFiles(files){
 const records=new Map();let parsedFiles=0,skippedRows=0;
 const val=(row,idx)=>idx>=0?String(row[idx]??"").trim():"";
 files.forEach(file=>{
  const rows=csvRows(file.text);let hi=-1,ix={};
  for(let i=0;i<Math.min(rows.length,30);i++){const h=rows[i].map(x=>String(x).trim().toUpperCase().replace(/[^A-Z0-9]/g,""));const find=names=>h.findIndex(x=>names.includes(x));
   const symbol=find(["SYMBOL","CHSYMBOL","TCKRSYMB","SECURITY"]);const close=find(["CLOSE","CLOSEPRICE","CLSPRIC","CLOSEPRIC"]);
   if(symbol>=0&&close>=0){hi=i;ix={symbol,series:find(["SERIES","SCTYSRS"]),date:find(["TIMESTAMP","DATE","TRADDT","DATE1"]),close,volume:find(["TTLTRDQNTY","TOTTRDQTY","TOTALTRADEDQUANTITY","VOLUME","TTLTRADGVOL"]),delivery:find(["DELIVQTY","DELIVERABLEQTY","DELIVERYQUANTITY"]),deliveryPct:find(["DELIVPER","DELIVERABLEPERCENTAGE","DELIVERY"])};break;}
  }
  if(hi<0){skippedRows++;return;}parsedFiles++;
  rows.slice(hi+1).forEach(row=>{
   const symbol=val(row,ix.symbol).toUpperCase();if(!symbol||!db.symbols.includes("NSE:"+symbol)){skippedRows++;return;}
   const series=val(row,ix.series).toUpperCase();if(series&&series!=="EQ")return;
   const date=nseDate(val(row,ix.date));const close=Number(val(row,ix.close).replace(/,/g,""));const volume=Number(val(row,ix.volume).replace(/,/g,""));
   if(!date||!Number.isFinite(close)||close<=0||!Number.isFinite(volume)){skippedRows++;return;}
   const key="NSE:"+symbol;if(!records.has(key))records.set(key,[]);
   const delivery=Number(val(row,ix.delivery).replace(/,/g,""));const deliveryPct=Number(val(row,ix.deliveryPct).replace(/,/g,"").replace("%",""));
   records.get(key).push({date,close,volume,delivery:Number.isFinite(delivery)&&delivery>0?delivery:null,deliveryPct:Number.isFinite(deliveryPct)&&deliveryPct>0?deliveryPct:null});
  });
 });
 let updated=0,totalDays=0;
 records.forEach((arr,id)=>{
  const byDate=new Map(arr.map(x=>[x.date,x]));const data=[...byDate.values()].sort((a,b)=>a.date.localeCompare(b.date));if(!data.length)return;
  const latest=data[data.length-1],vol20=data.slice(-20).map(x=>x.volume),volAll=data.map(x=>x.volume),inputs={};
  if(data.length>=64){const old=data[data.length-64];if(old.close)inputs.stockReturn=((latest.close/old.close)-1)*100;}
  if(vol20.length>=20)inputs.vol20=vol20.reduce((a,b)=>a+b,0)/vol20.length;
  if(data.length>=120)inputs.vol6m=volAll.reduce((a,b)=>a+b,0)/volAll.length;
  if(latest.deliveryPct!==null)inputs.delivery=latest.deliveryPct;else if(latest.delivery!==null&&latest.volume)inputs.delivery=latest.delivery/latest.volume*100;
  const c=company(id);c.autoResearch={...(c.autoResearch||{}),inputs,quarters:[],market:{price:latest.close,marketTime:latest.date},source:"NSE India official downloaded CSV report",sourceUrl:"https://www.nseindia.com/all-reports",asOf:latest.date,historyCount:data.length,history:data};
  updated++;totalDays+=data.length;
 });
 if(updated){db.researchMeta={provider:"NSE India official downloaded CSV reports",importedAt:new Date().toISOString(),companies:updated,rows:totalDays};persist();render();}
 return {updated,parsedFiles,skippedRows,totalDays};
}


function tejStatus(message,kind="info"){const el=$("tejStatus");if(el){el.textContent=message;el.dataset.kind=kind;}}
function tejKey(){try{return sessionStorage.getItem("tejhq_api_key")||"";}catch(_){return "";}}
function rowsFromTej(payload){if(Array.isArray(payload))return payload;if(payload&&Array.isArray(payload.data))return payload.data;if(payload&&Array.isArray(payload.rows))return payload.rows;return [];}
async function tejRequest(path,key=""){
 const headers={Accept:"application/json"};if(key)headers.Authorization="Bearer "+key;
 const response=await fetch("https://api.tejhq.dev"+path,{method:"GET",headers,cache:"no-store"});
 let body=null;try{body=await response.json();}catch(_){}
 if(!response.ok){const msg=body?.error?.message||body?.message||body?.error||("HTTP "+response.status);throw new Error(String(msg));}
 return body;
}
function avg(values){return values.length?values.reduce((a,b)=>a+b,0)/values.length:null;}
function dateDaysAgo(days){const d=new Date();d.setUTCDate(d.getUTCDate()-days);return d.toISOString().slice(0,10);}
async function tejImportOne(id,key){
 const parts=id.split(":");const exchange=(parts[0]||"NSE").toLowerCase();const symbol=parts.slice(1).join(":");
 const from=dateDaysAgo(260),to=new Date().toISOString().slice(0,10);
 const payload=await tejRequest("/v1/ohlcv/"+encodeURIComponent(exchange)+"/"+encodeURIComponent(symbol)+"?from="+from+"&to="+to);
 const data=rowsFromTej(payload).map(r=>({date:String(r.date||r.trading_date||"").slice(0,10),close:Number(r.close??r.close_price),volume:Number(r.volume??r.total_volume??r.total_traded_quantity)})).filter(r=>/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Number.isFinite(r.close)&&r.close>0&&Number.isFinite(r.volume)&&r.volume>=0).sort((a,b)=>a.date.localeCompare(b.date));
 if(!data.length)throw new Error("No daily OHLCV rows returned for "+id+". Check the exchange symbol.");
 const latest=data[data.length-1],vol20=data.slice(-20).map(r=>r.volume),vol126=data.slice(-126).map(r=>r.volume),inputs={};
 if(data.length>=63){const old=data[data.length-63];if(old.close)inputs.stockReturn=(latest.close/old.close-1)*100;}
 if(vol20.length>=20)inputs.vol20=avg(vol20);
 if(vol126.length>=100)inputs.vol6m=avg(vol126);
 let deliveryDate="",adjustedAsOf="";
 if(key){
  try{const ap=await tejRequest("/v1/adjusted/"+encodeURIComponent(exchange)+"/"+encodeURIComponent(symbol)+"?from="+from+"&to="+to,key);const adjusted=rowsFromTej(ap).map(r=>({date:String(r.date||"").slice(0,10),close:Number(r.adj_close??r.adjusted_close)})).filter(r=>/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Number.isFinite(r.close)&&r.close>0).sort((a,b)=>a.date.localeCompare(b.date));if(adjusted.length>=63){const last=adjusted[adjusted.length-1],old=adjusted[adjusted.length-63];if(old.close){inputs.stockReturn=(last.close/old.close-1)*100;adjustedAsOf=last.date;}}}catch(err){if(!/401|unauthor|invalid_key|key_required/i.test(err.message))throw err;}
  try{const dp=await tejRequest("/v1/delivery/"+encodeURIComponent(exchange)+"/"+encodeURIComponent(symbol)+"?from="+from+"&to="+to,key);const deliveries=rowsFromTej(dp).sort((a,b)=>String(a.date||"").localeCompare(String(b.date||"")));const last=deliveries[deliveries.length-1];if(last){const pct=Number(last.delivery_pct);if(Number.isFinite(pct)&&pct>=0){inputs.delivery=pct;deliveryDate=String(last.date||"");}}}catch(err){if(!/401|unauthor|invalid_key|key_required/i.test(err.message))throw err;}
 }
 const c=company(id);const previous=c.autoResearch||{};c.autoResearch={...previous,inputs:{...(previous.inputs||{}),...inputs},source:"TejHQ NSE/BSE official bhavcopy EOD API",sourceUrl:"https://tejhq.dev/docs",asOf:latest.date,historyCount:data.length,history:data,market:{...(previous.market||{}),price:latest.close,marketTime:latest.date},deliveryAsOf:deliveryDate||previous.deliveryAsOf||"",adjustedAsOf:adjustedAsOf||previous.adjustedAsOf||""};
 return {id,count:data.length,date:latest.date,inputs,deliveryDate};
}
async function tejRefresh(ids){
 const key=tejKey();if(!ids.length){tejStatus("No company selected. Add a symbol first.","error");return;}
 let done=0,failed=0,errors=[];
 tejStatus("Connecting to TejHQ and fetching daily history for "+ids.length+" companies…");
 for(const id of ids){
  try{const r=await tejImportOne(id,key);done++;persist();render();tejStatus("TejHQ refresh: "+done+"/"+ids.length+" completed; latest "+r.id+" data "+r.date+". Daily records: "+r.count+".");}
  catch(err){failed++;errors.push(id+": "+err.message);tejStatus("TejHQ refresh: "+done+" succeeded, "+failed+" failed. Latest error: "+errors[errors.length-1],"error");}
  if(ids.length>1&&done+failed<ids.length)await new Promise(resolve=>setTimeout(resolve,key?350:2200));
 }
 db.researchMeta={provider:"TejHQ EOD API",refreshedAt:new Date().toISOString(),success:done,failed};persist();render();
 if(done)tejStatus("TejHQ refresh completed. "+done+" companies updated; "+failed+" failed. Scores were recalculated using available data. "+(failed?errors.slice(0,3).join(" | "):""),failed?"error":"success");
 else tejStatus("TejHQ could not update any symbols. "+errors.slice(0,3).join(" | "),"error");
}

function selfTest(){const cases=[["SUBROS\nLT\nRVNL\nPRAJ\nHEG",5],["| NSE:ACLGATI |\n| NSE:ADANIENT |",2],["Symbol,Company\nNSE:LT,Large Cap",1],["1. SUBROS\n2) RVNL",2]];return cases.every(([s,n])=>parseSymbols(s).length===n);}
document.addEventListener("click",e=>{
 const tab=e.target.closest("[data-tab]");if(tab){setTab(tab.dataset.tab);return;}
 const b=e.target.closest("[data-action]");if(!b)return;
 const act=b.dataset.action;

 if(act==="save-tej-key"){const key=$("tejApiKey").value.trim();if(key&&!/^tej_live_[A-Za-z0-9_-]+$/.test(key)){tejStatus("That key format does not look like a TejHQ key. Please copy the full key from TejHQ.","error");return;}try{if(key)sessionStorage.setItem("tejhq_api_key",key);else sessionStorage.removeItem("tejhq_api_key");$("tejApiKey").value="";tejStatus(key?"TejHQ key saved for this browser tab session. It is not stored in GitHub or local browser storage.":"No key entered; keyless OHLCV mode will be used.","success");}catch(err){tejStatus("Could not store the key for this session: "+err.message,"error");}return;}
 if(act==="clear-tej-key"){try{sessionStorage.removeItem("tejhq_api_key");$("tejApiKey").value="";tejStatus("TejHQ key cleared from this browser session.","success");}catch(_){tejStatus("Could not clear the session key.","error");}return;}
 if(act==="tej-refresh-selected"){if(!selected){tejStatus("Select a company first.","error");return;}tejRefresh([selected]);return;}
 if(act==="tej-refresh-all"){if(!db.symbols.length){tejStatus("Your watchlist is empty.","error");return;}if(!confirm("Fetch TejHQ end-of-day history for all "+db.symbols.length+" watchlist symbols? This may take several minutes on the keyless free tier."))return;tejRefresh([...db.symbols]);return;}

 if(act==="import-nse-csv"){$("nseCsvFiles").click();return;}
 if(act==="add-symbols"){addSymbols($("symbolsInput").value);return;}
 if(act==="load-defaults"){db.symbols=[...new Set([...db.symbols,...DEFAULTS.map(cleanId)])];DEFAULTS.forEach(company);if(!selected)selected="NSE:SUBROS";persist();render();status("Starter list loaded. "+db.symbols.length+" symbols in watchlist.","success");return;}
 if(act==="select-stock"){selected=b.dataset.symbol;render();return;}
 if(act==="save-inputs"){document.querySelectorAll("[data-input]").forEach(el=>company().inputs[el.dataset.input]=el.value);persist();render();status("Company inputs saved and score recalculated.","success");return;}
 if(act==="save-quarters"){document.querySelectorAll("[data-quarter]").forEach(el=>company().quarters[Number(el.dataset.quarter)][el.dataset.field]=el.value);persist();render();status("Quarterly records saved.","success");return;}
 if(act==="add-evidence"){const url=$("evidenceUrl").value.trim(),item=$("evidenceItem").value.trim();if(!url||!item){status("Enter both a source URL and a data item.","error");return;}try{new URL(url);}catch(_){status("Enter a valid full source URL beginning with https://","error");return;}company().evidence.push({url,item,status:$("evidenceStatus").value,date:$("evidenceDate").value,notes:$("evidenceNotes").value});["evidenceUrl","evidenceItem","evidenceDate","evidenceNotes"].forEach(id=>$(id).value="");persist();render();status("Evidence record saved.","success");return;}
 if(act==="delete-evidence"){company().evidence.splice(Number(b.dataset.index),1);persist();render();return;}
 if(act==="remove-stock"){const id=b.dataset.symbol;if(confirm("Remove "+id+" from the watchlist? Its saved research remains in this browser backup.")){db.symbols=db.symbols.filter(x=>x!==id);selected=db.symbols[0]||null;persist();render();}return;}
 if(act==="export"){const rows=[["Symbol","Score","Recommendation","Confidence","Growth","Value","Trend","Volume","Rating"]];db.symbols.forEach(id=>{const x=score(id);rows.push([id,x.total.toFixed(2),x.coverage?recommendation(x.total):"Insufficient data",x.confidence,...["Growth","Value","Trend","Volume","Rating"].map(k=>x.scores[k]??"")]);});download("v4-watchlist.csv",rows.map(r=>r.map(csvCell).join(",")).join("\n"),"text/csv");return;}
 if(act==="backup"){download("v4-research-backup.json",JSON.stringify(db,null,2),"application/json");return;}
 if(act==="restore"){ $("restoreFile").click();return;}
 if(act==="reset"){if(confirm("Clear all V4 research saved in this browser and reload the starter list?")){localStorage.removeItem(KEY);db={symbols:DEFAULTS.map(cleanId),companies:{}};selected=db.symbols[0];persist();render();status("Browser research data reset. Starter list restored.","success");}return;}
 if(act==="remove-all"){if(confirm("Remove all symbols from the visible watchlist? Saved company research remains in the browser.")){db.symbols=[];selected=null;persist();render();status("Watchlist cleared. Use the importer to add symbols.","success");}return;}
});
$("nseCsvFiles").addEventListener("change",async e=>{const files=[...e.target.files];if(!files.length)return;try{const loaded=await Promise.all(files.map(async file=>({name:file.name,text:await file.text()})));const result=importNseFiles(loaded);if(result.updated)status("Imported official NSE CSV data for "+result.updated+" companies across "+result.totalDays+" daily records. Files parsed: "+result.parsedFiles+".","success");else status("No matching NSE equity rows found. Download the NSE security-wise price-volume CSV or UDiFF bhavcopy and try again.","error");}catch(err){status("NSE CSV import failed: "+err.message,"error");}e.target.value="";});
$("restoreFile").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const d=JSON.parse(await file.text());if(!Array.isArray(d.symbols)||!d.companies||typeof d.companies!=="object")throw Error("This is not a V4 backup.");d.symbols=[...new Set(d.symbols.map(cleanId).filter(Boolean))];db=d;selected=db.symbols[0]||null;persist();render();status("Backup restored successfully.","success");}catch(err){status("Backup could not be restored: "+err.message,"error");}e.target.value="";});
$("watchSearch").addEventListener("input",()=>{const q=$("watchSearch").value.toUpperCase();document.querySelectorAll(".stock").forEach(el=>el.hidden=!el.dataset.symbol.includes(q));});
$("addSingle").addEventListener("click",()=>{addSymbols($("singleSymbol").value);$("singleSymbol").value="";});
$("singleSymbol").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("addSingle").click();}});
window.addEventListener("error",e=>status("Application error: "+(e.message||"unknown JavaScript error"),"error"));
window.addEventListener("unhandledrejection",e=>status("Application error: "+(e.reason?.message||String(e.reason)),"error"));
render();setTab("overview");
status(selfTest()?"Application ready. Import checks passed; paste symbols and select Add symbols.":"Application loaded, but importer self-check failed. Please report this message.","success");
})();