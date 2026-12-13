from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
source = root / "web-app" / "zakary-logo.webp"
target = Path(__file__).resolve().parent / "zakary.ico"
if not source.is_file():
    raise FileNotFoundError(source)
with Image.open(source) as image:
    image.convert("RGBA").save(
        target,
        format="ICO",
        sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)]
    )
print(f"Created {target}")
