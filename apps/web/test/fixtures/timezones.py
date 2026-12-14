"""Print reference cases for the local clock resolver with Python's zoneinfo.

Use the system IANA database, independent of Node/ICU. The checked-in output
was generated with tzdata 2026c. No network or birth records are needed.
"""

import json
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

CASES = {
    "Australia/Lord_Howe": ["2024-04-07T01:45", "2024-10-06T02:15", "2024-10-06T02:30"],
    "Pacific/Apia": ["2011-12-29T23:59", "2011-12-30T12:00", "2011-12-31T00:00"],
    "Asia/Kathmandu": ["1985-12-31T23:59", "1986-01-01T00:05", "1986-01-01T00:15"],
    "Pacific/Chatham": ["2024-04-07T03:20", "2024-09-29T03:05"],
    "America/St_Johns": ["2024-03-10T02:15", "2024-11-03T01:40"],
    "America/Chicago": ["2006-03-19T02:30", "2007-03-11T02:30", "2024-11-03T01:30"],
    "Europe/Paris": ["1900-01-01T10:00", "2024-10-27T02:45"],
    "UTC": ["1900-01-01T00:00", "2100-12-31T23:59"],
}


def solve(zone, local):
    wall = datetime.fromisoformat(local)
    tz = ZoneInfo(zone)
    candidates = set()
    for fold in (0, 1):
        instant = wall.replace(tzinfo=tz, fold=fold).astimezone(timezone.utc)
        if instant.astimezone(tz).replace(tzinfo=None) == wall:
            candidates.add(instant.isoformat(timespec="milliseconds").replace("+00:00", "Z"))
    return {"zone": zone, "local": local, "utc": sorted(candidates)}


print(json.dumps([solve(z, t) for z, times in CASES.items() for t in times], indent=2))
