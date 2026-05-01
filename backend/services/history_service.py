"""
History Service
Manages analysis history. Uses in-memory storage by default.
Set MONGODB_URI env var to enable persistent MongoDB storage.
"""

import os
import json
import logging
from typing import List, Optional, Dict, Any
from datetime import datetime

logger = logging.getLogger(__name__)

# In-memory store (thread-safe enough for single-process deployments)
_in_memory_store: Dict[str, dict] = {}


async def save_analysis(analysis_id: str, data: dict) -> bool:
    """Save an analysis result."""
    mongo_uri = os.getenv("MONGODB_URI")

    if mongo_uri:
        return await _save_to_mongo(analysis_id, data, mongo_uri)

    # Fallback: in-memory
    _in_memory_store[analysis_id] = {
        **data,
        "saved_at": datetime.utcnow().isoformat()
    }
    return True


async def get_analysis(analysis_id: str) -> Optional[dict]:
    """Retrieve a specific analysis by ID."""
    mongo_uri = os.getenv("MONGODB_URI")

    if mongo_uri:
        return await _get_from_mongo(analysis_id, mongo_uri)

    return _in_memory_store.get(analysis_id)


async def list_analyses(limit: int = 20) -> List[dict]:
    """List recent analyses (summary only)."""
    mongo_uri = os.getenv("MONGODB_URI")

    if mongo_uri:
        return await _list_from_mongo(limit, mongo_uri)

    # Return summaries sorted by timestamp
    items = list(_in_memory_store.values())
    items.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
    return items[:limit]


# ── MongoDB implementations ───────────────────────────────────────────────────

async def _save_to_mongo(analysis_id: str, data: dict, uri: str) -> bool:
    try:
        from motor.motor_asyncio import AsyncIOMotorClient
        client = AsyncIOMotorClient(uri)
        db = client["resume_analyzer"]
        collection = db["analyses"]
        await collection.replace_one(
            {"id": analysis_id},
            {**data, "id": analysis_id},
            upsert=True
        )
        return True
    except Exception as e:
        logger.error(f"MongoDB save failed: {e}")
        return False


async def _get_from_mongo(analysis_id: str, uri: str) -> Optional[dict]:
    try:
        from motor.motor_asyncio import AsyncIOMotorClient
        client = AsyncIOMotorClient(uri)
        db = client["resume_analyzer"]
        collection = db["analyses"]
        doc = await collection.find_one({"id": analysis_id}, {"_id": 0})
        return doc
    except Exception as e:
        logger.error(f"MongoDB get failed: {e}")
        return None


async def _list_from_mongo(limit: int, uri: str) -> List[dict]:
    try:
        from motor.motor_asyncio import AsyncIOMotorClient
        client = AsyncIOMotorClient(uri)
        db = client["resume_analyzer"]
        collection = db["analyses"]
        cursor = collection.find(
            {},
            {"_id": 0, "id": 1, "timestamp": 1, "candidate_name": 1,
             "overall_score": 1, "ats_score": 1,
             "matched_skills": 1, "missing_skills": 1}
        ).sort("timestamp", -1).limit(limit)
        return await cursor.to_list(length=limit)
    except Exception as e:
        logger.error(f"MongoDB list failed: {e}")
        return []
