"""Strict env loader: reads only this skill's own .env, by absolute path.

Never searches the cwd or its parents, and pops the LinkedIn/Zernio variables so
nothing in this skill can reach another account by accident.
"""
from __future__ import annotations

import os
from pathlib import Path

import dotenv

SKILL_DIR = Path(__file__).resolve().parents[1]
ENV_PATH = SKILL_DIR / ".env"
KEYS = ("PUBLORA_IG_API_KEY", "INSTAGRAM_PLATFORM_ID", "INSTAGRAM_EXPECTED_USERNAME", "APIFY_TOKEN")
FORBIDDEN = ("PUBLORA_API_KEY", "ZERNIO_API_KEY", "ZERNIO_LINKEDIN_ACCOUNT_ID",
             "LINKEDIN_PLATFORM_ID", "LINKEDIN_COMPANY_PLATFORM_ID")


def load() -> dict[str, str | None]:
    for name in FORBIDDEN:
        os.environ.pop(name, None)
    if ENV_PATH.exists():
        vals = dotenv.dotenv_values(ENV_PATH)
        for k in KEYS:
            if vals.get(k):
                os.environ[k] = vals[k]  # the skill .env overrides the environment
    return {k: os.environ.get(k) or None for k in KEYS}


def get(name: str) -> str | None:
    assert name in KEYS, f"unknown setting {name}"
    return os.environ.get(name) or None


load()
try:
    import truststore
    truststore.inject_into_ssl()
except ImportError:
    pass
