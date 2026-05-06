from fastapi import APIRouter, HTTPException
from bson import ObjectId
from datetime import datetime
from database import jobs_collection
from models import JobIn, StageUpdate, NotesUpdate, ScoreRequest
from services.scraper import scrape_job
from services.ai import extract_job_data, score_job

router = APIRouter()

def fix_id(doc):
    doc["id"] = str(doc["_id"])
    del doc["_id"]
    return doc

@router.post("/scrape")
async def scrape(payload: dict):
    url = payload.get("url")
    if not url:
        raise HTTPException(400, "URL required")
    raw_text = await scrape_job(url)
    job_data = await extract_job_data(raw_text, url)
    return job_data

@router.post("/")
async def create_job(job: JobIn):
    now = datetime.utcnow()
    doc = job.model_dump()
    doc["created_at"] = now
    doc["updated_at"] = now
    doc["match_score"] = None
    doc["match_gaps"] = []
    result = await jobs_collection.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    del doc["_id"]
    return doc

@router.get("/stats")
async def get_stats():
    total = await jobs_collection.count_documents({})
    pipeline = [{"$group": {"_id": "$stage", "count": {"$sum": 1}}}]
    stages = await jobs_collection.aggregate(pipeline).to_list(10)
    return {"total": total, "by_stage": stages}

@router.get("/")
async def list_jobs(stage: str = None, search: str = None):
    query = {}
    if stage:
        query["stage"] = stage
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"company": {"$regex": search, "$options": "i"}}
        ]
    cursor = jobs_collection.find(query).sort("created_at", -1)
    jobs = await cursor.to_list(100)
    return [fix_id(j) for j in jobs]

@router.get("/{id}")
async def get_job(id: str):
    job = await jobs_collection.find_one({"_id": ObjectId(id)})
    if not job:
        raise HTTPException(404, "Job not found")
    return fix_id(job)

@router.patch("/{id}/stage")
async def update_stage(id: str, body: StageUpdate):
    valid = ["saved", "applied", "interview", "offer", "rejected"]
    if body.stage not in valid:
        raise HTTPException(400, "Invalid stage")
    await jobs_collection.update_one(
        {"_id": ObjectId(id)},
        {"$set": {"stage": body.stage, "updated_at": datetime.utcnow()}}
    )
    return {"success": True}

@router.patch("/{id}/notes")
async def update_notes(id: str, body: NotesUpdate):
    await jobs_collection.update_one(
        {"_id": ObjectId(id)},
        {"$set": {"notes": body.notes, "updated_at": datetime.utcnow()}}
    )
    return {"success": True}

@router.post("/{id}/score")
async def score(id: str, body: ScoreRequest):
    job = await jobs_collection.find_one({"_id": ObjectId(id)})
    if not job:
        raise HTTPException(404, "Job not found")
    result = await score_job(job["skills"], body.user_skills)
    await jobs_collection.update_one(
        {"_id": ObjectId(id)},
        {"$set": {"match_score": result["score"], "match_gaps": result["gaps"], "updated_at": datetime.utcnow()}}
    )
    return result

@router.delete("/{id}")
async def delete_job(id: str):
    await jobs_collection.delete_one({"_id": ObjectId(id)})
    return {"success": True}