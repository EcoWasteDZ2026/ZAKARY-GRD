import os
import sys
from pathlib import Path
import webview

APP_TITLE = "HENKEL ZAKARY GRD — شلغوم العيد"

def resource_path(*parts):
    base = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent.parent))
    return base.joinpath(*parts)

def main():
    web_root = resource_path("web-app")
    index = web_root / "index.html"
    if not index.is_file():
        raise FileNotFoundError(f"ملفات واجهة التطبيق غير موجودة: {index}")

    app_data = Path(os.getenv("APPDATA", str(Path.home()))) / "ZAKARY-GRD"
    app_data.mkdir(parents=True, exist_ok=True)
    storage = app_data / "browser-data"
    storage.mkdir(parents=True, exist_ok=True)

    webview.create_window(
        APP_TITLE,
        url=str(index),
        width=1280,
        height=850,
        min_size=(960, 650),
        resizable=True,
        text_select=True,
    )
    # Local bundled web app: no emulator and no internet required.
    webview.start(
        http_server=True,
        private_mode=False,
        storage_path=str(storage),
        debug=False,
    )

if __name__ == "__main__":
    main()
