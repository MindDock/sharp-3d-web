# Sharp 3D Web

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Sharp 3D Web** is an interactive web application that generates 3D Gaussian Splats from single images using Apple's [ml-sharp](https://github.com/apple/ml-sharp) and displays them with head-tracking parallax effects powered by [Mediapipe](https://mediapipe.dev/).

[中文版](./README_CN.md)

## Features

- 🎨 **Single Image to 3D**: Generate micro 3D models from a single photograph using ml-sharp
- 👁️ **Eye Tracking Parallax**: Real-time head tracking with webcam for immersive "looking through a window" effect
- 🌌 **Atmospheric UI**: Beautiful dark glassmorphism design with floating elements
- 🎮 **Interactive Viewer**: WebGL-based 3D Gaussian Splat viewer with smooth controls
- 📱 **Model Management**: Browse and switch between generated 3D models

## Demo

![Sharp 3D Web Interface](./docs/screenshot.gif)

## Architecture

- **Frontend**: React + Vite with vanilla CSS
- **Backend**: Python FastAPI serving ml-sharp inference
- **3D Viewer**: [antimatter15/splat](https://github.com/antimatter15/splat) WebGL viewer (modified)
- **Eye Tracking**: Mediapipe FaceLandmarker for head pose estimation

## Prerequisites

- **Mac with Apple Silicon** (M1/M2/M3) for MPS acceleration, or **CUDA GPU**
- **Python 3.10+** (3.13 recommended by ml-sharp)
- **Node.js 18+** and npm
- **Webcam** (for eye tracking feature)

## Installation

### 1. Clone the Repository

\`\`\`bash
git clone https://github.com/MindDock/sharp-3d-web.git
cd sharp-3d-web
\`\`\`

### 2. Backend Setup

\`\`\`bash
cd backend

# Create conda environment (recommended)
conda create -n sharp python=3.13
conda activate sharp

# Install dependencies
pip install -r requirements.txt

# Install ml-sharp
pip install -e ml-sharp/

# Start backend server
uvicorn app:app --host 0.0.0.0 --port 8000 --reload
\`\`\`

**Note**: The ml-sharp model checkpoint (~2.5GB) will be automatically downloaded on the first inference run.

### 3. Frontend Setup

\`\`\`bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
\`\`\`

Access the application at `http://localhost:5173`

## Usage

1. **Allow Camera Access**: Grant webcam permissions for eye tracking
2. **Upload Image**: Click "选择图片" (Select Image) button and choose a photo
3. **Generate 3D**: Click "生成 3D" (Generate 3D) and wait for processing
4. **Explore**: Move your head to see the 3D parallax effect!

### Controls

- **Head Movement**: Move left/right/up/down to orbit around the model
- **Head Forward/Back**: Move closer/farther from screen for zoom effect
- **Model Selector**: Top-right dropdown to switch between generated models
- **Fullscreen**: Bottom-left button for fullscreen mode

## Technical Details

### 3D Parallax Implementation

The eye tracking system uses Mediapipe FaceLandmarker to detect:
- X/Y position (nose tip landmark)
- Z depth (estimated from face bounding box width)

Camera transformation applies:
- Orbit rotation around scene center
- Z-axis translation for depth
- Lateral translation for enhanced parallax

### Model Generation

ml-sharp performs single-pass neural inference to generate 3D Gaussian parameters:
- Input: Single RGB image
- Output: PLY file with Gaussian splat data
- Acceleration: MPS (Apple Silicon) or CUDA

## Project Structure

\`\`\`
sharp-3d-web/
├── backend/
│   ├── app.py              # FastAPI server
│   ├── ml-sharp/           # Apple's ml-sharp (submodule)
│   ├── uploads/            # Uploaded images
│   └── outputs/            # Generated PLY files
├── frontend/
│   ├── src/
│   │   ├── App.jsx         # Main app component
│   │   ├── App.css         # Atmospheric styling
│   │   └── components/
│   │       └── EyeTracker.jsx  # Mediapipe eye tracking
│   └── public/
│       └── splat/          # Modified splat viewer
└── README.md
\`\`\`

## Acknowledgments

This project builds upon:

- **[ml-sharp](https://github.com/apple/ml-sharp)** by Apple Inc. - Monocular view synthesis model
- **[antimatter15/splat](https://github.com/antimatter15/splat)** by Kevin Kwok - WebGL Gaussian Splat viewer
- **[Mediapipe](https://mediapipe.dev/)** by Google - Face landmark detection

## License

MIT License - see [LICENSE](./LICENSE) file for details.

This project integrates:
- ml-sharp: Apple Inc. proprietary license (see [backend/ml-sharp/LICENSE](./backend/ml-sharp/LICENSE))
- splat viewer: MIT License (see [THIRD_PARTY_LICENSES](./THIRD_PARTY_LICENSES))

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Citation

If you use ml-sharp in your research, please cite:

\`\`\`bibtex
@article{sharp2025,
  title={Sharp Monocular View Synthesis in Less Than a Second},
  author={Apple ML Research},
  year={2025}
}
\`\`\`

## Support

For issues and questions:
- Open an issue on [GitHub](https://github.com/MindDock/sharp-3d-web/issues)
- Check [ml-sharp documentation](https://github.com/apple/ml-sharp)

---

Made with ❤️ by [MindDock](https://github.com/MindDock)
