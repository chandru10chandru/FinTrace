from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Query
from app.engines.e2_data import find_company_by_symbol, load_indian_companies
from app.services.market_service import MarketService

router = APIRouter()


@router.get("/companies")
def get_companies(
    q: str = Query(default=""),
    sector: str = Query(default=""),
    limit: int | None = Query(default=None),
    page: int = Query(default=1),
):
    companies = load_indian_companies()
    filtered = companies

    if q.strip():
        qu = q.strip().upper()
        filtered = [
            c
            for c in filtered
            if qu in c.get("symbol", "").upper()
            or qu in c.get("name", "").upper()
            or qu in str(c.get("isin", "")).upper()
        ]

    if sector.strip() and sector.upper() != "ALL":
        su = sector.strip().upper()
        filtered = [c for c in filtered if su in c.get("sector", "").upper()]

    total = len(filtered)
    if limit is not None and limit > 0:
        p = max(1, page)
        start = (p - 1) * limit
        filtered = filtered[start : start + limit]

    return {
        "success": True,
        "count": total,
        "data": filtered,
        "universe": "ALL_INDIAN_LISTED_EQUITIES_NSE_BSE",
        "metadata": {
            "totalListedIndianEquities": len(companies),
            "source": "FinTrace FastAPI Indian Security Master",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    }


@router.get("/companies/{symbol}")
def get_company_by_symbol(symbol: str):
    sym = symbol.strip().upper()
    comp = find_company_by_symbol(sym)
    if not comp:
        raise HTTPException(status_code=404, detail=f"Company '{sym}' not found in Indian listed universe")
    quote = MarketService.get_quote(sym)
    return {
        "success": True,
        "data": {**comp, "liveQuote": quote},
        "metadata": {
            "source": "FinTrace FastAPI Corporate Intelligence Master",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    }
