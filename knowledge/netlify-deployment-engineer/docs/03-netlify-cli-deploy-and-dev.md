# Netlify CLI: deploy and dev

- **Official pages:** https://cli.netlify.com/commands/deploy · https://cli.netlify.com/commands/dev
- **Read from:** https://github.com/netlify/cli/blob/61bbb5c09f28e482b886192d2255fac0d442c0b8/docs/commands/deploy.md · https://github.com/netlify/cli/blob/61bbb5c09f28e482b886192d2255fac0d442c0b8/docs/commands/dev.md

## What the docs say

- `deploy`: "Builds your project locally, or on Netlify with --remote, and deploys it to Netlify. Creates a draft deploy by default. Use --prod to deploy directly to your live site." Flags: `dir` "Specify a folder to deploy". Example: `netlify deploy --allow-anonymous --dir ./public --no-build`.
- `dev`: "The dev command will run a local dev server with Netlify's proxy and redirect rules". Flag `dir` "dir with static files".

## For Blurivacy

- Normal path: Git integration, so every push to `main` deploys and pull requests get deploy previews (separate origins, separate IndexedDB). Use the CLI only for a manual draft:

```bash
netlify deploy --dir public --no-build
```

- Then run the verifier against the draft URL it prints:

```bash
node knowledge/netlify-deployment-engineer/examples/ex03-post-deploy-verify/verify-deploy.mjs https://DRAFT-URL.netlify.app
```

- `netlify dev --dir public` applies `netlify.toml` headers locally (⚠ verify that header rules match production on the first preview).
