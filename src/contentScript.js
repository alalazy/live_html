// Markdown-it plugin: renders ```live-html fenced blocks
// inside a sandboxed iframe (scripts allowed, but no same-origin access,
// no top navigation, no popups, no forms).

const MAX_AUTO_HEIGHT = 1500;
const DEFAULT_HEIGHT = 150;

function escapeAttr(s) {
	return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function parseInfo(info) {
	const words = (info || '').trim().split(/\s+/).filter(Boolean);
	if (!words.length) return null;

	const lang = words[0].toLowerCase();
	const rest = words.slice(1);
	if (lang !== 'live-html') return null;

	let height = null;
	for (const w of rest) {
		const m = /^height=(\d{2,4})(px)?$/i.exec(w);
		if (m) height = Math.min(parseInt(m[1], 10), 5000);
	}
	return { height };
}

// Script appended to the iframe document: reports content height to the parent.
const RESIZE_SCRIPT = `<script>(function(){
var max=${MAX_AUTO_HEIGHT};
function send(){
	var h=Math.ceil(document.documentElement.getBoundingClientRect().height);
	parent.postMessage({type:'live-html-resize',height:Math.min(h,max)},'*');
}
window.addEventListener('load',send);
window.addEventListener('resize',send);
if(window.ResizeObserver){new ResizeObserver(send).observe(document.documentElement);}
setTimeout(send,50);
})();<\/script>`;

function buildDocument(code) {
	const isFullDoc = /<html[\s>]/i.test(code) || /<!doctype/i.test(code);
	if (isFullDoc) return code + RESIZE_SCRIPT;
	return '<!DOCTYPE html><html><head><meta charset="utf-8">' +
		'<meta name="viewport" content="width=device-width, initial-scale=1">' +
		'</head><body>' + code + RESIZE_SCRIPT + '</body></html>';
}

module.exports = {
	default: function(_context) {
		return {
			plugin: function(markdownIt, _options) {
				const defaultRender = markdownIt.renderer.rules.fence || function(tokens, idx, options, env, self) {
					return self.renderToken(tokens, idx, options);
				};

				markdownIt.renderer.rules.fence = function(tokens, idx, options, env, self) {
					const token = tokens[idx];
					const parsed = parseInfo(token.info);
					if (!parsed) return defaultRender(tokens, idx, options, env, self);

					const srcdoc = escapeAttr(buildDocument(token.content));
					const fixed = parsed.height !== null;
					const height = fixed ? parsed.height : DEFAULT_HEIGHT;
					const dataFixed = fixed ? ' data-fixed-height="1"' : '';

					return `<div class="live-html-container">` +
						`<iframe class="live-html-frame" sandbox="allow-scripts" referrerpolicy="no-referrer"` +
						` loading="eager"${dataFixed} style="height:${height}px" srcdoc="${srcdoc}"></iframe>` +
						`</div>`;
				};
			},
			assets: function() {
				return [
					{ name: 'liveHtml.css' },
					{ name: 'liveHtmlViewer.js' },
				];
			},
		};
	},
};
