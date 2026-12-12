# Connect a dedicated Supabase project

The guest app is already usable. These steps enable GitHub sign-in and saved cloud history. No model key is needed for either feature.

1. Create a [Supabase project](https://supabase.com/dashboard/new) named `mentorlens-ai` in a region close to your users. Save the generated database password in your password manager.
2. In **SQL Editor** open a new query. On a fresh project, run the complete [setup script](../database/setup.sql) once. It applies the three migrations in a transaction. If a migration has already run, use the individual remaining files instead. Check that attempts, reviews and hint_reservations have row-level security enabled.
3. Under **Authentication → URL Configuration** set the site URL to `https://mentorlens-ai.vercel.app`. Allow the redirect `https://mentorlens-ai.vercel.app/progress`. For local testing add `http://localhost:3000/progress`.
4. Open **Authentication → Providers → GitHub**. Copy the callback URL shown there. It should end with `/auth/v1/callback` on your Supabase project domain.
5. In [GitHub OAuth Apps](https://github.com/settings/developers) choose **New OAuth App**. Set the name to MentorLens AI and the homepage to `https://mentorlens-ai.vercel.app`. Paste the Supabase callback URL into **Authorization callback URL**. Register the app. Copy the client ID and generate a client secret. Enter both directly in Supabase's GitHub provider form, enable it and save.
6. From the Supabase Connect dialog or API Keys settings, get the project URL and the **publishable** key. In Vercel, open the `mentorlens-ai` frontend project. Under **Settings → Environment Variables** add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for production. Redeploy the frontend. Keep all secret keys, the OAuth client secret and the database password out of these fields and Git.
7. Visit [Progress](https://mentorlens-ai.vercel.app/progress), sign in with GitHub and run a library exercise. Reload Progress to verify persistence, sign out to confirm separation, then sign back in to check your saved result.

For opt-in model hints follow the [separate API setup](release.md#enabling-the-optional-services). Keep those environment variables unset until the API is configured.

See [Supabase's GitHub provider guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-github) and [API key types](https://supabase.com/docs/guides/getting-started/api-keys).
