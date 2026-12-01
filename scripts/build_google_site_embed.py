"""Generate a single-file HTML bundle for Google Sites 'Embed code' from index.html."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CDN_BASE = "https://cdn.jsdelivr.net/gh/phong18112007/CV@main/assets/img/"


def build() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    js = (ROOT / "script.js").read_text(encoding="utf-8")

    html = html.replace(
        '<link rel="stylesheet" href="styles.css" />',
        f"<style>\n{css}\n</style>",
    )
    html = html.replace(
        '<script src="script.js"></script>',
        f"<script>\n{js}\n</script>",
    )
    html = html.replace('src="assets/img/', f'src="{CDN_BASE}')

    out_path = ROOT / "google-site-embed.html"
    out_path.write_text(html, encoding="utf-8")
    print(f"Generated {out_path} ({len(html)} chars)")


if __name__ == "__main__":
    build()
