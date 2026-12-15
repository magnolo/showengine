// Everything that names the product or points away from the site, in one place.
export const site = {
	name: 'GlitterMachine',
	/** Set once the site has a domain; no trailing slash; used for the canonical and hreflang links. */
	url: null as string | null,
	/** Set once the source is public; the links to it appear by themselves. */
	repoUrl: null as string | null,
	/** Set to show a contact link in the footer. */
	contactEmail: null as string | null
};
