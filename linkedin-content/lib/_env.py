"""Internal helper to load .env when python-dotenv is available."""
from __future__ import annotations

from pathlib import Path
import os

_ENV_LOADED = False
_LOADED_PATHS: list[str] = []
_DOTENV_VARIABLES = (
    "APIFY_TOKEN", "PUBLORA_API_KEY", "LINKEDIN_PLATFORM_ID",
    "PIXFARO_TOKEN", "PIXFARO_API_KEY",
    "ZERNIO_API_KEY", "ZERNIO_LINKEDIN_ACCOUNT_ID", "LINKEDIN_COMPANY_PLATFORM_ID",
)


def env_candidates() -> list[Path]:
    """Where `load_env` looks, in order: upward from the cwd, then the repo root
    (this file's parent's parent). Exposed so a "token set but not loaded"
    diagnosis can name the exact file it expected."""
    out: list[Path] = []
    try:
        from dotenv import find_dotenv

        found = find_dotenv(usecwd=True)
        if found:
            out.append(Path(found))
    except ImportError:
        cur = Path.cwd()
        for d in [cur, *cur.parents]:
            if (d / ".env").is_file():
                out.append(d / ".env")
                break
    root = Path(__file__).resolve().parents[1] / ".env"
    if root not in out:
        out.append(root)
    return out


def loaded_env_paths() -> list[str]:
    """The .env files `load_env` actually read (empty when python-dotenv is missing)."""
    return list(_LOADED_PATHS)


def load_env(force: bool = False) -> None:
    """Load environment variables from .env if python-dotenv is installed.

    Safe no-op if python-dotenv is missing, preserving Tier 0 (manual)
    zero-dependency operation. Searches upwards from the current working
    directory and checks the repository root. Only bundle API credentials and
    the platform id are loaded. Executables and transport settings must come
    from the launch environment. Existing environment variables are preserved.
    """
    global _ENV_LOADED
    if _ENV_LOADED and not force:
        return

    # Windows: use the OS certificate store instead of certifi, which fails
    # behind TLS-intercepting networks (CERTIFICATE_VERIFY_FAILED). Verification
    # stays on. No-op when truststore is not installed.
    try:
        import truststore

        truststore.inject_into_ssl()
    except ImportError:
        pass

    try:
        from dotenv import dotenv_values

        for path in env_candidates():
            if not path.is_file():
                continue
            values = dotenv_values(path)
            for name in _DOTENV_VARIABLES:
                value = values.get(name)
                if value is not None:
                    os.environ.setdefault(name, value)
            _LOADED_PATHS.append(str(path))
    except ImportError:
        pass

    _ENV_LOADED = True
