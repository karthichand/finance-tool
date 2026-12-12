#!/usr/bin/env python3
"""Daily, best-effort public-market snapshot for the V4 Indian Equity Research Platform.
Yahoo Finance is an unofficial secondary feed; every field carries source/as-of metadata.
Unavailable values are omitted, never fabricated.
"""
import json, math, os, time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
import pandas as pd
import yfinance as yf

SYMBOLS = [
"SUBROS","LT","RVNL","PRAJ","HEG","ACLGATI","ADANIENT","ADANIPORTS","AFFLE","AIIL","APOLLOTYRE","ARE&M","AWFIS","BEL","BHEL","CGPOWER","CPSEETF","CYIENT","CYIENTDLM","DCXINDIA","DLF","EPACK","FEDERALBNK","GMRAIRPORT","GODREJIND","GOLDBETA","ICICIPRULI","INFY","IRCON","IRISDOREME","JSWENERGY","JWL","JYOTISTRUC","KALYANKJIL","LEMONTREE","LOKESHMACH","MANAPPURAM","MEDIASSIST","NCC","NHPC","NTPC","OLECTRA","PFC","POONAWALLA","PRAJIND","PRESTIGE","PURVA","RADICO","RAILTEL","RHFL","RPOWER","SILVER1","SJVN","SULA","TATAMOTORS","TATAMTRDVR","TATAPOWER","TITAN","TRIDENT","WELCORP","WELSPUNLIV","DCG","SMCGLOBAL","MOTILALOFS","HINDCOPPER","AARTIIND","AGI","GHCL","GRAPHITE","HBLENGINE","IREDA","JIOFIN","JSWINFRA","LXCHEM","MANINDS","NMDC","POWERGRID","RCF","SEQUENT","SHYAMMETL","SIGNATURE","TRENT"
]
SECTOR_INDEX = {
 "Technology":"^CNXIT", "Information Technology":"^CNXIT",
 "Financial Services":"^NSEBANK", "Financial":"^NSEBANK", "Banks":"^NSEBANK",
 "Healthcare":"^CNXPHARMA", "Health Care":"^CNXPHARMA", "Pharmaceuticals":"^CNXPHARMA",
 "Consumer Cyclical":"^CNXAUTO", "Automotive":"^CNXAUTO",
 "Basic Materials":"^CNXMETAL", "Materials":"^CNXMETAL", "Metals":"^CNXMETAL",
 "Real Estate":"^CNXREALTY", "Utilities":"^CNXENERGY", "Energy":"^CNXENERGY",
 "Consumer Defensive":"^CNXFMCG", "Industrials":"^CNXINFRA"
}
def clean(x):
    try:
        x=float(x)
        return x if math.isfinite(x) else None
    except (TypeError, ValueError): return None
def pick(frame, names):
    if frame is None or frame.empty: return None
    lookup={str(i).strip().lower():i for i in frame.index}
    for name in names:
        key=lookup.get(name.lower())
        if key is not None:
            vals=frame.loc[key].dropna()
            if len(vals): return vals
    return None
def as_crore(v, currency):
    v=clean(v)
    if v is None: return None
    return v/1e7 if currency=="INR" else v
def hist_metrics(ticker):
    h=ticker.history(period="6mo", interval="1d", auto_adjust=True, timeout=20)
    if h is None or h.empty or "Close" not in h: return {}
    h=h.dropna(subset=["Close"])
    if len(h)<2: return {}
    close=h["Close"]; vol=h["Volume"].fillna(0)
    old=close.iloc[max(0,len(close)-64)]
    return {
      "stockReturn": clean((close.iloc[-1]/old-1)*100) if old else None,
      "vol20": clean(vol.tail(20).mean()),
      "vol6m": clean(vol.mean()),
      "price": clean(close.iloc[-1]),
      "change1d": clean((close.iloc[-1]/close.iloc[-2]-1)*100),
      "marketTime": h.index[-1].isoformat()
    }
