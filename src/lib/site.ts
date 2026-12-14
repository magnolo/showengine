// Everything that names the product or points away from the site, in one place.
export const site = {
	name: 'showengine',
	title: 'showengine – a light show that listens',
	description:
		'An autonomous audio-reactive LED show engine. It listens to the DJ’s master output and runs a coherent light show for a whole night on stock WLED controllers, without an operator.',
	/** Set once the site has a domain; used for the canonical link and the social card. */
	url: null as string | null,
	/** Set once the source is public; the links to it appear by themselves. */
	repoUrl: null as string | null,
	/** Set to show a contact link in the footer. */
	contactEmail: null as string | null
};
