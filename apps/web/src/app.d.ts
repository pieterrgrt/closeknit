// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { MyGroup } from '@closeknit/db';
import type { Lang } from '#lib/i18n/login.js';

// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			/** The signed-in user, or null. */
			userId: string | null;
			lang: Lang;
			/** On a group's subdomain: that group, if the user is an active member. */
			group: (MyGroup & { requireApproval: boolean }) | null;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
