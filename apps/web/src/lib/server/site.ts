// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Addresses: the site itself (`closeknit.eu`) and one subdomain per group
 * (`marchlewski63.closeknit.eu`). Signing in, creating a group and invitations
 * live on the site; everything inside a group lives on its subdomain.
 */

/**
 * The address of the site, from `ORIGIN`. Without it (development), the host of
 * the request, where `closeknit.localhost` is the site and `hof.closeknit.localhost`
 * a group. Plain `localhost` has no groups: browsers do not share its cookies
 * with subdomains.
 */
export function siteRoot(requestUrl: URL, origin: string | undefined): URL {
	if (origin) return new URL(origin);
	const root = new URL(requestUrl.origin);
	const labels = root.hostname.split('.');
	if (labels.length === 3 && labels[2] === 'localhost') root.hostname = labels.slice(1).join('.');
	return root;
}

/** The group label of a host name, or null when this is not a group's subdomain. */
export function groupLabel(hostname: string, root: URL): string | null {
	const suffix = `.${root.hostname}`;
	if (!hostname.endsWith(suffix)) return null;
	const label = hostname.slice(0, -suffix.length);
	return label === '' || label === 'www' ? null : label;
}

/** The address of a page in a group. */
export function groupUrl(root: URL, slug: string, path = '/'): string {
	return `${root.protocol}//${slug}.${root.host}${path}`;
}

/**
 * The `Domain` of the session cookie, so one sign-in counts for every group.
 * Undefined (this host only) when the request came in on some other host.
 */
export function cookieDomain(requestUrl: URL, root: URL): string | undefined {
	const host = root.hostname;
	if (/^[\d.]+$/.test(host) || host.startsWith('[')) return undefined;
	const belongs = requestUrl.hostname === host || requestUrl.hostname.endsWith(`.${host}`);
	return belongs ? host : undefined;
}
