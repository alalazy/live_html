# Live HTML (Joplin plugin)

Write HTML, CSS and JavaScript in a fenced code block and see it rendered (scripts executed) in the Markdown viewer.

## Usage

Use `Tools > Insert Live HTML block` (or the editor toolbar button), or type a fence manually:

````
```live-html
<style>h3 { color: tomato; }</style>
<h3>Hello</h3>
<script>document.querySelector('h3').textContent += ' world';</script>
```
````

- Only the `live-html` fence language is recognised.
- Height adapts automatically (up to 1500px). Use `live-html height=400` to fix the height.
- Both HTML fragments and full documents (`<!DOCTYPE html>...`) work.

## Security

Each block is rendered in an `<iframe sandbox="allow-scripts">` with `srcdoc`. Without `allow-same-origin` the content runs in an opaque origin: it cannot access Joplin's DOM, APIs, cookies or local storage, and cannot navigate the top page, open popups or submit forms. Scripts can still make network requests (e.g. load CDN libraries), so only render code you trust.
