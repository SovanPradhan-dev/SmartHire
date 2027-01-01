from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("QuesGenService is running...")


@app.get("/")
async def read_root():
    return {"Hello": "World"}


@app.api_route("/generate", methods=["GET", "POST"])
async def generate_questions():
    print("Generating questions...")
    return {"message": "Questions generated successfully"}
