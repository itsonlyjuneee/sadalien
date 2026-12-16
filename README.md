# Sad Alien

Help Pip, a tiny sad alien, rebuild his ship across worlds inside worlds. Free browser game for phone and PC.

**Play:** https://sadalien.auryonplay.com · part of Auryon Play

Built by Jorge — Auryon Labs, Milwaukee, WI.

## Layout
- `src/` game source parts (joined in order by the build)
- `docs/` the live website (GitHub Pages serves this folder)
- `build/sadalien.html` single-file version for Claude artifacts
- `tools/build.py` rebuilds both: `python3 tools/build.py`
- `docs/config.js` global leaderboard settings (Supabase URL + public key; empty = device-only best times)
- `sql/leaderboard-setup.sql` leaderboard database setup
- `press/` covers and key art
