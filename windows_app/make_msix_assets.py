from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "web-app" / "zakary-logo.webp"
OUT = ROOT / "msix-package" / "Assets"

def main():
    if not SOURCE.is_file():
        raise FileNotFoundError(f"App logo not found: {SOURCE}")
    OUT.mkdir(parents=True, exist_ok=True)
    with Image.open(SOURCE) as original:
        image = original.convert("RGBA")
        for name, size in (
            ("Square44x44Logo.png", 44),
            ("Square150x150Logo.png", 150),
            ("Square310x310Logo.png", 310),
            ("StoreLogo.png", 50),
        ):
            image.resize((size, size), Image.Resampling.LANCZOS).save(OUT / name, "PNG")
    print(f"Created MSIX logos in {OUT}")

if __name__ == "__main__":
    main()
