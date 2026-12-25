import joplin from 'api';
import { ContentScriptType, MenuItemLocation, ToolbarButtonLocation } from 'api/types';

const TEMPLATE = [
	'```live-html',
	'<style>',
	'  .box { padding: 12px; font-family: sans-serif; }',
	'  button { padding: 4px 12px; }',
	'</style>',
	'',
	'<div class="box">',
	'  <h3>Hello Live HTML</h3>',
	'  <button id="btn">Click me</button>',
	'  <span id="out"></span>',
	'</div>',
	'',
	'<script>',
	'  let n = 0;',
	'  document.getElementById("btn").onclick = () => {',
	'    document.getElementById("out").textContent = " clicked " + (++n);',
	'  };',
	'</script>',
	'```',
	'',
].join('\n');

joplin.plugins.register({
	onStart: async function() {
		await joplin.contentScripts.register(
			ContentScriptType.MarkdownItPlugin,
			'liveHtml',
			'./contentScript.js'
		);

		await joplin.commands.register({
			name: 'liveHtml.insertBlock',
			label: 'Insert Live HTML block',
			iconName: 'fas fa-code',
			execute: async () => {
				await joplin.commands.execute('editor.execCommand', {
					name: 'insertText',
					args: [TEMPLATE],
				});
			},
		});

		await joplin.views.toolbarButtons.create('liveHtmlInsertButton', 'liveHtml.insertBlock', ToolbarButtonLocation.EditorToolbar);
		await joplin.views.menuItems.create('liveHtmlInsertMenu', 'liveHtml.insertBlock', MenuItemLocation.Tools);
	},
});
