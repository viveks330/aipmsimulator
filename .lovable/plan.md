Append three lines to the end of the repository root `.gitignore`:

```
# Local env files that may hold real secrets.
# NOTE: the committed .env holds only publishable VITE_ values the build needs — keep it.
.env.local
.env.*.local
```

No existing lines will be removed or changed. The committed `.env` file will remain unignored. This is a configuration-only change and does not touch any code or other files.