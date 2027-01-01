# Reporting a Luma security issue

GitHub private vulnerability reporting is currently disabled for ukysdev/luma. Until a private channel is confirmed, open a [contact request](https://github.com/ukysdev/luma/issues/new?title=Private%20security%20contact%20requested) with only the title “Private security contact requested”. Wait for the maintainer to agree on a private channel. Never publish technical details, credentials, signing keys, application data or a reproducer in an issue.

After a private channel is agreed, include the affected version, platform, impact and minimal steps using disposable data. Keep the report private through triage and remediation.

## Trust boundaries

Luma's local Python integration runs with the current user's privileges. Only grant Python access to trusted code and review dependencies before installation. Package hashes check integrity and do not establish trust. Python package commands require uv. The CLI ignores project-local virtual environments. Run luma install again after moving a project or upgrading from the old environment layout.

The updater checks a pinned Ed25519 public key, target, channel, size, hash and startup version. A separate reviewer still needs to assess the updater, rollback, signing process and native permission boundaries. Independent review is a prerequisite for 1.0.
