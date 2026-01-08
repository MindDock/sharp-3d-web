from fastapi import FastAPI, UploadFile, File
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import os
import shutil

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev only
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup directories
UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Mount static files
app.mount("/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")

@app.get("/")
def read_root():
    return {"message": "Sharp 3D Backend Running"}

@app.get("/api/models")
def list_models():
    """List all available PLY models in the outputs folder."""
    models = []
    if os.path.exists(OUTPUT_DIR):
        for folder in os.listdir(OUTPUT_DIR):
            folder_path = os.path.join(OUTPUT_DIR, folder)
            if os.path.isdir(folder_path):
                for file in os.listdir(folder_path):
                    if file.endswith(".ply") or file.endswith(".splat"):
                        models.append({
                            "id": folder,
                            "name": file,
                            "url": f"/outputs/{folder}/{file}"
                        })
    return {"models": models}

@app.post("/api/upload")
async def upload_image(file: UploadFile = File(...)):
    # 1. Save uploaded file
    file_id = os.path.splitext(file.filename)[0] + "_" + os.urandom(4).hex()
    input_dir = os.path.join(UPLOAD_DIR, file_id)
    output_dir = os.path.join(OUTPUT_DIR, file_id)
    os.makedirs(input_dir, exist_ok=True)
    os.makedirs(output_dir, exist_ok=True) # Sharp expects existing or creates it? CLI says -o
    
    file_path = os.path.join(input_dir, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # 2. Run sharp predict
    # sharp predict -i input_dir -o output_dir
    # Note: sharp might require specific input structure or file formats.
    import subprocess
    cmd = ["sharp", "predict", "-i", input_dir, "-o", output_dir]
    
    # For dev/mocking if sharp fails or takes too long on first run
    print(f"Running command: {' '.join(cmd)}")
    try:
        subprocess.run(cmd, check=True)
    except subprocess.CalledProcessError as e:
        return {"error": str(e), "status": "failed"}

    # 3. Find generated file
    # Expecting .ply or .splat in output_dir
    generated_files = os.listdir(output_dir)
    target_file = None
    for f in generated_files:
        if f.endswith(".ply") or f.endswith(".splat"):
            target_file = f
            break
            
    if not target_file:
         return {"error": "No output file generated", "status": "failed"}

    # Return URL to the generated file
    # file_url = f"http://localhost:8000/outputs/{file_id}/{target_file}"
    return {
        "filename": file.filename, 
        "status": "completed", 
        "model_url": f"/outputs/{file_id}/{target_file}"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
