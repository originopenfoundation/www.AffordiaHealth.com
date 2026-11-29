# Independent MSIV pilot

This integration is an optional, local, read-only source-catalog screening command. It calls the independent MSIV repository's `integrations/affordia_pilot.py`; it does not copy the engine into this website, process visitor inquiries, connect a live service, change translations, or publish the site. The live static website remains usable when MSIV is unavailable.

Requirements: Python 3.10+, a separately checked-out trusted MSIV repository, and an existing private report directory outside both repositories. From `source` in PowerShell:

```powershell
$env:MSIV_ROOT = 'C:\path\to\msiv'
$env:MSIV_REPORT_DIR = 'C:\path\to\private-reports'
# Optional: $env:MSIV_PYTHON = 'C:\path\to\python.exe'
npm run audit:msiv
# Optional: run screening before creating the website build
npm run build:msiv
```

Each run writes a separate report folder. The command fails on incomplete catalogs, critical structural findings, inaccessible MSIV or changed inputs. It performs deterministic checks only; a clean run still says `HUMAN_REVIEW_REQUIRED`. It does not assert semantic accuracy, professional approval, pilot acceptance, or authorize publishing. Inspect reports and resolve their findings independently before any release decision. Never put patient or consultation data in the input or reports.

This is not yet automated in GitHub Actions; that would require appropriately scoped access to the private MSIV repository and an independently designed CI integration. The consultation backend remains separate.