def process(symbol):
    ticker=yf.Ticker(symbol+".NS")
    errors=[]
    try: info=ticker.get_info()
    except Exception as e: info={}; errors.append("quote/fundamentals: "+str(e)[:160])
    currency=str(info.get("currency") or "INR").upper()
    try: inc=ticker.quarterly_income_stmt
    except Exception as e: inc=pd.DataFrame(); errors.append("quarterly income: "+str(e)[:120])
    try: bal=ticker.quarterly_balance_sheet
    except Exception as e: bal=pd.DataFrame(); errors.append("quarterly balance: "+str(e)[:120])
    try: cf=ticker.quarterly_cashflow
    except Exception as e: cf=pd.DataFrame(); errors.append("quarterly cashflow: "+str(e)[:120])
    rev=pick(inc,["Total Revenue","Operating Revenue"])
    pat=pick(inc,["Net Income","Net Income Common Stockholders","Net Income Continuous Operations"])
    op=pick(inc,["Operating Income"])
    cfo=pick(cf,["Operating Cash Flow","Cash Flow From Continuing Operating Activities"])
    quarters=[]
    cols=list(inc.columns)[:8] if inc is not None and not inc.empty else []
    for col in cols:
        def get(series): return clean(series.get(col)) if series is not None else None
        revenue=get(rev); profit=get(pat); operating=get(op); cash=get(cfo)
        margin=(operating/revenue*100) if operating is not None and revenue else None
        quarters.append({"q":str(col.date()) if hasattr(col,"date") else str(col),
          "revenue":as_crore(revenue,currency),"pat":as_crore(profit,currency),
          "margin":clean(margin),"cfo":as_crore(cash,currency),
          "note":"Yahoo Finance quarterly statements; secondary feed"})
    inputs={}
    if len(quarters)>=5:
        a,b=quarters[0],quarters[4]
        if a.get("revenue") is not None and b.get("revenue") not in (None,0):
            inputs["revenueGrowth"]=(a["revenue"]/b["revenue"]-1)*100
        if a.get("pat") is not None and b.get("pat") not in (None,0):
            inputs["profitGrowth"]=(a["pat"]/b["pat"]-1)*100
        margins=[q["margin"] for q in quarters if q.get("margin") is not None]
        if len(margins)>=5: inputs["marginChange"]=margins[0]-margins[4]
        profits=[q["pat"] for q in quarters if q.get("pat") is not None]
        if len(profits)>=2:
            inputs["risingShare"]=sum(profits[i]>profits[i+1] for i in range(len(profits)-1))/(len(profits)-1)*100
    for key, value in [("pe",info.get("trailingPE")),("roe",info.get("returnOnEquity"))]:
        v=clean(value)
        if v is not None: inputs[key]=v if key=="pe" else v*100
    debt=clean(info.get("debtToEquity"))
    if debt is not None: inputs["de"]=debt/100
    metrics={}
    try: metrics=hist_metrics(ticker)
    except Exception as e: errors.append("price history: "+str(e)[:140])
    for k in ("stockReturn","vol20","vol6m"):
        if metrics.get(k) is not None: inputs[k]=metrics[k]
    sector=str(info.get("sector") or "")
    return symbol,{"inputs":inputs,"quarters":quarters,"market":metrics,"sector":sector,
      "companyName":info.get("shortName") or info.get("longName") or symbol,
      "currency":currency,"source":"Yahoo Finance (unofficial secondary feed)",
      "sourceUrl":"https://finance.yahoo.com/quote/"+symbol+".NS/",
      "asOf":datetime.now(timezone.utc).isoformat(),"errors":errors}
def main():
    results={}
    with ThreadPoolExecutor(max_workers=3) as pool:
        futures=[pool.submit(process,s) for s in SYMBOLS]
        for f in as_completed(futures):
            try:
                symbol,data=f.result(); results["NSE:"+symbol]=data
                print(symbol, "quarters",len(data["quarters"]),"metrics",sorted(data["inputs"]))
            except Exception as e: print("FAILED",str(e)[:200])
    market={}
    try:
        m=hist_metrics(yf.Ticker("NIFTYBEES.NS"))
        market={"marketReturn":m.get("stockReturn"),"marketAsOf":m.get("marketTime")}
    except Exception as e: print("Market benchmark unavailable:",e)
    if market.get("marketReturn") is not None:
        for item in results.values(): item["inputs"]["marketReturn"]=market["marketReturn"]
    sector_data={}
    for sector,index_symbol in set((sector,index_symbol) for sector,index_symbol in SECTOR_INDEX.items()):
        try:
            bm=hist_metrics(yf.Ticker(index_symbol))
            if bm.get("stockReturn") is not None: sector_data[index_symbol]=bm["stockReturn"]
        except Exception as e: print("Sector benchmark unavailable",index_symbol,str(e)[:100])
    for item in results.values():
        index_symbol=SECTOR_INDEX.get(item.get("sector",""))
        if index_symbol and index_symbol in sector_data:
            item["inputs"]["sectorReturn"]=sector_data[index_symbol]
    payload={"schemaVersion":1,"generatedAt":datetime.now(timezone.utc).isoformat(),
      "provider":"Yahoo Finance unofficial secondary feed","marketBenchmark":"NIFTYBEES.NS",
      "market":market,"symbolCount":len(SYMBOLS),"companies":results,
      "limitations":["Yahoo Finance is not an NSE/BSE official feed.","Delivery percentage, credit ratings, sector median P/E, official filings and investor presentations are not supplied by this pipeline.","Unavailable fields are left blank; verify material data against exchange filings and company disclosures."]}
    with open("research-data.json","w",encoding="utf-8") as f: json.dump(payload,f,ensure_ascii=False,indent=2,default=str)
    print("Wrote research-data.json:",len(results),"of",len(SYMBOLS))
if __name__=="__main__": main()
