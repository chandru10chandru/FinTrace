from typing import Optional
from pymongo import MongoClient
from pymongo.database import Database
from app.config import settings

_mongo_client: Optional[MongoClient] = None


def get_mongo_db() -> Optional[Database]:
    global _mongo_client
    if not settings.MONGODB_URI:
        return None
    if _mongo_client is None:
        _mongo_client = MongoClient(
            settings.MONGODB_URI,
            serverSelectionTimeoutMS=5000,
            connectTimeoutMS=5000,
        )
    return _mongo_client["fintrace_db"]


def get_mongo_status() -> dict:
    try:
        db = get_mongo_db()
        if db is None:
            return {"connected": False, "error": "MONGODB_URI not configured"}
        db.command("ping")
        return {
            "connected": True,
            "database": "fintrace_db",
            "collections": {
                "companies": db["companies"].count_documents({}),
                "filings": db["filings"].count_documents({}),
                "filing_sections": db["filing_sections"].count_documents({}),
                "quarterly_fundamentals": db["quarterly_fundamentals"].count_documents({}),
                "corporate_actions": db["corporate_actions"].count_documents({}),
                "market_quotes": db["market_quotes"].count_documents({}),
            },
        }
    except Exception as exc:
        return {"connected": False, "error": str(exc)}
