"""Exercise the browser's real decoder with a live local FastAPI response."""

import json
import shutil
import subprocess
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from synthevia_showcase.api import app


def test_browser_decoder_accepts_only_the_valid_workspace() -> None:
    node = shutil.which("node")
    if node is None:
        pytest.skip("Install Node.js for the cross-runtime contract check")
    with TestClient(app) as client:
        valid = client.get("/api/workspaces/demo-workspace-01")
        missing = client.get("/api/workspaces/missing")
    assert (valid.status_code, missing.status_code) == (200, 404)
    cases = [valid.json(), missing.json(), {**valid.json(), "document_count": -1}]
    probe = """
        import { readFileSync } from 'node:fs';
        import { isWorkspace } from './src/validate.mjs';
        console.log(JSON.stringify(JSON.parse(readFileSync(0, 'utf8')).map(isWorkspace)));
    """
    result = subprocess.run(
        [node, "--input-type=module", "-e", probe],
        cwd=Path(__file__).resolve().parents[1] / "frontend",
        input=json.dumps(cases),
        capture_output=True,
        text=True,
        timeout=10,
        check=True,
    )
    assert json.loads(result.stdout) == [True, False, False]
