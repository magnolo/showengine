// Everything that names the product or points away from the site, in one place.
export const site = {
	name: 'GlitterMachine',
	/** Where the site is served, without a trailing slash, or null when the build does not know: see vite.config.ts. */
	url: __SITE_URL__,
	/** Set once the source is public; the links to it appear by themselves. */
	repoUrl: null as string | null,
	/** Set to show a contact link in the footer. */
	contactEmail: null as string | null
};
