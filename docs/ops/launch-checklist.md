# Upstate Aerial Ops launch checklist

**Quote inbox** upstateaerialops@gmail.com

## 1. Prepare GitHub

- [ ] Confirm the latest [main checks](https://github.com/Albertcorn92/drone-business/actions) passed. Keep client photos, exports, credentials and secrets off GitHub even after changing visibility.
- [ ] In [repository settings](https://github.com/Albertcorn92/drone-business/settings), go to **General → Danger Zone → Change visibility → Make private**. Review the consequences and confirm. Verify the **Private** badge. Earlier public copies may still exist. [GitHub visibility guide](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility)

## 2. Connect the public website

- [ ] Open [Cloudflare](https://dash.cloudflare.com/) → **Workers & Pages → Create application → GitHub**. Grant access to the private **Albertcorn92/drone-business** repository. Select the Worker flow.
- [ ] Name the Worker `upstate-aerial-ops`. Select `main`, repository root, Node 22.12 or later. Use `npm run build:web` for build and `npx --yes wrangler@4 deploy` for deploy.
- [ ] Choose **Save and Deploy**. The root `wrangler.jsonc` serves `apps/web/dist` and routes `/api/quote`. Use the HTTPS **workers.dev** address Cloudflare supplies. The site is public. Report Studio stays local.

## 3. Connect one inbox route

In the Worker's **Settings → Variables and Secrets → Add**, select **Secret**. Enter each name and value separately, replacing the bracketed values. Deploy the changes. Keep secrets out of Git, the web build and client code. [Cloudflare secrets guide](https://developers.cloudflare.com/workers/configuration/secrets/)

### A. Formspree for live requests without a domain

- [ ] Verify upstateaerialops@gmail.com in [Formspree](https://formspree.io/). Open the existing form, check its notification inbox and copy the full endpoint from **Integration**.
- [ ] Set the Worker secret named `QUOTE_WEBHOOK_URL` to the full URL below with your form ID. Leave the Resend API key unset for this Worker. A configured Resend key and recipient take priority.
- [ ] Check the form settings. If domain restrictions are enabled, allow the hostname serving the quote page. This integration submits JSON through the Worker and does not display a Formspree CAPTCHA challenge.

```dotenv
QUOTE_WEBHOOK_URL=https://formspree.io/f/<FORM_ID>
```

After deploying, submit a test request with an email. Check that the notification has the visitor’s reply address and includes site, scope and access notes. Repeat with a phone number and confirm it appears as the contact. If delivery is uncertain, check the submissions list before retrying.

### B. Resend sandbox for testing only

- [ ] Use a Resend account registered to upstateaerialops@gmail.com. Create a sending API key. The [test sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) can only deliver to that account address. Use option A for live requests until you verify your own sending domain.

```dotenv
RESEND_API_KEY=<RESEND_API_KEY>
QUOTE_FROM_EMAIL=onboarding@resend.dev
QUOTE_TO_EMAIL=upstateaerialops@gmail.com
```

## 4. Verify before sharing

- [ ] On your phone, open the live URL, test every drawer link, apply a scope estimate and download the five-page sample. Check the simulated labels and contact address.
- [ ] Text the full HTTPS link to yourself. Check the title and branded preview image. If missing, open `/og-card.png` on that same host.
- [ ] Submit one clearly marked test with your own contact details and fictional site data. Confirm **Request Sent**, then check the Gmail inbox and spam folder for the complete request. Provider acceptance alone does not confirm delivery. Check Formspree submissions or Resend logs if needed.
- [ ] Review [SCOPE.md](../../SCOPE.md) before booking. Verify pilot currency, aircraft registration, Remote ID, coverage and any required authorizations for each flight. Keep the public verification flags off until supported by current documentation.
