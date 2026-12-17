// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { defineConfig } from '@playwright/test';

const port = 4173;
// Not plain localhost: browsers do not share its cookies with the subdomains of groups.
const origin = `http://closeknit.localhost:${port}`;

export default defineConfig({
	testDir: 'e2e',
	webServer: {
		command: 'pnpm build && node --env-file-if-exists=.env build',
		port,
		env: {
			PORT: String(port),
			ORIGIN: origin,
			// No mail server in tests: sign-in links go to the log.
			MAIL_LOG_LINKS: 'true',
			// The test server runs on plain http; without this the app assumes https
			// and SvelteKit refuses form posts as cross-site.
			PROTOCOL_HEADER: 'x-forwarded-proto'
		},
		reuseExistingServer: !process.env.CI
	},
	use: {
		baseURL: origin,
		extraHTTPHeaders: { 'x-forwarded-proto': 'http' },
		launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined }
	}
});
