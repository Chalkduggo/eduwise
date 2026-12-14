import os
from dataclasses import dataclass, fields, replace

ENV_PREFIX = "DAILYFLOW_"


@dataclass(frozen=True)
class Settings:
    data_dir: str = "data"
    db_path: str = "out/dailyflow.db"
    min_amount: float = 50.0
    fx_usd_inr: float = 84.0  # fixed example rate, not a live one


def load_settings(**overrides):
    """Defaults, then DAILYFLOW_* environment variables, then CLI overrides."""
    s = Settings()
    for f in fields(Settings):
        raw = os.environ.get(ENV_PREFIX + f.name.upper())
        if raw is not None:
            s = replace(s, **{f.name: type(getattr(s, f.name))(raw)})
    given = {k: v for k, v in overrides.items() if v is not None}
    return replace(s, **given)
