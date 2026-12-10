# Shared component library

Reusable UI lives here when it is intended for use beyond one page. Keep platform and design-version differences explicit rather than normalizing them.

## Structure

- `ui/` contains primitives shared across platforms and versions.
- `hooks/` contains behavior shared across platforms and versions.
- `mobile/` contains components shared across mobile versions when their implementations match exactly.
- `mobile/v1/` and `mobile/v2/` contain mobile components reusable within that design version.
- Version-specific mobile hooks live under the corresponding version folder's `hooks/`.
- `desktop/v1/` and `desktop/v2/` are reserved for desktop components in those design versions.
- `tokens.css` is the token source. Map a value to a token only when the token is an exact match.

Each promoted component should have its own folder with its implementation, CSS, and demo. Preserve existing behavior and visual values. Keep domain-specific data and logic in its feature unless it is genuinely platform- and feature-agnostic.

Version-scoped components may retain their existing version-root selectors and feature stylesheet dependencies to preserve parity. They are reusable within that version, not automatically solution-agnostic.
