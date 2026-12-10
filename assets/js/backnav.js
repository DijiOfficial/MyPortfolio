(function () {
	const homeUrl = (document.currentScript && document.currentScript.dataset.home) || '../index.html';

	function isInSiteModal() {
		if (window.self === window.top) {
			return false;
		}
		try {
			return window.parent.location.origin === window.location.origin
				&& window.parent.document.getElementById('projectModal') !== null;
		} catch (err) {
			return false;
		}
	}

	function cameFromSite() {
		if (!document.referrer || window.history.length < 2) {
			return false;
		}
		try {
			return new URL(document.referrer).origin === window.location.origin;
		} catch (err) {
			return false;
		}
	}

	const inModal = isInSiteModal();
	const canGoBack = !inModal && cameFromSite();

	const button = document.createElement('a');
	button.className = 'page-back';
	button.href = homeUrl;
	button.textContent = inModal ? '✕ Close' : (canGoBack ? '← Back' : '← Home');
	button.setAttribute('aria-label', inModal ? 'Close this project' : (canGoBack ? 'Go back to the previous page' : 'Go to the home page'));

	button.addEventListener('click', (e) => {
		if (inModal) {
			e.preventDefault();
			window.parent.postMessage({ type: 'closeProjectModal' }, window.location.origin);
		} else if (canGoBack) {
			e.preventDefault();
			window.history.back();
		}
	});

	document.body.appendChild(button);
})();
