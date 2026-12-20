# Changelog

All notable project changes are recorded here.

## 0.1.0 — 2026-12-20

### Added
- First static GitHub Pages implementation.
- Responsive music catalogue with add-by-YouTube-link, search, remove, and browser-local persistence.
- Visible YouTube embedded player controlled by the official IFrame Player API.
- Track selection and previous/next navigation.
- Privacy Notice and Terms of Use.
- AGENTS.md with architecture, policy, development, and documentation rules.
- Initial Wiki documentation drafts under docs/wiki while Wiki publishing is unavailable through the connected GitHub integration.

### Decisions
- YouTube remains the playback provider; the project does not extract or host audio streams.
- GitHub Pages serves static assets. The personal catalogue remains in local browser storage.
