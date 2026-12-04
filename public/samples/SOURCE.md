# Sample photos

| File | What | Source | License |
|---|---|---|---|
| `sample-1-astronaut.jpg` | 512×512 NASA portrait of astronaut Eileen Collins (one frontal face), re-encoded as JPEG | `knowledge/_shared/fixtures/astronaut.png`, from the scikit-image repository (`astronaut.png`); original from the NASA Great Images database, https://flic.kr/p/r9qvLn | Public domain: "No known copyright restrictions, released into the public domain." (scikit-image `data/_fetchers.py`, `astronaut()` docstring). NASA imagery is generally not subject to US copyright. |
| `sample-2-group.jpg` | 1280×720 composite: three head-and-shoulders copies of Sample 1 at different sizes (one mirrored, two with shifted brightness) on a generated gradient | Generated for this project from Sample 1 with Pillow (script recorded in `docs/decisions.md`, D6) | CC0 1.0 (derived only from public-domain material) |

Wikimedia Commons and NASA's image hosts were blocked from the build sandbox, so a second independent
real photo could not be fetched. Only public-domain or self-made images go in this folder; never add
photos of private people.
