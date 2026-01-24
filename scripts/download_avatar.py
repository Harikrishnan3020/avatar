import requests
import os

urls = [
    "https://models.readyplayer.me/65367050b6ff020dad1ebc57.glb", # Found example ID
    "https://models.readyplayer.me/642152862d29505ba8f0775a.glb",
    "https://models.readyplayer.me/6421523f2d29505ba8f07753.glb",
    "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/models/gltf/RobotExpressive/RobotExpressive.glb"
]

output_path = "public/models/avatar.glb"
os.makedirs(os.path.dirname(output_path), exist_ok=True)

for url in urls:
    try:
        print(f"Attempting to download from {url}...")
        headers = {'User-Agent': 'Mozilla/5.0'}
        response = requests.get(url, headers=headers, timeout=30)
        
        if response.status_code == 200:
            with open(output_path, 'wb') as f:
                f.write(response.content)
            print(f"Successfully downloaded to {output_path}")
            print(f"File size: {len(response.content)} bytes")
            break
        else:
            print(f"Failed with status: {response.status_code}")
            
    except Exception as e:
        print(f"Error downloading from {url}: {e}")

if not os.path.exists(output_path):
    print("All download attempts failed.")
