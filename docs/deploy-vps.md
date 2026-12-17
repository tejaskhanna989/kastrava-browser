# Deploying the website and release downloads to the VPS

The `Deploy Kastrava website and release downloads to VPS` workflow copies the
static site and the selected GitHub Release assets to the web root over SSH.
It does not deploy or restart the license/API service. It never deletes old
files from the web root or `/dl`, so previous download links remain available.

## One-time GitHub configuration

1. Create a dedicated, non-root SSH account on the VPS with write access only
to the website web root and its `dl/` subdirectory. Add a dedicated SSH key's
public half to that account's `authorized_keys`.
2. In the repository, open **Settings → Secrets and variables → Actions → New
repository secret** and configure:
   - `VPS_HOST` — VPS hostname or IP address.
   - `VPS_USER` — the restricted deploy account name.
   - `VPS_WEBROOT` — absolute filesystem path served as `https://kastrava.in/`.
   - `VPS_SSH_PRIVATE_KEY` — the dedicated deploy private key (never paste it
     into an issue, workflow file, or chat).
   - `VPS_KNOWN_HOSTS` — the VPS SSH host-key line for the chosen host. Verify
     its fingerprint through a trusted channel before saving it; do not trust
     an unverified `ssh-keyscan` result.
3. Confirm the web server serves `$VPS_WEBROOT/dl/<filename>` at
   `https://kastrava.in/dl/<filename>` and that the deploy account can create
   and write files there.

## Run a deployment

After this workflow is merged into the repository's default branch, open
**Actions → Deploy Kastrava website and release downloads to VPS → Run
workflow**, select the default branch, and enter a published tag such as
`v102.0.1`. Releases published outside Actions also trigger the workflow
automatically once it is on the default branch. Releases created by another
workflow using GitHub's built-in `GITHUB_TOKEN` may not trigger follow-up
workflows; use **Run workflow** for those releases.

The workflow validates that the selected release includes the Arch `.pkg.tar.zst`,
Debian `.deb`, RPM, AppImage, Windows installers, Android APK, and both macOS
DMGs before it connects to the VPS. It then prepares versioned site links and
uploads release assets under `/dl/`. Any missing secret, unknown SSH host key,
missing release file, or VPS permission problem fails the workflow before it
reports deployment success.
