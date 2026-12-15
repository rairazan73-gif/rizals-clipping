# RIZAL'S CLIPPING

A responsive public clipping-campaign directory with referral-link joining and a protected admin workspace.

## Included
- Public campaign directory, search and Active/Paused filters
- Campaign create/edit/pause/delete for authenticated admins
- Referral URL join and copy actions
- Supabase database and email/password authentication
- Basic referral click logging (clicks only; not verified signups)
- Netlify-ready Vite project

## 1. Run locally (optional)
Install Node.js LTS, then:
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open the local URL printed by Vite. Without Supabase environment variables, the site runs in preview mode with sample cards. Preview changes are not saved.

## 2. Create the Supabase backend
1. Create a free project at https://supabase.com/.
2. Open SQL Editor and run all of `supabase.sql`.
3. In Project Settings > API, copy Project URL and anon/public key.
4. Keep these values ready for Netlify environment variables.
5. In Authentication settings, disable public sign-ups. In Authentication > Users, create your own admin user with an email and password. Only accounts you create should be able to manage campaigns.
6. Never put the Supabase `service_role` key in this frontend project. Only use the anon/public key.

Supabase Free currently includes two active free projects and 500 MB database per project; free projects may pause after a week of inactivity. Check current limits before launch.

## 3. Upload project to GitHub
1. Sign in or create an account at https://github.com/.
2. Create a new repository named `rizals-clipping`.
3. You can make it private or public. For a first deployment, private is fine if your Netlify account can access it.
4. Extract this ZIP on your computer.
5. Upload the contents of the `rizals_clipping` folder to the repository root (make sure `package.json` is at the root, not inside an extra nested folder).
6. Commit the files to the `main` branch.

## 4. Deploy free on Netlify
1. Open https://app.netlify.com/signup and sign up / log in.
2. Choose **Add new site** > **Import an existing project**.
3. Connect GitHub and select `rizals-clipping`.
4. Set build command to `npm run build`.
5. Set publish directory to `dist`.
6. Before deploying, open Site configuration / Environment variables (or add variables in the deploy setup) and add:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon/public key
7. Click Deploy.
8. Netlify gives you a public address like `https://your-site-name.netlify.app`. You can change the site name in Site configuration > Domain management > Production domains.
9. If you add or change environment variables after deployment, trigger a new deploy.

Netlify's current Free plan is $0 with a hard monthly credit limit. It allows commercial projects according to Netlify's official plan FAQ, but projects can pause if the included credits are exhausted. Review current limits and terms.

## 5. Verify the live site
- Open the public Netlify URL in a private/incognito window.
- Public visitors should be able to browse campaigns.
- Sign in through Admin using the user you created in Supabase.
- Add a test campaign using links you control.
- Open Join Campaign and confirm it opens the referral URL.
- In Supabase, inspect `referral_clicks` to confirm click events are recorded.

## Important security and tracking notes
- The SQL policies permit campaign writes only to authenticated users. Disable public sign-ups and create only your own admin account.
- This project logs clicks only. It cannot confirm that a visitor registered, posted clips, or earned rewards unless the source campaign offers an API, postback, or trusted conversion data.
- Review each campaign's rules and referral URL before publishing.
- The Supabase Free project may pause after inactivity. Free hosting and backend quotas can change; check provider pricing pages before relying on them for a business-critical launch.
