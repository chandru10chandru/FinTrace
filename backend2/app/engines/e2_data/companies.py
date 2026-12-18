import json
from pathlib import Path
from typing import Any, Dict, List, Optional

_DATA_FILE = Path(__file__).resolve().parents[4] / "frontend" / "src" / "data" / "indian-companies-master.json"

_COMPANIES_CACHE: Optional[List[Dict[str, Any]]] = None
_SYMBOL_INDEX: Dict[str, Dict[str, Any]] = {}


def load_indian_companies() -> List[Dict[str, Any]]:
    global _COMPANIES_CACHE, _SYMBOL_INDEX
    if _COMPANIES_CACHE is not None:
        return _COMPANIES_CACHE

    if _DATA_FILE.exists():
        with open(_DATA_FILE, "r", encoding="utf-8") as f:
            _COMPANIES_CACHE = json.load(f)
    else:
        _COMPANIES_CACHE = [
            {"id": 1, "symbol": "RELIANCE", "name": "Reliance Industries Limited", "sector": "Energy", "industry": "Oil & Gas"},
            {"id": 2, "symbol": "TCS", "name": "Tata Consultancy Services Limited", "sector": "Technology", "industry": "IT Services"},
            {"id": 3, "symbol": "HDFCBANK", "name": "HDFC Bank Limited", "sector": "Financial Services", "industry": "Banking"},
            {"id": 4, "symbol": "INFY", "name": "Infosys Limited", "sector": "Technology", "industry": "IT Services"},
        ]

    _SYMBOL_INDEX = {c["symbol"].upper(): c for c in _COMPANIES_CACHE if "symbol" in c}
    return _COMPANIES_CACHE


def find_company_by_symbol(symbol: str) -> Optional[Dict[str, Any]]:
    load_indian_companies()
    return _SYMBOL_INDEX.get(symbol.strip().upper())
