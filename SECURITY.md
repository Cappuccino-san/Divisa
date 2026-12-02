# Security Policy & Vulnerability Reporting

## Architecture Security Posture

**Divisa** is a zero-dependency, static client-side web application (HTML/CSS/JS) with no backend server, no database, no external API keys, and no user account storage. All parsing, outfit generation, SVG rendering, and chat logic execute locally in the user's browser.

Because Divisa renders user-provided text inside chat bubbles, anchor chips, and HTML/SVG views, preventing client-side injection (such as Cross-Site Scripting / XSS) and maintaining clean static asset hygiene are our primary security invariants.

---

## Supported Versions

Only the latest code on the `main` branch receives security updates and fixes:

| Version / Branch | Supported          | Severity Classes Accepted |
| ---------------- | ------------------ | ------------------------- |
| `main` (latest)  | :white_check_mark: | Critical, High, Medium    |
| Older commits    | :x:                | None                      |

---

## Reporting a Vulnerability

If you discover a security vulnerability (for example, an XSS vector in chat or SVG rendering, prototype pollution, or a supply-chain issue in CI workflows), please **do not open a public GitHub issue**.

### Coordinated Disclosure Procedure

1. **Private Report**:
   - Use GitHub Private Vulnerability Reporting via the **Security -> Advisories -> Report a vulnerability** tab on [`Cappuccino-san/Divisa`](https://github.com/Cappuccino-san/Divisa/security/advisories).
   - Alternatively, contact the repository maintainer directly via GitHub with the subject `[SECURITY] Divisa - <Component> - <Brief Summary>`.

2. **Required Information**:
   - **Component Affected**: e.g., `js/model.js`, `js/main.js`, `js/parser.js`, `.github/workflows/ci.yml`.
   - **Vulnerability Type**: e.g., DOM XSS, HTML/SVG injection, workflow permission escalation.
   - **Reproduction Steps**: Exact input string, browser/Node version, and observed vs. expected behavior.
   - **Suggested Remediation**: Optional patch or mitigation guidance.

3. **Response SLAs**:
   - **Initial Acknowledgement**: Within 48 hours.
   - **Triage & Impact Assessment**: Within 5 business days.
   - **Fix & Coordinated Disclosure**: Target within 14 business days for High/Critical issues.

---

## Secure Engineering Practices

- **Output Escaping**: All user-supplied text rendered into HTML passes through `DivisaModel.esc()` (`js/model.js`) and is covered by automated unit tests (`tests/divisa.test.mjs`).
- **Zero Runtime Secrets**: Divisa requires zero API keys, tokens, or `.env` configuration.
- **Automated Secret Scanning**: Every push and pull request runs a full-history Gitleaks scan in CI (`.github/workflows/ci.yml`), backed by local pre-commit hooks (`.pre-commit-config.yaml`).
- **Automated Dependency Hygiene**: GitHub Actions workflow dependencies are monitored weekly via `.github/dependabot.yml`.
