(function () {
	const modal = document.getElementById('projectModal');
	const frame = document.getElementById('projectModalFrame');
	const fullscreenBtn = document.getElementById('fullscreenBtn');
	if (!modal || !frame) return;

	const HASH_PREFIX = '#project/';
	const SLUG = /^[A-Za-z0-9_-]+$/;
	let currentSlug = null;

	async function toggleFullscreen()
	{
		try
		{
			if (!document.fullscreenElement)
			{
				await modal.querySelector('.project-modal__panel').requestFullscreen();
			}
			else
			{
				await document.exitFullscreen();
			}
		}
		catch (err)
		{
			console.error(err);
		}
	}

	if (fullscreenBtn)
	{
		fullscreenBtn.addEventListener('click', toggleFullscreen);

		// Update button icon
		document.addEventListener('fullscreenchange', () =>
		{
			fullscreenBtn.textContent = document.fullscreenElement ? '🡽' : '⛶';
		});
	}

	// --- Project names <-> URLs ---------------------------------------------

	// "…/Projects/SMB.html" -> "SMB" (null for anything that isn't a project page)
	function slugFromUrl(url)
	{
		const match = new URL(url, window.location.href).pathname.match(/\/Projects\/([A-Za-z0-9_-]+)\.html$/);
		return match ? match[1] : null;
	}

	function slugFromHash()
	{
		if (!window.location.hash.startsWith(HASH_PREFIX)) return null;
		const slug = decodeURIComponent(window.location.hash.slice(HASH_PREFIX.length));
		return SLUG.test(slug) ? slug : null;
	}

	// The Projects folder, worked out from this page's own project links
	function projectsBase()
	{
		const link = document.querySelector('.project-modal-link[href*="Projects/"]');
		const href = link ? link.href : new URL('Projects/x.html', window.location.href).href;
		return href.slice(0, href.lastIndexOf('/') + 1);
	}

	function urlFromSlug(slug)
	{
		return projectsBase() + slug + '.html';
	}

	function pageUrl(slug)
	{
		return window.location.pathname + window.location.search + (slug ? HASH_PREFIX + slug : '');
	}

	// --- Opening and closing --------------------------------------------------

	// location.replace() so the popup's page loads don't add their own history entries
	function loadFrame(url)
	{
		try { frame.contentWindow.location.replace(url); }
		catch (err) { frame.src = url; }
	}

	function showModal(slug)
	{
		currentSlug = slug;
		loadFrame(urlFromSlug(slug));
		modal.classList.add('is-open');
		modal.setAttribute('aria-hidden', 'false');
		document.body.classList.add('modal-open');
	}

	async function hideModal()
	{
		currentSlug = null;
		if (document.fullscreenElement)
		{
			try { await document.exitFullscreen(); } catch (err) { /* already left */ }
		}

		modal.classList.remove('is-open');
		modal.setAttribute('aria-hidden', 'true');
		document.body.classList.remove('modal-open');
		loadFrame('about:blank');
	}

	// Opened by the visitor: one history entry, so Back closes it
	function openProject(slug)
	{
		history.pushState({ projectModal: slug }, '', pageUrl(slug));
		showModal(slug);
	}

	// Close button, backdrop, Esc: go through history so Back doesn't reopen it
	function requestClose()
	{
		if (!modal.classList.contains('is-open')) return;
		if (history.state && history.state.projectModal)
		{
			history.back(); // popstate does the closing
		}
		else
		{
			history.replaceState(null, '', pageUrl(null));
			hideModal();
		}
	}

	// Back / Forward, or the address edited by hand
	window.addEventListener('popstate', () =>
	{
		const slug = (history.state && history.state.projectModal) || slugFromHash();
		if (slug)
		{
			if (slug !== currentSlug || !modal.classList.contains('is-open')) showModal(slug);
		}
		else if (modal.classList.contains('is-open'))
		{
			hideModal();
		}
	});

	// --- Inside the popup -------------------------------------------------------

	frame.addEventListener('load', () =>
	{
		let doc;
		try { doc = frame.contentDocument; } catch (err) { return; }
		if (!doc) return;

		// Going Back can make the browser restore the popup's last page even though
		// it's closed: blank it again so nothing keeps running out of sight
		if (!modal.classList.contains('is-open'))
		{
			if (frame.contentWindow.location.href !== 'about:blank') loadFrame('about:blank');
			return;
		}

		// Keep the address on the project being shown
		const slug = slugFromUrl(frame.contentWindow.location.href);
		if (slug && slug !== currentSlug)
		{
			currentSlug = slug;
			history.replaceState({ projectModal: slug }, '', pageUrl(slug));
		}

		// Links between projects replace the popup's page instead of stacking history,
		// so Back still closes the popup in one step
		doc.addEventListener('click', e =>
		{
			if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
			const a = e.target.closest && e.target.closest('a[href]');
			if (!a || (a.target && a.target !== '_self')) return;
			const url = new URL(a.href, doc.baseURI);
			if (url.origin !== window.location.origin) return;
			if (url.pathname === frame.contentWindow.location.pathname && url.hash) return; // same-page anchor
			e.preventDefault();
			frame.contentWindow.location.replace(url.href);
		});
	});

	// --- Wiring -------------------------------------------------------------------

	document.querySelectorAll('.project-modal-link').forEach(link =>
	{
		link.addEventListener('click', function (e)
		{
			const slug = slugFromUrl(this.href);
			if (!slug) return; // not a project page: follow the link normally
			e.preventDefault();
			openProject(slug);
		});
	});

	modal.querySelectorAll('[data-close-modal]').forEach(el =>
	{
		el.addEventListener('click', requestClose);
	});

	// "✕ Close" inside the project page
	window.addEventListener('message', function (e)
	{
		if (e.origin === window.location.origin && e.data && e.data.type === 'closeProjectModal')
		{
			requestClose();
		}
	});

	document.addEventListener('keydown', function (e)
	{
		if (e.key === 'Escape') requestClose();
	});

	// A shared or bookmarked link: open that project, with the plain page underneath
	// in history so Back closes the popup instead of leaving the site
	const initialSlug = slugFromHash();
	if (initialSlug)
	{
		history.replaceState(null, '', pageUrl(null));
		openProject(initialSlug);
	}
})();
