/* V4 Indian Equity Research Platform — rebuilt V5, dependency-free */
(function(){
"use strict";
var DB_KEY="v4_equity_db",SESSION_KEY="tejhq_api_key";
var DEFAULTS=["SUBROS","LT","RVNL","PRAJ","HEG","ACLGATI","ADANIENT","ADANIPORTS","AFFLE","AIIL","APOLLOTYRE","ARE&M","AWFIS","BEL","BHEL","CGPOWER","CPSEETF","CYIENT","CYIENTDLM","DCXINDIA","DLF","EPACK","FEDERALBNK","GMRAIRPORT","GODREJIND","GOLDBETA","ICICIPRULI","INFY","IRCON","IRISDOREME","JSWENERGY","JWL","JYOTISTRUC","KALYANKJIL","LEMONTREE","LOKESHMACH","MANAPPURAM","MEDIASSIST","NCC","NHPC","NTPC","OLECTRA","PFC","POONAWALLA","PRAJIND","PRESTIGE","PURVA","RADICO","RAILTEL","RHFL","RPOWER","SILVER1","SJVN","SULA","TATAMOTORS","TATAMTRDVR","TATAPOWER","TITAN","TRIDENT","WELCORP","WELSPUNLIV","DCG","SMCGLOBAL","MOTILALOFS","HINDCOPPER","AARTIIND","AGI","GHCL","GRAPHITE","HBLENGINE","IREDA","JIOFIN","JSWINFRA","LXCHEM","MANINDS","NMDC","POWERGRID","RCF","SEQUENT","SHYAMMETL","SIGNATURE","TRENT"];
var $=function(id){return document.getElementById(id);};
var esc=function(v){return String(v===undefined||v===null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
var num=function(v){if(v===null||v===undefined||v==="")return null;var n=Number(String(v).replace(/,/g,"").replace(/%/g,"").trim());return Number.isFinite(n)?n:null;};
var fmt=function(v,d){return v===null||v===undefined||!Number.isFinite(Number(v))?"—":Number(v).toLocaleString("en-IN",{maximumFractionDigits:d===undefined?2:d});};
var pct=function(v){return v===null||v===undefined?"—":(v>0?"+":"")+Number(v).toFixed(2)+"%";};
var clamp=function(v){return Math.max(0,Math.min(100,v));};
var blankQuarter=function(){return {quarter:"",revenue:"",pat:"",eps:"",margin:"",cfo:"",netDebt:"",notes:""};};
var blankCompany=function(){return {inputs:{},quarters:Array.from({length:6},blankQuarter),market:{},history:[],evidence:[]};};
function cleanSymbol(v){
 var s=String(v||"").trim().toUpperCase().replace(/^['"`]+|['"`]+$/g,"").trim();
 if(!s)return "";
 s=s.replace(/^\s*\d+[.)-]\s*/,"");
 if(s.endsWith(".NS"))s="NSE:"+s.slice(0,-3);
 else if(s.endsWith(".BO"))s="BSE:"+s.slice(0,-3);
 if(!/^(NSE|BSE):/.test(s))s=/^\d+$/.test(s)?"BSE:"+s:"NSE:"+s;
 s=s.replace(/^(NSE|BSE):\s*/,"$1:").replace(/\s+/g,"");
 return /^(NSE|BSE):[A-Z0-9&._-]{1,30}$/.test(s)?s:"";
}
var ignored={"SYMBOL":1,"SYMBOLS":1,"SCRIP":1,"SCRIP CODE":1,"COMPANY":1,"COMPANY NAME":1,"NAME":1,"NSE":1,"BSE":1,"EXCHANGE":1,"CODE":1,"STOCK":1,"TICKER":1,"SYMBOL NAME":1};
function parseSymbols(raw){
 var lines=String(raw||"").replace(/\r\n?/g,"\n").split("\n"),out=[];
 lines.forEach(function(line){
  var s=line.trim();if(!s||/^\|?\s*:?-{2,}/.test(s))return;
  if(s.charAt(0)==="|")s=s.replace(/^\|/,"").replace(/\|$/,"");
  var cells=s.indexOf("|")>=0?s.split("|"):s.split(/[\s,;\t]+/);
  cells.forEach(function(cell){
   var v=cell.trim().replace(/^[-*•]+/,"").trim().replace(/^\[([^\]]+)\]\([^)]*\)$/,"$1");
   if(!v||ignored[v.toUpperCase()])return;
   var id=cleanSymbol(v);if(id)out.push(id);
  });
 });
 return Array.from(new Set(out));
}
function normalizeQuarter(q){q=q||{};return {quarter:String(q.quarter||q.q||""),revenue:q.revenue??"",pat:q.pat??"",eps:q.eps??"",margin:q.margin??q.operatingMargin??"",cfo:q.cfo??"",netDebt:q.netDebt??q.netdebt??"",notes:String(q.notes||q.note||"")};}
function migrate(){
 var raw=null;try{raw=JSON.parse(localStorage.getItem(DB_KEY)||"null");}catch(e){}
 var db={schemaVersion:5,symbols:[],companies:{},meta:{}};
 if(raw&&Array.isArray(raw.symbols)&&raw.companies){
  db.symbols=raw.symbols.map(cleanSymbol).filter(Boolean);
  Object.keys(raw.companies).forEach(function(id0){
   var id=cleanSymbol(id0);if(!id)return;var old=raw.companies[id0]||{},c=blankCompany();
   c.inputs=Object.assign({},old.inputs||{});
   c.quarters=(old.quarters||[]).slice(0,6).map(normalizeQuarter);
   while(c.quarters.length<6)c.quarters.push(blankQuarter());
   c.evidence=Array.isArray(old.evidence)?old.evidence.slice():[];
   if(old.autoResearch){
    var ar=old.autoResearch;
    c.history=Array.isArray(ar.history)?ar.history.map(function(r){return {date:String(r.date||"").slice(0,10),close:num(r.close),volume:num(r.volume),deliveryPct:num(r.deliveryPct),source:ar.source||"TejHQ"};}).filter(function(r){return r.date&&r.close!==null;}):[];
    c.market=Object.assign({},ar.market||{});
    Object.keys(ar.inputs||{}).forEach(function(k){if(c.inputs[k]===undefined)c.inputs[k]=ar.inputs[k];});
    if(c.inputs.stockReturn===undefined&&ar.inputs&&ar.inputs.stockReturn!==undefined)c.inputs.stockReturn=ar.inputs.stockReturn;
    if(c.market.price===undefined&&ar.market)c.market.price=ar.market.price;
    c.market.source=ar.source||"Imported market history";c.market.asOf=ar.asOf||"";
   }
   db.companies[id]=c;
  });
  db.meta=raw.researchMeta||raw.meta||{};
 }
 if(!db.symbols.length)db.symbols=DEFAULTS.map(cleanSymbol);
 db.symbols=Array.from(new Set(db.symbols));return db;
}
var db=migrate(),selected=db.symbols[0]||null,activeTab="dashboard",toastTimer=null;
function company(id){id=id||selected;if(!id)return blankCompany();if(!db.companies[id])db.companies[id]=blankCompany();var c=db.companies[id];if(!c.inputs)c.inputs={};if(!Array.isArray(c.quarters))c.quarters=blankCompany().quarters;if(!Array.isArray(c.evidence))c.evidence=[];if(!Array.isArray(c.history))c.history=[];if(!c.market)c.market={};return c;}
function save(){try{db.schemaVersion=5;localStorage.setItem(DB_KEY,JSON.stringify(db));return true;}catch(e){notify("Could not save local data: "+e.message,true);return false;}}
function notify(message,isError){var el=$("toast");if(!el)return;el.textContent=message;el.className="toast show"+(isError?" error":"");if(toastTimer)clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.className="toast";},4800);}
function setMarketStatus(message,isError){$("marketStatus").textContent=message;$("marketStatus").style.color=isError?"#ff9b9b":"#9eafc4";}
var fieldDefs=[
 ["pe","Company P/E","number"],["sectorPe","Sector median P/E","number"],["evEbitda","EV / EBITDA","number"],["pb","Price / book","number"],["roe","ROE (%)","number"],["roce","ROCE (%)","number"],["operatingMargin","Operating margin (%)","number"],["de","Debt / equity","number"],["interestCover","Interest coverage","number"],["cashDebt","Cash / total debt","number"],["promoter","Promoter holding (%)","number"],["pledge","Promoter pledged (%)","number"],["cagr3","3-year CAGR (%)","number"],["cagr5","5-year CAGR (%)","number"],["cagr10","10-year CAGR (%)","number"],["expectedCagr","Expected CAGR (%)","number"],["marketReturn","Nifty 3-month return (%)","number"],["sectorReturn","Sector 3-month return (%)","number"],["rating","Long-term credit rating","select"],["outlook","Rating outlook","select"],["strategyScore","Management / strategy outlook (0–100)","number"]
];
var marketDefs=[["stockReturn","Stock 3-month return (%)"],["marketReturn","Nifty 3-month return (%)"],["sectorReturn","Sector 3-month return (%)"],["vol20","20-day average volume"],["vol6m","6-month average daily volume"],["delivery","Delivery (%)"]];
var ratingOptions=["AAA","AA+","AA","AA-","A+","A","A-","BBB+","BBB","BBB-","BB","B","UNRATED"];
var weights={Growth:25,Quality:15,Valuation:20,Balance:15,Momentum:15,Volume:10};
function inputVal(k,id){var v=company(id).inputs[k];return num(v);}
function quarterMetrics(id){
 var qs=company(id).quarters.map(normalizeQuarter),q=qs.map(function(r){return {revenue:num(r.revenue),pat:num(r.pat),eps:num(r.eps),margin:num(r.margin),cfo:num(r.cfo),netDebt:num(r.netDebt)};});
 var growth=function(key){if(q.length>=5&&q[0][key]!==null&&q[4][key]!==null&&q[4][key]!==0)return (q[0][key]/q[4][key]-1)*100;return null;};
 var revYoY=growth("revenue"),patYoY=growth("pat"),epsYoY=growth("eps");
 var revSeq=[],patSeq=[];for(var i=0;i<q.length-1;i++){if(q[i][ "revenue"]!==null&&q[i+1].revenue!==null&&q[i+1].revenue!==0)revSeq.push((q[i].revenue/q[i+1].revenue-1)*100);if(q[i].pat!==null&&q[i+1].pat!==null&&q[i+1].pat!==0)patSeq.push((q[i].pat/q[i+1].pat-1)*100);}
 var margins=q.filter(function(x){return x.margin!==null;}).map(function(x){return x.margin;});
 var patVals=q.filter(function(x){return x.pat!==null;}).map(function(x){return x.pat;});
 var rising=patVals.length>1?patVals.slice(0,-1).filter(function(v,j){return v>patVals[j+1];}).length/(patVals.length-1)*100:null;
 var cfoPat=null;var q4=q.slice(0,4),cfo=q4.reduce(function(a,x){return a+(x.cfo||0);},0),pat=q4.reduce(function(a,x){return a+(x.pat||0);},0);if(q4.length===4&&q4.every(function(x){return x.cfo!==null&&x.pat!==null;})&&pat!==0)cfoPat=cfo/pat;
 return {revYoY:revYoY,patYoY:patYoY,epsYoY:epsYoY,revSeq:revSeq,patSeq:patSeq,rising:rising,marginChange:margins.length>=2?margins[0]-margins[margins.length-1]:null,cfoPat:cfoPat,quarters:q};
}
function marketMetrics(id){
 var c=company(id),hist=c.history.slice().sort(function(a,b){return String(a.date).localeCompare(String(b.date));}),m=c.market||{},n=hist.length;
 var latest=n?hist[n-1]:null,old=n>=63?hist[n-63]:null;
 var avg=function(arr){return arr.length?arr.reduce(function(a,b){return a+b;},0)/arr.length:null;};
 var vols=hist.map(function(x){return num(x.volume);}).filter(function(x){return x!==null;});
 var v20=avg(vols.slice(-20)),v126=hist.length>=100?avg(vols.slice(-126)):null;
 var d3=num(m.stockReturn3m)!==null?num(m.stockReturn3m):(latest&&old&&old.close?((latest.close/old.close)-1)*100:null);
 var prev=n>=2?hist[n-2]:null,day=latest&&prev&&prev.close?((latest.close/prev.close)-1)*100:null;
 var del=latest?num(latest.deliveryPct):null;
 return {history:hist,latest:latest,day:day,threeMonth:d3,vol20:v20,vol6m:v126,delivery:del,market:m};
}
function ratingScore(rating,outlook){
 var map={"AAA":100,"AA+":96,"AA":92,"AA-":87,"A+":82,"A":76,"A-":70,"BBB+":62,"BBB":55,"BBB-":48,"BB":30,"B":15,"UNRATED":50};
 var r=map[String(rating||"").toUpperCase().replace("−","-")];if(r===undefined)return null;
 if(outlook==="Positive")r+=4;if(outlook==="Negative")r-=9;if(outlook==="Watch Negative")r-=17;return clamp(r);
}
function calculate(id){
 var c=company(id),i=c.inputs,q=quarterMetrics(id),m=marketMetrics(id),scores={},available={},details={};
 var rev=q.revYoY!==null?q.revYoY:(q.revSeq.length? q.revSeq.reduce(function(a,b){return a+b;},0)/q.revSeq.length:null);
 var pat=q.patYoY!==null?q.patYoY:(q.patSeq.length?q.patSeq.reduce(function(a,b){return a+b;},0)/q.patSeq.length:null);
 var growthParts=[rev,pat,q.rising,q.marginChange].filter(function(x){return x!==null;});
 available.Growth=growthParts.length>=2;
 if(available.Growth){scores.Growth=clamp(50+(rev||0)*.65+(pat||0)*.35+((q.rising===null?50:q.rising)-50)*.35+(q.marginChange||0)*2);details.Growth="Revenue/PAT growth, consistency and margin trend";}
 var roe=inputVal("roe",id),roce=inputVal("roce",id),margin=inputVal("operatingMargin",id),strat=inputVal("strategyScore",id),rating=ratingScore(i.rating,i.outlook||"Stable");
 var qualityParts=[];if(roe!==null)qualityParts.push(clamp(50+(roe-12)*1.5));if(roce!==null)qualityParts.push(clamp(50+(roce-15)*1.3));if(margin!==null)qualityParts.push(clamp(50+(margin-15)*1.8));if(strat!==null)qualityParts.push(clamp(strat));if(rating!==null)qualityParts.push(rating);var promoter=inputVal("promoter",id),pledge=inputVal("pledge",id);if(promoter!==null)qualityParts.push(clamp(50+(promoter-40)*.55));if(pledge!==null)qualityParts.push(clamp(100-pledge*2.2));
 available.Quality=qualityParts.length>=2;
 if(available.Quality){scores.Quality=qualityParts.reduce(function(a,b){return a+b;},0)/qualityParts.length;details.Quality="ROE, ROCE, margins, rating and management outlook";}
 var pe=inputVal("pe",id),sectorPe=inputVal("sectorPe",id),ev=inputVal("evEbitda",id),pb=inputVal("pb",id),valParts=[];
 if(pe!==null&&pe>0&&sectorPe!==null&&sectorPe>0)valParts.push(clamp(50+(sectorPe/pe-1)*55));
 else if(pe!==null&&pe>0)valParts.push(clamp(100-(pe-10)*1.6));
 if(ev!==null&&ev>0)valParts.push(clamp(100-(ev-5)*4));
 if(pb!==null&&pb>0)valParts.push(clamp(100-(pb-1)*12));
 available.Valuation=valParts.length>=1;
 if(available.Valuation){scores.Valuation=valParts.reduce(function(a,b){return a+b;},0)/valParts.length;details.Valuation="P/E relative to sector, EV/EBITDA and P/B";}
 var de=inputVal("de",id),cover=inputVal("interestCover",id),cashDebt=inputVal("cashDebt",id),balanceParts=[];
 if(de!==null)balanceParts.push(clamp(100-de*35));
 if(cover!==null)balanceParts.push(clamp(cover*12));
 if(cashDebt!==null)balanceParts.push(clamp(40+cashDebt*45));
 if(q.cfoPat!==null)balanceParts.push(clamp(50+q.cfoPat*45));
 available.Balance=balanceParts.length>=2;
 if(available.Balance){scores.Balance=balanceParts.reduce(function(a,b){return a+b;},0)/balanceParts.length;details.Balance="Leverage, interest cover, cash/debt and operating cash conversion";}
 var stockRet=m.threeMonth!==null?m.threeMonth:inputVal("stockReturn",id),bench=inputVal("marketReturn",id),sector=inputVal("sectorReturn",id);
 available.Momentum=stockRet!==null&&bench!==null;
 if(available.Momentum){scores.Momentum=clamp(50+(stockRet-bench)*1.4+(sector!==null?(stockRet-sector)*.35:0));details.Momentum="Three-month relative return versus Nifty";}
 var v20=m.vol20!==null?m.vol20:inputVal("vol20",id),v6=m.vol6m!==null?m.vol6m:inputVal("vol6m",id),delivery=m.delivery!==null?m.delivery:inputVal("delivery",id);
 available.Volume=v20!==null&&v6!==null&&v6>0;
 if(available.Volume){var ratio=v20/v6;scores.Volume=clamp(50+(ratio-1)*35+(delivery!==null?(delivery-40)*.55:0));details.Volume="20-day versus six-month average volume and delivery participation";}
 var totalWeight=0,total=0,coverage=0,covered=[];
 Object.keys(weights).forEach(function(k){if(available[k]){total+=scores[k]*weights[k];totalWeight+=weights[k];coverage+=weights[k];covered.push(k);}});
 var score=totalWeight?total/totalWeight:null;
 var signal="Insufficient data";
 if(score!==null){if(coverage<40)signal="Provisional score";else if(score>=75)signal="Strong Buy";else if(score>=62)signal="Buy";else if(score>=48)signal="Hold";else if(score>=38)signal="Reduce";else signal="Sell";}
 var missing=Object.keys(weights).filter(function(k){return !available[k];});
 return {score:score,signal:signal,coverage:coverage,scores:scores,available:available,missing:missing,covered:covered,details:details,quarters:q,market:m,returns:{cagr3:inputVal("cagr3",id),cagr5:inputVal("cagr5",id),cagr10:inputVal("cagr10",id),expected:inputVal("expectedCagr",id)}};
}
function makeField(k,label,type,value){
 var html='<label>'+esc(label);
 if(type==="select"){
  var opts=k==="rating"?[""].concat(ratingOptions):["Stable","Positive","Negative","Watch Negative"];
  html+='<select data-field="'+esc(k)+'">'+opts.map(function(o){return '<option value="'+esc(o)+'" '+(String(value||"")===o?"selected":"")+'>'+(o||"Not entered")+'</option>';}).join("")+'</select>';
 }else html+='<input data-field="'+esc(k)+'" type="number" step="any" value="'+esc(value===undefined||value===null?"":value)+'" placeholder="Not entered">';
 return html+'</label>';
}
function renderFields(){
 var c=company(),i=c.inputs;
 $("fundamentalFields").innerHTML=fieldDefs.filter(function(x){return x[0]!=="rating"&&x[0]!=="outlook"&&x[0]!=="marketReturn"&&x[0]!=="sectorReturn"&&x[0]!=="strategyScore";}).map(function(x){return makeField(x[0],x[1],x[2],i[x[0]]);}).join("");
 $("qualityFields").innerHTML=[makeField("rating","Long-term credit rating","select",i.rating),makeField("outlook","Rating outlook","select",i.outlook||"Stable"),makeField("strategyScore","Management / strategy outlook (0–100)","number",i.strategyScore)].join("");
 $("marketFields").innerHTML=marketDefs.map(function(x){var v=i[x[0]];if(x[0]==="stockReturn"&&v===undefined)v=marketMetrics(selected).threeMonth;return makeField(x[0],x[1],"number",v);}).join("");
}
function renderQuarters(){
 var qs=company().quarters.map(normalizeQuarter),fields=[["quarter","Quarter"],["revenue","Revenue"],["pat","PAT"],["eps","EPS"],["margin","Op margin %"],["cfo","Cash from ops"],["netDebt","Net debt"],["notes","Source / notes"]];
 $("quarterTable").innerHTML=qs.map(function(q,idx){return "<tr>"+fields.map(function(f){return '<td><input data-q="'+idx+'" data-qfield="'+f[0]+'" value="'+esc(q[f[0]])+'" '+(f[0]==="quarter"||f[0]==="notes"?"":"type=\"number\" step=\"any\"")+'></td>';}).join("")+"</tr>";}).join("");
 var m=quarterMetrics(selected),items=[["Revenue YoY",m.revYoY],["PAT YoY",m.patYoY],["EPS YoY",m.epsYoY],["PAT rising quarters",m.rising],["Operating margin change",m.marginChange],["4Q CFO / PAT",m.cfoPat===null?null:m.cfoPat*100]];
 $("financialTrend").innerHTML=items.map(function(x){return '<div><span>'+esc(x[0])+'</span><b>'+ (x[1]===null?"Not available":fmt(x[1])+(x[0].indexOf("CFO")>=0?"%":"%"))+'</b></div>';}).join("");
}
function renderHistory(){
 var h=marketMetrics(selected).history.slice(-30).reverse();
 $("historyTable").innerHTML=h.map(function(r){return "<tr><td>"+esc(r.date)+"</td><td>"+fmt(r.close)+"</td><td>"+fmt(r.volume,0)+"</td><td>"+(r.deliveryPct===null||r.deliveryPct===undefined?"—":fmt(r.deliveryPct)+"%")+"</td><td>"+esc(r.source||company().market.source||"Imported")+"</td></tr>";}).join("");
}
function renderEvidence(){
 var a=company().evidence;
 $("evidenceList").innerHTML=a.length?a.slice().reverse().map(function(e,revIndex){var idx=a.length-1-revIndex;return '<article class="evidence"><div class="evidence-head"><b>'+esc(e.category||"Research note")+' · '+esc(e.impact||"")+'</b><button data-delete-evidence="'+idx+'">Delete</button></div><small>'+esc(e.date||"No date")+' · '+esc(e.quality||"")+'</small><p>'+esc(e.finding||"")+'</p>'+(e.url?'<a href="'+esc(e.url)+'" target="_blank" rel="noopener">Open source ↗</a>':"")+'</article>';}).join(""):"<p class=\"muted\">No evidence recorded. Add an investor presentation, filing or management commentary.</p>";
}
function renderLinks(){
 var sym=selected?selected.split(":")[1]:"";if(!sym){$("primaryLinks").innerHTML="";return;}
 var clean=sym.replace(/&/g,"");
 var links=[["NSE quote","https://www.nseindia.com/get-quotes/equity?symbol="+encodeURIComponent(clean)],["Screener financials","https://www.screener.in/company/"+encodeURIComponent(clean)+"/"],["Company investor relations","https://www.google.com/search?q="+encodeURIComponent(sym+" investor relations annual report investor presentation")],["NSE filings","https://www.google.com/search?q="+encodeURIComponent("site:nseindia.com "+sym+" financial results")],["Credit rating","https://www.google.com/search?q="+encodeURIComponent(sym+" CRISIL ICRA CARE rating rationale")]];
 $("primaryLinks").innerHTML=links.map(function(x){return '<a href="'+esc(x[1])+'" target="_blank" rel="noopener">'+esc(x[0])+' ↗</a>';}).join("");
}
function render(){
 var count=db.symbols.length;$("kpiCount").textContent=count;$("watchCount").textContent=count+" companies";
 var scores=db.symbols.map(function(id){return calculate(id);}).filter(function(x){return x.score!==null;});
 $("kpiAverage").textContent=scores.length?fmt(scores.reduce(function(a,x){return a+x.score;},0)/scores.length,1):"—";
 $("kpiCoverage").textContent=count?Math.round(db.symbols.reduce(function(a,id){return a+calculate(id).coverage;},0)/count)+"%":"0%";
 var refreshed=db.meta.refreshedAt||db.meta.importedAt||"";$("kpiRefresh").textContent=refreshed?new Date(refreshed).toLocaleString():"—";
 var filter=($("watchFilter").value||"").toUpperCase(),watch=$("watchlist");watch.innerHTML="";
 db.symbols.forEach(function(id){
  if(filter&&id.indexOf(filter)<0)return;var x=calculate(id),b=document.createElement("button");b.type="button";b.className="stock"+(id===selected?" selected":"");b.dataset.symbol=id;
  b.innerHTML='<strong>'+esc(id)+'</strong><b>'+(x.score===null?"—":fmt(x.score,1))+'</b><small>'+esc(x.signal)+' · '+x.coverage+'% coverage</small><small class="remove">Select · remove with ×</small>';
  var rm=document.createElement("span");rm.textContent="×";rm.className="remove";rm.title="Remove from watchlist";rm.style.cssText="position:absolute;right:7px;top:3px;cursor:pointer;font-size:16px";b.style.position="relative";b.appendChild(rm);watch.appendChild(b);
 });
 if(!selected||db.symbols.indexOf(selected)<0)selected=db.symbols[0]||null;
 renderSelected();
}
function renderSelected(){
 var id=selected;if(!id){$("selectedName").textContent="No company selected";$("selectedExchange").textContent="WATCHLIST EMPTY";$("selectedMeta").textContent="Add a ticker to begin.";return;}
 var c=company(id),x=calculate(id),m=x.market;
 $("selectedExchange").textContent=id.split(":")[0]+" LISTED EQUITY";$("selectedName").textContent=id.split(":")[1];$("selectedMeta").textContent=(c.market.source||"No market data imported")+" · "+(c.market.asOf||"No as-of date");
 $("mainScore").textContent=x.score===null?"—":fmt(x.score,1);$("scoreSignal").textContent=x.signal;$("mainConfidence").textContent=x.coverage+"%";
 $("signalTag").textContent=x.signal;
 $("researchConclusion").textContent=x.score===null?"No factor has enough data to calculate a score. Import price history and enter financial / valuation inputs.":(x.coverage<40?"A provisional score is available, but coverage is too low for a dependable screening signal. Add more verified data.":"The current weighted score is "+fmt(x.score,1)+"/100 ("+x.signal+"). This is a screening result based only on the populated factors; verify the underlying filings before drawing a conclusion.");
 $("missingData").innerHTML=x.missing.length?"Missing factor inputs: "+x.missing.map(function(k){return "<span>"+esc(k)+"</span>";}).join(""):"All weighted factors have inputs.";
 $("factorGrid").innerHTML=Object.keys(weights).map(function(k){var v=x.scores[k],ok=x.available[k];return '<div class="factor"><div class="factor-head"><b>'+esc(k)+' <small>'+weights[k]+'% weight</small></b><strong>'+(ok?fmt(v,1):"—")+'</strong></div><small>'+(ok?esc(x.details[k]):"Insufficient inputs")+'</small><div class="bar"><i style="width:'+(ok?v:0)+'%"></i></div></div>';}).join("");
 var r=x.returns;$("cagr3View").textContent=pct(r.cagr3);$("cagr5View").textContent=pct(r.cagr5);$("cagr10View").textContent=pct(r.cagr10);$("expectedCagrView").textContent=pct(r.expected);
 $("targetGap").textContent=r.expected===null?"Not entered":(r.expected>=12?"Above target by ":"Below target by ")+fmt(Math.abs(r.expected-12),1)+" pp";$("targetBar").style.width=r.expected===null?"0%":clamp(r.expected/20*100)+"%";
 var latest=m.latest;$("marketAsOf").textContent=latest?latest.date:"No data";$("lastClose").textContent=latest?fmt(latest.close):fmt(m.market.price);$("dayChange").textContent=pct(m.day);$("threeMonthReturn").textContent=pct(m.threeMonth!==null?m.threeMonth:inputVal("stockReturn",id));$("avgVolume").textContent=fmt(m.vol20!==null?m.vol20:inputVal("vol20",id),0);$("deliveryPct").textContent=m.delivery===null?"—":fmt(m.delivery)+"%";$("historyRows").textContent=m.history.length;
 renderFields();renderQuarters();renderHistory();renderEvidence();renderLinks();
}
function setTab(tab){activeTab=tab;document.querySelectorAll("[data-tab]").forEach(function(b){b.classList.toggle("active",b.dataset.tab===tab);});document.querySelectorAll(".tabpage").forEach(function(p){p.hidden=p.id!=="tab-"+tab;});}
function addSymbols(raw){
 var found=parseSymbols(raw);if(!found.length){notify("No valid symbols found. Try SUBROS, LT, RVNL or NSE:INFY.",true);return;}
 var before=db.symbols.length;found.forEach(function(id){if(db.symbols.indexOf(id)<0)db.symbols.push(id);company(id);});if(!selected)selected=found[0];save();render();$("symbolPaste").value="";notify((db.symbols.length-before)+" new symbol(s) added. "+found.length+" valid symbol(s) detected.");
}
function csvParse(text){
 var rows=[],row=[],cell="",q=false;for(var i=0;i<text.length;i++){var ch=text[i];if(ch==='"'){if(q&&text[i+1]==='"'){cell+='"';i++;}else q=!q;}else if(ch===","&&!q){row.push(cell);cell="";}else if((ch==="\n"||ch==="\r")&&!q){if(ch==="\r"&&text[i+1]==="\n")i++;row.push(cell);if(row.some(function(v){return String(v).trim();}))rows.push(row);row=[];cell="";}else cell+=ch;}row.push(cell);if(row.some(function(v){return String(v).trim();}))rows.push(row);return rows;
}
function dateISO(v){
 var s=String(v||"").trim();if(!s)return "";var d=new Date(s);if(!Number.isNaN(d.getTime()))return d.toISOString().slice(0,10);
 var m=s.match(/^(\d{1,2})[-/ ]([A-Za-z]{3})[-/ ](\d{4})$/);if(m){d=new Date(m[2]+" "+m[1]+", "+m[3]);if(!Number.isNaN(d.getTime()))return d.toISOString().slice(0,10);}return "";
}
function headerIndex(headers,names){for(var i=0;i<headers.length;i++){var h=String(headers[i]).toUpperCase().replace(/[^A-Z0-9]/g,"");if(names.indexOf(h)>=0)return i;}return -1;}
function importMarketFiles(files){
 var changed=0,rowsAdded=0,problems=[];
 files.forEach(function(file){
  var rows=csvParse(file.text),head=-1,ix={};
  for(var i=0;i<Math.min(rows.length,25);i++){var h=rows[i].map(function(x){return String(x).trim().toUpperCase().replace(/[^A-Z0-9]/g,"");});var si=headerIndex(h,["SYMBOL","CHSYMBOL","TCKRSYMB","SCNAME","SECURITY","SCCODE","SCODE"]);var ci=headerIndex(h,["CLOSE","CLOSEPRICE","CLSPRIC","CLOSEPRIC"]);if(si>=0&&ci>=0){head=i;ix={symbol:si,close:ci,date:headerIndex(h,["TIMESTAMP","DATE","TRADDT","DATE1"]),series:headerIndex(h,["SERIES","SCTYSRS"]),volume:headerIndex(h,["TTLTRDQNTY","TOTTRDQTY","TOTALTRADEDQUANTITY","VOLUME","TTLTRADGVOL","NOOFSHRS"]),delivery:headerIndex(h,["DELIVPER","DELIVERABLEPERCENTAGE","DELIVERY"]),delQty:headerIndex(h,["DELIVQTY","DELIVERABLEQTY","DELIVERYQUANTITY"])};break;}}
  if(head<0){problems.push(file.name+": header not recognised");return;}
  var bySymbol={};rows.slice(head+1).forEach(function(r){
   var raw=String(r[ix.symbol]||"").trim().toUpperCase(),id=cleanSymbol(raw);if(!id||db.symbols.indexOf(id)<0)return;
   var series=ix.series>=0?String(r[ix.series]||"").toUpperCase():"";if(series&&series!=="EQ"&&series!=="A")return;
   var date=dateISO(ix.date>=0?r[ix.date]:""),close=num(r[ix.close]),volume=ix.volume>=0?num(r[ix.volume]):0,delivery=ix.delivery>=0?num(r[ix.delivery]):null;
   if(delivery===null&&ix.delQty>=0&&volume>0){var dq=num(r[ix.delQty]);if(dq!==null)delivery=dq/volume*100;}
   if(!date||close===null||close<=0)return;
   if(!bySymbol[id])bySymbol[id]=[];bySymbol[id].push({date:date,close:close,volume:volume||0,deliveryPct:delivery,source:file.name});
  });
  Object.keys(bySymbol).forEach(function(id){var c=company(id),map={};c.history.forEach(function(r){map[r.date]=r;});bySymbol[id].forEach(function(r){map[r.date]=r;rowsAdded++;});c.history=Object.keys(map).map(function(k){return map[k];}).sort(function(a,b){return a.date.localeCompare(b.date);}).slice(-1500);c.market.source="Official exchange CSV";c.market.asOf=c.history[c.history.length-1].date;changed++;});
 });
 if(changed){db.meta={provider:"Official exchange CSV",importedAt:new Date().toISOString()};save();render();}
 return {changed:changed,rows:rowsAdded,problems:problems};
}
function importFinancialCsv(text){
 var rows=csvParse(text);if(rows.length<2)throw new Error("CSV has no data rows.");
 var head=rows[0].map(function(x){return String(x).toUpperCase().replace(/[^A-Z0-9]/g,"");});
 var ix={quarter:headerIndex(head,["QUARTER","PERIOD"]),revenue:headerIndex(head,["REVENUE","SALES","TOTALINCOME"]),pat:headerIndex(head,["PAT","NETPROFIT","PROFITAFTERTAX"]),eps:headerIndex(head,["EPS","EARNINGPERSHARE"]),margin:headerIndex(head,["OPERATINGMARGIN","OPM","OPMARGIN"]),cfo:headerIndex(head,["CFO","CASHFROMOPERATIONS","CASHFLOWOPERATINGACTIVITIES"]),netDebt:headerIndex(head,["NETDEBT","DEBT"])};
 var parsed=rows.slice(1).map(function(r){return {quarter:ix.quarter>=0?r[ix.quarter]:"",revenue:ix.revenue>=0?r[ix.revenue]:"",pat:ix.pat>=0?r[ix.pat]:"",eps:ix.eps>=0?r[ix.eps]:"",margin:ix.margin>=0?r[ix.margin]:"",cfo:ix.cfo>=0?r[ix.cfo]:"",netDebt:ix.netDebt>=0?r[ix.netDebt]:"",notes:"CSV import"};}).filter(function(q){return q.quarter||q.revenue||q.pat;}).slice(0,6);
 if(!parsed.length)throw new Error("No quarter rows found. Expected headers: Quarter, Revenue, PAT, EPS, Operating Margin, CFO, Net Debt.");
 var c=company();c.quarters=parsed.map(normalizeQuarter);while(c.quarters.length<6)c.quarters.push(blankQuarter());save();renderSelected();return parsed.length;
}
function download(name,data,type){var blob=new Blob([data],{type:type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);}
function cell(v){return '"'+String(v===null||v===undefined?"":v).replace(/"/g,'""')+'"';}
function backup(){download("v4-equity-research-backup.json",JSON.stringify(db,null,2),"application/json");}
function exportScores(){
 var rows=[["Symbol","Score","Signal","Coverage","Growth","Quality","Valuation","Balance","Momentum","Volume","3Y CAGR","5Y CAGR","10Y CAGR","Expected CAGR"]];
 db.symbols.forEach(function(id){var x=calculate(id),r=x.returns;rows.push([id,x.score===null?"":x.score.toFixed(2),x.signal,x.coverage].concat(["Growth","Quality","Valuation","Balance","Momentum","Volume"].map(function(k){return x.available[k]?x.scores[k].toFixed(1):"";})).concat([r.cagr3,r.cagr5,r.cagr10,r.expected]));});
 download("v4-equity-scores.csv",rows.map(function(r){return r.map(cell).join(",");}).join("\n"),"text/csv");
}
function apiKey(){try{return sessionStorage.getItem(SESSION_KEY)||"";}catch(e){return "";}}
function rowsFromApi(p){if(Array.isArray(p))return p;if(p&&Array.isArray(p.data))return p.data;if(p&&Array.isArray(p.rows))return p.rows;if(p&&p.data&&Array.isArray(p.data.rows))return p.data.rows;return [];}
async function apiGet(path,key){
 var headers={Accept:"application/json"};if(key)headers.Authorization="Bearer "+key;
 var response=await fetch("https://api.tejhq.dev"+path,{headers:headers,cache:"no-store"}),body=null;try{body=await response.json();}catch(e){}
 if(!response.ok){var message=body&&((body.error&&body.error.message)||body.message||body.error);throw new Error(message||("TejHQ HTTP "+response.status));}return body;
}
function ago(days){var d=new Date();d.setUTCDate(d.getUTCDate()-days);return d.toISOString().slice(0,10);}
async function refreshOne(id,key){
 var p=id.split(":"),ex=p[0].toLowerCase(),sym=p.slice(1).join(":"),from=ago(400),to=new Date().toISOString().slice(0,10);
 var body=await apiGet("/v1/ohlcv/"+encodeURIComponent(ex)+"/"+encodeURIComponent(sym)+"?from="+from+"&to="+to,key);
 var history=rowsFromApi(body).map(function(r){return {date:String(r.date||r.trading_date||"").slice(0,10),close:num(r.close??r.close_price),volume:num(r.volume??r.total_volume??r.total_traded_quantity)||0,deliveryPct:null,source:"TejHQ EOD"};}).filter(function(r){return /^\d{4}-\d{2}-\d{2}$/.test(r.date)&&r.close!==null&&r.close>0;}).sort(function(a,b){return a.date.localeCompare(b.date);});
 if(!history.length)throw new Error("No valid OHLCV rows for "+id+". Confirm the exchange symbol.");
 var c=company(id),map={};c.history.forEach(function(r){map[r.date]=r;});history.forEach(function(r){map[r.date]=Object.assign({},map[r.date]||{},r);});
 c.history=Object.keys(map).map(function(k){return map[k];}).sort(function(a,b){return a.date.localeCompare(b.date);}).slice(-1500);
 var adjustedReturn=null;
 if(key){
  try{var dp=await apiGet("/v1/delivery/"+encodeURIComponent(ex)+"/"+encodeURIComponent(sym)+"?from="+from+"&to="+to,key),ds=rowsFromApi(dp);ds.forEach(function(r){var d=String(r.date||"").slice(0,10),pct=num(r.delivery_pct);if(pct!==null){var row=c.history.find(function(x){return x.date===d;});if(row)row.deliveryPct=pct;}});}catch(e){if(/401|unauthor|invalid|key|required/i.test(e.message))throw new Error("TejHQ free API key was rejected while fetching delivery data. Re-enter a valid key.");throw e;}
  try{var ap=await apiGet("/v1/adjusted/"+encodeURIComponent(ex)+"/"+encodeURIComponent(sym)+"?from="+from+"&to="+to,key),ar=rowsFromApi(ap).map(function(r){return {date:String(r.date||"").slice(0,10),close:num(r.adj_close??r.adjusted_close)};}).filter(function(r){return /^\d{4}-\d{2}-\d{2}$/.test(r.date)&&r.close!==null&&r.close>0;}).sort(function(a,b){return a.date.localeCompare(b.date);});if(ar.length>=63){var al=ar[ar.length-1],ao=ar[ar.length-63];if(ao.close)adjustedReturn=(al.close/ao.close-1)*100;}}catch(e){if(/401|unauthor|invalid|key|required/i.test(e.message))throw new Error("TejHQ free API key was rejected while fetching adjusted prices. Re-enter a valid key.");throw e;}
 }
 var latest=c.history[c.history.length-1];c.market={source:"TejHQ official exchange EOD API",asOf:latest.date,price:latest.close,stockReturn3m:adjustedReturn};
 return {symbol:id,rows:history.length,date:latest.date};
}
async function refreshSymbols(ids){
 var key=apiKey();if(!ids.length){notify("Select a company first.",true);return;}
 $("connectionState").textContent=key?"Key active · session only":"Keyless mode";
 setMarketStatus("Connecting to TejHQ for "+ids.length+" symbol(s)…");
 var done=0,failed=[];
 for(var i=0;i<ids.length;i++){
  try{var r=await refreshOne(ids[i],key);done++;db.meta={provider:"TejHQ EOD",refreshedAt:new Date().toISOString()};save();render();setMarketStatus("Updated "+r.symbol+" — "+r.rows+" rows, latest "+r.date+". ("+done+"/"+ids.length+")");}
  catch(e){failed.push(ids[i]+": "+e.message);setMarketStatus("Refresh issue: "+failed[failed.length-1],true);}
  if(i<ids.length-1)await new Promise(function(resolve){setTimeout(resolve,2200);});
 }
 db.meta={provider:"TejHQ EOD",refreshedAt:new Date().toISOString(),success:done,failed:failed.length};save();render();
 if(done){setMarketStatus("Refresh finished: "+done+" updated, "+failed.length+" failed."+(failed.length?" First issue: "+failed[0]:""),failed.length>0);notify("Market refresh complete: "+done+" updated; "+failed.length+" failed.",failed.length>0);}
 else{setMarketStatus("No symbols updated. "+(failed[0]||"No response from provider."),true);notify("TejHQ refresh failed. Check key, symbol and provider availability.",true);}
}
function selfTest(){
 var tests=[["SUBROS\nLT\nRVNL\nPRAJ\nHEG",5],["| NSE:ACLGATI |\n| NSE:ADANIENT |",2],["Symbol,Company\nNSE:LT,Large Cap",1],["1. SUBROS\n2) RVNL",2]];
 return tests.every(function(t){return parseSymbols(t[0]).length===t[1];});
}
function bind(id,event,fn){var el=$(id);if(el)el.addEventListener(event,fn);}
function init(){
 bind("addSymbolsBtn","click",function(){addSymbols($("symbolPaste").value);});
 bind("clearPasteBtn","click",function(){$("symbolPaste").value="";});
 bind("addSingleBtn","click",function(){addSymbols($("singleSymbol").value);$("singleSymbol").value="";});
 bind("singleSymbol","keydown",function(e){if(e.key==="Enter"){e.preventDefault();$("addSingleBtn").click();}});
 bind("loadDefaultsBtn","click",function(){DEFAULTS.map(cleanSymbol).forEach(function(id){if(db.symbols.indexOf(id)<0)db.symbols.push(id);company(id);});if(!selected)selected=db.symbols[0];save();render();notify("Starter watchlist loaded. "+db.symbols.length+" symbols.");});
 bind("watchFilter","input",function(){render();});
 bind("removeAllBtn","click",function(){if(confirm("Clear the visible watchlist? Saved company research remains in this browser backup.")){db.symbols=[];selected=null;save();render();}});
 $("watchlist").addEventListener("click",function(e){var b=e.target.closest("[data-symbol]");if(!b)return;var id=b.dataset.symbol;if(e.target.classList.contains("remove")&&e.target.textContent==="×"){if(confirm("Remove "+id+" from the watchlist? Saved research remains in this browser.")){db.symbols=db.symbols.filter(function(x){return x!==id;});selected=db.symbols[0]||null;save();render();}}else{selected=id;render();}});
 document.querySelectorAll("[data-tab]").forEach(function(b){b.addEventListener("click",function(){setTab(b.dataset.tab);});});
 bind("saveFinancialsBtn","click",function(){document.querySelectorAll("[data-q]").forEach(function(el){company().quarters[Number(el.dataset.q)][el.dataset.qfield]=el.value;});save();renderSelected();notify("Six-quarter financial history saved and scores recalculated.");});
 bind("financialTemplateBtn","click",function(){var rows=[["Quarter","Revenue","PAT","EPS","Operating Margin","CFO","Net Debt"],["Q2 FY27","","","","","",""],["Q1 FY27","","","","","",""],["Q4 FY26","","","","","",""],["Q3 FY26","","","","","",""],["Q2 FY26","","","","","",""],["Q1 FY26","","","","","",""]];download("financials-six-quarter-template.csv",rows.map(function(r){return r.map(cell).join(",");}).join("\n"),"text/csv");});
 bind("financialImportBtn","click",function(){$("financialFile").click();});
 bind("financialFile","change",async function(e){var f=e.target.files[0];if(!f)return;try{var n=importFinancialCsv(await f.text());notify("Imported "+n+" quarterly records.");}catch(err){notify(err.message,true);}e.target.value="";});
 bind("saveFundamentalsBtn","click",function(){document.querySelectorAll("#fundamentalFields [data-field],#qualityFields [data-field]").forEach(function(el){company().inputs[el.dataset.field]=el.value;});save();render();notify("Fundamentals saved and score recalculated.");});
 bind("saveMarketBtn","click",function(){document.querySelectorAll("#marketFields [data-field]").forEach(function(el){company().inputs[el.dataset.field]=el.value;});save();render();notify("Market inputs saved.");});
 bind("marketCsvBtn","click",function(){$("marketFile").click();});
 bind("marketFile","change",async function(e){var files=Array.from(e.target.files||[]);if(!files.length)return;try{var loaded=await Promise.all(files.map(async function(f){return {name:f.name,text:await f.text()};}));var r=importMarketFiles(loaded);notify("Imported "+r.rows+" daily records for "+r.changed+" symbol/file groups."+(r.problems.length?" "+r.problems.join("; "):""),r.changed===0);}catch(err){notify("Market CSV import failed: "+err.message,true);}e.target.value="";});
 bind("addEvidenceBtn","click",function(){
  var finding=$("evidenceFinding").value.trim(),url=$("evidenceUrl").value.trim();if(!finding){notify("Enter the finding or strategy note first.",true);return;}if(url){try{var u=new URL(url);if(u.protocol!=="https:"&&u.protocol!=="http:")throw Error();}catch(e){notify("Enter a valid http/https source URL.",true);return;}}
  company().evidence.push({category:$("evidenceCategory").value,date:$("evidenceDate").value,url:url,finding:finding,quality:$("evidenceQuality").value,impact:$("evidenceImpact").value});$("evidenceFinding").value="";$("evidenceUrl").value="";save();renderSelected();notify("Evidence record saved.");
 });
 $("evidenceList").addEventListener("click",function(e){var b=e.target.closest("[data-delete-evidence]");if(!b)return;company().evidence.splice(Number(b.dataset.deleteEvidence),1);save();renderSelected();notify("Evidence record removed.");});
 bind("saveKeyBtn","click",function(){var key=$("apiKey").value.trim();if(key&&!/^tej_live_[A-Za-z0-9_-]+$/.test(key)){setMarketStatus("Key format not recognised. Copy the full key from TejHQ.",true);return;}try{if(key)sessionStorage.setItem(SESSION_KEY,key);else sessionStorage.removeItem(SESSION_KEY);$("apiKey").value="";$("connectionState").textContent=key?"Key active · session only":"Keyless mode";setMarketStatus(key?"TejHQ key saved in this tab session only.":"No key saved; keyless mode will be used.");}catch(e){setMarketStatus("Could not store session key: "+e.message,true);}});
 bind("clearKeyBtn","click",function(){try{sessionStorage.removeItem(SESSION_KEY);$("apiKey").value="";$("connectionState").textContent="Not connected";setMarketStatus("Session key cleared.");}catch(e){setMarketStatus("Could not clear session key.",true);}});
 bind("refreshOneBtn","click",function(){if(!selected){notify("Select a share first.",true);return;}refreshSymbols([selected]);});
 bind("refreshAllBtn","click",function(){if(!db.symbols.length){notify("Watchlist is empty.",true);return;}if(confirm("Refresh "+db.symbols.length+" symbols from TejHQ EOD? This can take several minutes on keyless mode."))refreshSymbols(db.symbols.slice());});
 bind("exportBtn","click",exportScores);bind("backupBtn","click",backup);bind("backupBottomBtn","click",backup);
 bind("restoreBtn","click",function(){$("restoreFile").click();});
 bind("restoreFile","change",async function(e){var f=e.target.files[0];if(!f)return;try{var d=JSON.parse(await f.text());if(!Array.isArray(d.symbols)||!d.companies)throw new Error("Not a V4 research backup.");db=d;db.symbols=Array.from(new Set(db.symbols.map(cleanSymbol).filter(Boolean)));db.schemaVersion=5;selected=db.symbols[0]||null;save();render();notify("Backup restored.");}catch(err){notify("Restore failed: "+err.message,true);}e.target.value="";});
 bind("resetBtn","click",function(){if(confirm("Delete all V4 local research and restore the starter watchlist? Download a backup first if needed.")){localStorage.removeItem(DB_KEY);db={schemaVersion:5,symbols:DEFAULTS.map(cleanSymbol),companies:{},meta:{}};selected=db.symbols[0];save();render();notify("Local data reset; starter watchlist restored.");}});
 window.addEventListener("error",function(e){notify("Application error: "+(e.message||"unknown JavaScript error"),true);});
 window.addEventListener("unhandledrejection",function(e){notify("Application error: "+(e.reason&&e.reason.message||String(e.reason)),true);});
 $("connectionState").textContent=apiKey()?"Key active · session only":"Not connected";
 render();setTab("dashboard");
 if(!selfTest())notify("Watchlist parser self-test failed. Please report this.",true);else notify("V5 research workspace loaded. Watchlist and scoring engine ready.");
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();