from typing import Any, Dict, List, Optional
import psycopg
from app.config import settings


def check_pg_connection() -> bool:
    if not settings.DATABASE_URL:
        return False
    try:
        with psycopg.connect(settings.DATABASE_URL, connect_timeout=2) as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1")
                return True
    except Exception:
        return False


def fetch_pg_sections_for_index() -> List[Dict[str, Any]]:
    if not settings.DATABASE_URL:
        return []
    sql = """
      SELECT fs.id, c.symbol AS company_symbol, c.name AS company_name,
             f.title AS filing_title, f.fiscal_year, f.publication_date::text,
             fs.section_number, fs.section_title, fs.content, fs.sha256_hash
      FROM filing_sections fs
      JOIN filings f ON fs.filing_id = f.id
      JOIN companies c ON f.company_id = c.id
      ORDER BY c.symbol ASC, f.fiscal_year DESC, fs.section_number ASC
    """
    try:
        with psycopg.connect(settings.DATABASE_URL, connect_timeout=2) as conn:
            with conn.cursor() as cur:
                cur.execute(sql)
                cols = [d.name for d in cur.description]
                return [dict(zip(cols, row)) for row in cur.fetchall()]
    except Exception:
        return []
