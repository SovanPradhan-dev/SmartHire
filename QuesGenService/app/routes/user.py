from fastapi import APIRouter


router = APIRouter()

@router.get("/user")
async def read_user():
    return {"user": "John Doe"}