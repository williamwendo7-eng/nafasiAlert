# NafasiAlert
1. Create a Supabase project; run database/schema.sql in the SQL editor. Add your site URL under Authentication > URL configuration.
2. Set up custom SMTP in Supabase (e.g. Brevo); the built-in sign-in email is heavily rate limited.
3. `pip install -r collector/requirements.txt`, then `python collector/keys.py`.
4. Fill web/config.js with the publishable/anon key only. Never put the service key there.
5. Add the secrets named in .github/workflows/collect.yml to GitHub.
6. Add sources to collector/sources.json: [{"type": "page", "url": "..."}, {"type": "rss", "url": "..."}]
   Use only sites whose terms allow automated access.
7. In repository Settings > Pages choose GitHub Actions, then run the "collect" workflow by hand to deploy.

## Before launch
- Fill the bracketed parts of web/privacy.html.
- Ask the ODPC whether you must register; consider a data protection impact assessment.
- Confirm Brevo's sender verification and daily limit.
- Test sign-in, alerts and account deletion with test accounts.
- GitHub may disable schedules in inactive public repositories; check weekly.
Pages that need JavaScript to load are not supported yet.
