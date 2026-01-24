# Sign Avatar AI - Updated

A photorealistic 3D avatar application for sign language visualization.

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Download 3D Model**
   To get the photorealistic human model, run the setup script:
   ```bash
   python scripts/download_avatar.py
   ```
   *Note: This downloads a high-quality model to `public/models/avatar.glb`.*

3. **Run Application**
   Start the development server:
   ```bash
   npm run dev
   ```

## Requirements
- Python 3.x (for model download script)
- Node.js & npm
