"""Compatibility entry point used by start-os.bat and existing local setups."""

from pathlib import Path
from runpy import run_path

if __name__ == "__main__":
    project = Path(__file__).resolve().parents[1]
    run_path(str(project / "chatbot" / "backend" / "run.py"), run_name="__main__")
