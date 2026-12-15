<script lang="ts">
	// Buttons that pass the page on. Each is a plain link to the service's own share address: no script of theirs is
	// loaded and nothing is sent until a button is pressed. Where the device has its own share sheet, that comes first.
	import { onMount } from 'svelte';
	import { siFacebook, siReddit, siTelegram, siWhatsapp, siX } from 'simple-icons';
	import { site } from './site.ts';

	let { title, path, t }: { title: string; path: string; t: { title: string; native: string; copy: string; copied: string; email: string; via: string } } = $props();

	// The address to share: the site's own where the build knows it, otherwise wherever the page is being read.
	let here = $state('');
	const url = $derived(site.url ? site.url + path : here);
	let native = $state(false);
	let copied = $state(false);
	onMount(() => {
		here = location.origin + location.pathname;
		native = typeof navigator.share === 'function';
	});

	// The marks, each as one path on a 24-unit square. The set the others come from carries none for LinkedIn, so that
	// one is drawn here: a rounded square with the two letters cut out. The last three are plain line drawings.
	const LINKEDIN =
		'M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM5.8 10v8.5h2.8V10zM7.2 5.6a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zM10.6 10v8.5h2.8v-4.4c0-1.2.7-2 1.8-2s1.5.8 1.5 2v4.4h2.8v-4.9c0-2.4-1-3.9-3.3-3.9-1.3 0-2.3.6-2.9 1.5V10z';
	const LINES = {
		share: 'M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7',
		link: 'M10 14a4.5 4.5 0 0 0 6.4 0l3.3-3.3a4.5 4.5 0 0 0-6.4-6.4L12 5.6M14 10a4.5 4.5 0 0 0-6.4 0l-3.3 3.3a4.5 4.5 0 0 0 6.4 6.4l1.3-1.3',
		check: 'M4.5 12.5l5 5 10-11',
		mail: 'M3 6.5h18v11H3zM3.5 7l8.5 6.5L20.5 7'
	};

	const e = encodeURIComponent;
	const links = $derived([
		{ name: 'WhatsApp', icon: siWhatsapp.path, href: `https://wa.me/?text=${e(title + ' ' + url)}` },
		{ name: 'Telegram', icon: siTelegram.path, href: `https://t.me/share/url?url=${e(url)}&text=${e(title)}` },
		{ name: 'X', icon: siX.path, href: `https://twitter.com/intent/tweet?text=${e(title)}&url=${e(url)}` },
		{ name: 'Facebook', icon: siFacebook.path, href: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}` },
		{ name: 'LinkedIn', icon: LINKEDIN, href: `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}` },
		{ name: 'Reddit', icon: siReddit.path, href: `https://www.reddit.com/submit?url=${e(url)}&title=${e(title)}` },
		{ name: t.email, line: LINES.mail, href: `mailto:?subject=${e(title)}&body=${e(title + '\n' + url)}`, own: true }
	]);

	async function copy() {
		let done = false;
		try {
			await navigator.clipboard.writeText(url);
			done = true;
		} catch {
			// No clipboard permission (an old browser, an embedded view): the older way, through a selected field.
			const field = document.createElement('textarea');
			field.value = url;
			field.setAttribute('readonly', '');
			field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
			document.body.append(field);
			field.select();
			done = document.execCommand('copy');
			field.remove();
		}
		if (!done) return;
		copied = true;
		setTimeout(() => (copied = false), 1800);
	}
	function share() {
		void navigator.share({ title, url }).catch(() => {});
	}
</script>

{#snippet line(d: string)}
	<svg viewBox="0 0 24 24" aria-hidden="true" class="line"><path {d} /></svg>
{/snippet}

<div class="share">
	<span class="label">{t.title}</span>
	<ul>
		{#if native}
			<li><button type="button" class="main" onclick={share} aria-label={t.native} title={t.native}>{@render line(LINES.share)}</button></li>
		{/if}
		<li>
			<button type="button" class:done={copied} onclick={copy} aria-label={copied ? t.copied : t.copy} title={copied ? t.copied : t.copy} aria-live="polite">
				{@render line(copied ? LINES.check : LINES.link)}
			</button>
		</li>
		{#each links as l (l.name)}
			<li>
				<a href={l.href} target={l.own ? undefined : '_blank'} rel="noopener noreferrer" aria-label={l.own ? l.name : `${l.name}: ${t.via}`} title={l.name}>
					{#if l.line}
						{@render line(l.line)}
					{:else}
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d={l.icon} fill-rule="evenodd" /></svg>
					{/if}
				</a>
			</li>
		{/each}
	</ul>
</div>

<style>
	.share {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 16px;
		padding-bottom: 22px;
		margin-bottom: 12px;
		border-bottom: 1px solid var(--line);
	}
	.label {
		color: var(--muted);
		font-family: var(--mono);
		font-size: 12.5px;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	a,
	button {
		display: inline-grid;
		place-items: center;
		width: 42px;
		height: 42px;
		padding: 0;
		border: 1px solid var(--line-2);
		border-radius: 999px;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-size: 13.5px;
		font-weight: 500;
		text-decoration: none;
		cursor: pointer;
		transition:
			border-color 0.18s var(--ease),
			background 0.18s var(--ease),
			color 0.18s var(--ease);
	}
	a:hover,
	button:hover {
		border-color: var(--accent);
		color: var(--accent);
	}
	.main {
		border-color: var(--accent);
		background: var(--accent);
		color: var(--accent-ink);
	}
	.main:hover {
		background: transparent;
	}
	.done {
		border-color: var(--ok);
		color: var(--ok);
	}
	svg {
		width: 18px;
		height: 18px;
		fill: currentColor;
	}
	.line {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
