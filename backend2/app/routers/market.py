import asyncio
from datetime import datetime, timezone
from fastapi import APIRouter, Body, Query, WebSocket, WebSocketDisconnect
from app.engines.e2_data import find_company_by_symbol, get_mongo_db, load_indian_companies
from app.services.gemini_service import GeminiFinancialService
from app.services.market_service import BENCHMARK_QUOTES, MarketService

router = APIRouter()


@router.get("/market/instruments")
def get_instruments(exchange: str = Query(default="")):
    items = [
        {"id": i + 1, "symbol": sym, "instrumentName": meta["name"], "exchange": meta["exchange"]}
        for i, (sym, meta) in enumerate(BENCHMARK_QUOTES.items())
        if not exchange or meta["exchange"] == exchange.upper()
    ]
    return {"success": True, "count": len(items), "data": items}


@router.get("/market/indices")
def get_indices():
    indices = MarketService.get_indices()
    return {
        "success": True,
        "count": len(indices),
        "data": indices,
        "metadata": {
            "source": "FinTrace FastAPI Indian Market Indices Engine",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    }


@router.get("/market/quotes")
def get_quotes(symbols: str = Query(default="")):
    target_syms = [s.strip().upper() for s in symbols.split(",") if s.strip()] if symbols else list(BENCHMARK_QUOTES.keys())
    quotes = [MarketService.get_quote(s) for s in target_syms]
    return {
        "success": True,
        "count": len(quotes),
        "data": quotes,
        "metadata": {"feedStatus": "CONNECTED", "timestamp": datetime.now(timezone.utc).isoformat()},
    }


@router.get("/market/candles/{instrument_id}")
def get_candles(instrument_id: int, timeframe: str = Query(default="1d")):
    bars = MarketService.get_candles(instrument_id)
    return {
        "success": True,
        "instrumentId": instrument_id,
        "timeframe": timeframe,
        "count": len(bars),
        "data": bars,
        "metadata": {"isAdjusted": False, "retrievalTimestamp": datetime.now(timezone.utc).isoformat()},
    }


@router.get("/market/status")
def get_market_status():
    return {
        "success": True,
        "status": "OPERATIONAL",
        "feedHealth": {"status": "STANDBY_LIVE", "provider": "FASTAPI_MARKET_ENGINE"},
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/market/coverage")
def get_market_coverage():
    return {
        "success": True,
        "coverage": {
            "supportedExchanges": ["NSE", "BSE"],
            "indicesCount": 5,
            "supportedIndices": ["NIFTY 50", "SENSEX", "NIFTY BANK", "NIFTY IT", "INDIA VIX"],
            "nseEquitiesTracked": len(load_indian_companies()),
        },
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/market/fundamentals/{symbol}")
def get_fundamentals(symbol: str):
    return MarketService.get_fundamentals(symbol)


@router.get("/companies/{identifier}/filings")
def get_company_filings(identifier: str):
    sym = identifier.strip().upper()
    filings = []
    try:
        db = get_mongo_db()
        if db is not None:
            filings = list(db["filings"].find({"companySymbol": sym}, {"_id": 0}))
    except Exception:
        pass
    return {"success": True, "identifier": identifier, "count": len(filings), "data": filings}


@router.get("/companies/{company_id}/market-overview")
def get_company_overview(company_id: int):
    return {"success": True, "data": {"companyId": company_id, "quote": MarketService.get_quote("RELIANCE")}}


@router.get("/companies/{company_id}/financials")
def get_company_financials(company_id: int):
    return {"success": True, "companyId": company_id, "count": 0, "data": []}


@router.get("/market/indian-stocks/quote/{symbol}")
def get_indian_stock_quote(symbol: str):
    return {"success": True, "provider": "FastAPI-IndianStocks", "data": MarketService.get_quote(symbol)}


@router.get("/market/indian-stocks/search")
def search_indian_stocks(q: str = Query(default="")):
    qu = q.strip().upper()
    if not qu:
        return {"success": True, "count": 0, "data": []}
    matches = [c for c in load_indian_companies() if qu in c.get("symbol", "").upper() or qu in c.get("name", "").upper()][:15]
    return {"success": True, "count": len(matches), "data": matches}


@router.get("/market/nse-mcp/tools")
def get_nse_mcp_tools():
    tools = [
        {"name": "get_bhavcopy", "description": "Fetch NSE daily Capital Market Bhavcopy"},
        {"name": "get_equity_quote", "description": "Fetch NSE spot equity quote & circuit band"},
    ]
    return {"success": True, "count": len(tools), "tools": tools}


@router.post("/market/nse-mcp/call")
def call_nse_mcp_tool(payload: dict = Body(...)):
    name = payload.get("name", "get_equity_quote")
    args = payload.get("arguments", {})
    sym = args.get("symbol", "RELIANCE")
    return {"success": True, "tool": name, "result": MarketService.get_quote(sym)}


@router.get("/market/statements/balancesheet/{symbol}")
def get_balance_sheet(symbol: str):
    return {
        "success": True,
        "symbol": symbol.upper(),
        "data": {"borrowings": "42,100", "total_liabilities": "1,85,400", "fixed_assets": "1,12,000", "total_assets": "3,40,200"},
    }


@router.get("/market/statements/quarterly/{symbol}")
def get_quarterly_statement(symbol: str):
    fund = MarketService.get_fundamentals(symbol)
    first = fund["quarterly"][0] if fund["quarterly"] else {}
    return {
        "success": True,
        "symbol": symbol.upper(),
        "data": {
            "sales": str(first.get("sales", 45000)),
            "expenses": str(first.get("expenses", 36000)),
            "operating_profit": str(first.get("operatingProfit", 9000)),
            "opm": str(first.get("opmPercent", 20.0)),
            "net_profit": str(first.get("netProfit", 6000)),
            "eps": str(first.get("eps", 24.5)),
        },
    }


@router.get("/market/corporate-actions/{symbol}")
def get_corporate_actions(symbol: str):
    return {
        "success": True,
        "symbol": symbol.upper(),
        "count": 1,
        "data": [{"type": "DIVIDEND", "title": f"{symbol.upper()} Final Dividend FY24", "exDate": "2024-08-19", "value": "₹10.00"}],
    }


@router.get("/market/trending")
def get_trending():
    top = ["RELIANCE", "TCS", "HDFCBANK", "INFY", "TATAMOTORS", "SUNPHARMA"]
    return {"success": True, "count": len(top), "data": [MarketService.get_quote(s) for s in top]}


@router.get("/market/news")
async def get_news():
    items = await MarketService.get_market_news()
    return {"success": True, "count": len(items), "data": items}


@router.post("/market/ai-scripting/synthesize")
async def ai_synthesize(payload: dict = Body(...)):
    sym = payload.get("symbol", "RELIANCE").upper()
    comp = find_company_by_symbol(sym)
    data = await GeminiFinancialService().synthesize_report(
        {
            "symbol": sym,
            "name": payload.get("name") or (comp["name"] if comp else f"{sym} Limited"),
            "sector": payload.get("sector") or (comp["sector"] if comp else "Indian Equities"),
        }
    )
    return {"success": True, "symbol": sym, "data": data}


@router.post("/market/ai-scripting/expand-query")
async def ai_expand_query(payload: dict = Body(...)):
    data = await GeminiFinancialService().expand_query(payload.get("query", ""))
    return {"success": True, "data": data}


@router.get("/market/ai-scripting/explain/{symbol}")
def ai_explain(symbol: str, metric: str = Query(default="ROCE"), value: str = Query(default="24.5%")):
    return {
        "success": True,
        "symbol": symbol.upper(),
        "metric": metric,
        "value": value,
        "explanation": f"{symbol.upper()} {metric} at {value} indicates strong capital efficiency relative to NSE peers.",
    }


@router.websocket("/market/stream")
async def market_stream(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            ticks = [MarketService.get_quote(s) for s in ["NIFTY 50", "RELIANCE", "TCS", "HDFCBANK", "INFY"]]
            await websocket.send_json({"type": "MARKET_TICKS", "data": ticks})
            await asyncio.sleep(3.0)
    except WebSocketDisconnect:
        pass
