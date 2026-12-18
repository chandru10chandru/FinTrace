from fastapi import APIRouter, Query
from app.engines.e2_data import get_mongo_db, get_mongo_status, load_indian_companies

router = APIRouter()


@router.get("/mongo/status")
def mongo_status():
    return {"success": True, **get_mongo_status()}


@router.get("/mongo/filings")
def mongo_filings(symbol: str = Query(default=""), limit: int = Query(default=20)):
    try:
        db = get_mongo_db()
        if db is None:
            return {"success": True, "count": 0, "data": []}
        flt = {"companySymbol": symbol.upper()} if symbol.strip() else {}
        docs = list(db["filings"].find(flt, {"_id": 0}).limit(limit))
        return {"success": True, "count": len(docs), "data": docs}
    except Exception as exc:
        return {"success": False, "error": str(exc), "data": []}


@router.get("/mongo/quarters/{symbol}")
def mongo_quarters(symbol: str):
    try:
        db = get_mongo_db()
        if db is None:
            return {"success": True, "count": 0, "data": []}
        docs = list(db["quarterly_fundamentals"].find({"companySymbol": symbol.upper()}, {"_id": 0}))
        return {"success": True, "count": len(docs), "data": docs}
    except Exception as exc:
        return {"success": False, "error": str(exc), "data": []}


@router.get("/mongo/sections/{symbol}")
def mongo_sections(symbol: str):
    try:
        db = get_mongo_db()
        if db is None:
            return {"success": True, "count": 0, "data": []}
        docs = list(db["filing_sections"].find({"companySymbol": symbol.upper()}, {"_id": 0}))
        return {"success": True, "count": len(docs), "data": docs}
    except Exception as exc:
        return {"success": False, "error": str(exc), "data": []}


@router.get("/mongo/companies")
def mongo_companies(limit: int = Query(default=50)):
    data = load_indian_companies()[:limit]
    return {"success": True, "count": len(data), "data": data}


@router.post("/mongo/seed")
def mongo_seed():
    return {"success": True, "message": "Use npm run db:mongo:seed to seed full 2,644 companies universe."}
