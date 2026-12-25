// Runs in the Joplin note viewer: adjusts iframe heights from sandboxed content messages.
(function() {
	if (window.__liveHtmlViewerInstalled) return;
	window.__liveHtmlViewerInstalled = true;

	window.addEventListener('message', function(event) {
		const data = event.data;
		if (!data || data.type !== 'live-html-resize' || typeof data.height !== 'number') return;

		const frames = document.querySelectorAll('iframe.live-html-frame');
		for (let i = 0; i < frames.length; i++) {
			const frame = frames[i];
			if (frame.contentWindow !== event.source) continue;
			if (frame.getAttribute('data-fixed-height')) return;
			const h = Math.max(20, Math.min(Math.ceil(data.height), 5000));
			frame.style.height = h + 'px';
			return;
		}
	});
})();
