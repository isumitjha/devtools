# Changelog

Notable changes to this project. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.2.0]

### Added

- Timestamp converter: Unix seconds, milliseconds, microseconds or nanoseconds and ISO 8601 dates, shown in UTC and any time zone.
- URL encoding and decoding of UTF-8 text, and a list of the decoded parameters in a query string.
- UUID generator for random version 4 and time-ordered version 7 UUIDs.

## [0.1.0]

### Added

- JSON formatter and validator: 2 or 4 spaces, tabs or minified output; numbers, escapes and key order are kept as written, and errors show their line and column.
- JWT decoder for the header and payload, with `iat`, `nbf` and `exp` as local dates and the expiry status. The signature is not verified, and the page says so.
- Base64 and Base64URL encoding and decoding of UTF-8 text.
- SHA-1, SHA-256 and SHA-512 hashes through the Web Crypto API.
- A Content-Security-Policy that blocks connections, workers, form submissions, third-party resources and inline scripts, with tests that keep it that way and a build that fails without it. The code makes no network requests and never stores input.
- Light and dark themes that follow the system setting, keyboard navigation, screen reader announcements of results and errors, and a layout for small screens.
- Deployment to GitHub Pages on every push to `main`.

[Unreleased]: https://github.com/isumitjha/devtools/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/isumitjha/devtools/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/isumitjha/devtools/releases/tag/v0.1.0
