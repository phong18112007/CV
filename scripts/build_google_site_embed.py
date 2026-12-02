"""Generate a self-contained single-file HTML bundle for Google Sites Embed Code."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSET_BASE = "https://phong18112007.github.io/CV/assets/"


def build() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    js = (ROOT / "script.js").read_text(encoding="utf-8")

    css_tag = '<link rel="stylesheet" href="styles.css" />'
    js_tag = '<script src="script.js"></script>'
    if css_tag not in html:
        raise RuntimeError(f"Missing {css_tag} in index.html")
    if js_tag not in html:
        raise RuntimeError(f"Missing {js_tag} in index.html")

    html = html.replace(css_tag, f"<style>\n{css}\n</style>")
    html = html.replace(js_tag, f"<script>\n{js}\n</script>")
    html = html.replace('src="assets/', f'src="{ASSET_BASE}')
    html = html.replace('data-lightbox-img="assets/', f'data-lightbox-img="{ASSET_BASE}')

    out_path = ROOT / "google-site-embed.html"
    out_path.write_text(html, encoding="utf-8")
    print(f"Generated {out_path} ({len(html)} chars)")


if __name__ == "__main__":
    build()
