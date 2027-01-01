# Security policy

## Reporting a vulnerability

Do not open a public issue for a security problem. Use GitHub's private
vulnerability reporting for this repository:

https://github.com/thembaxx/my-tax-sa/security/advisories/new

Include the affected version or commit, reproduction steps, impact and any
suggested fix. Please allow time for review before disclosing details publicly.

## Safeguards

- Keep database credentials, admin passwords and API keys out of the repository
  and client bundles. Use environment variables or GitHub Actions secrets.
- Payroll calculations and private questions must stay on-device. Do not add
  analytics, accounts or third-party tracking to public paths.
- The review-only `/admin` route stays internal and requires `ADMIN_PASSWORD`.
- CI checks formatting, linting, tests, the production build, API behaviour,
  the browser journey, dependency vulnerabilities and committed secrets.
- GitHub secret scanning, push protection, CodeQL, Dependabot and dependency
  review protect the default branch. Third-party actions in workflows are
  pinned to full commit SHAs.
