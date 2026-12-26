import json

from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent

with open(ROOT_DIR / 'models' / 'class_indices.json', 'r') as f:
    data = json.load(f)

print(data)