# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-05-19

### Added

- Initial release of `@hspotted/dataverse-dev-client`.
- `MsalDataverseAuthProvider` using MSAL Browser delegated authentication.
- `DataverseWebApiClient` with full OData header support.
- `DataverseRepository` with CRUD and paging operations.
- `DataverseQueryBuilder` for composing OData queries.
- `DataverseOperationClient` for bound/unbound actions and functions.
- `DataverseMetadataClient` for entity and attribute definitions.
- `DataverseDiagnostics` for WhoAmI and connection tests.
- `createDataverseDevClient` factory function.
- Utility helpers: URL normalization, OData path building, function parameter formatting.
- Full Vitest test coverage.
- Documentation: threat model, publishing guide, consumer integration, production bundle safety, Entra app registration, security checklist.
- GitHub Actions CI and publish workflows.
