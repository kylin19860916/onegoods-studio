"""Build static, independently readable Traditional Chinese, Simplified and English pages."""
from pathlib import Path
import json, re, hashlib, subprocess

root = Path(__file__).resolve().parent
src, dist = root / 'src', root / 'public'
translations = json.loads((src / 'translations.json').read_text())
pattern = re.compile('|'.join(re.escape(k) for k in sorted(translations, key=len, reverse=True)))
origin = 'https://onegoods.studio'
font_dirs = ('noto-sans-tc', 'noto-sans-sc', 'space-grotesk', 'jetbrains-mono')
site_font_css = ''.join((dist / 'assets' / 'fonts' / name / 'fonts.css').read_text() for name in font_dirs)
mix_labels = json.loads((src / 'mixdesk-data.json').read_text())['labels']
label_tokens = re.compile(r'__MIX_LANG_(material|color|play|customText)__')
mix_header = (src / 'mix-header.inc').read_text().strip()
mix_footer = (src / 'mix-footer.inc').read_text().strip()

build_id = hashlib.sha256(b''.join(p.read_bytes() for p in sorted(src.glob('*')) if p.is_file()) + (root / 'server' / 'keyring-geometry.mjs').read_bytes() + site_font_css.encode()).hexdigest()[:12]
locales = [('zh-Hant', '', 0), ('zh-Hans', 'zh-cn', None), ('en', 'en', 1)]

workspace_source = (src / 'nameplate.html').read_text()
service_markup = (src / 'service-strip.inc').read_text().strip()
workspace_markup = re.search(r'<main[^>]*>(.*?)</main>', workspace_source, flags=re.S)[1].strip()

for lang, folder, column in locales:
    target = dist / folder
    target.mkdir(exist_ok=True)
    def translate(text):
        return text if column is None else pattern.sub(lambda m: translations[m[0]][column], text)
    for page in src.glob('*.html'):
        if page.name == 'internal-checkout.html' and folder:
            continue
        raw = page.read_text().replace('<!-- storefront-service-strip -->', service_markup)
        if page.name == 'custom.html':
            raw = raw.replace('<!-- customization-workspace -->', workspace_markup)
        if '<!-- mix-header -->' in raw:
            raw = raw.replace('<!-- mix-header -->', mix_header).replace('</body>', mix_footer + '\n</body>')
        if '<header class="r2-header' in raw:
            raw = re.sub(r'(<a class="brand"[^>]*>)<img[^>]*><img[^>]*>',
                         r'\g<1><img class="mix-wordmark" src="assets/ogs-wordmark-ink.svg" alt="OGS">', raw, count=1)
            raw = re.sub(r'(<header class="r2-header[^"]*">.*?)(<nav (?!class="language-switch")[^>]*>.*?</nav>)(</header>)',
                         lambda m: m[1] + m[2] + '<details class="mix-menu"><summary aria-label="开启选单"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary>' + m[2] + '</details>' + m[3],
                         raw, count=1, flags=re.S)
            raw = re.sub(r'<footer\b[^>]*>.*?</footer>', lambda _: mix_footer, raw, count=1, flags=re.S)
        text = translate(raw).replace('lang="zh-Hans"', f'lang="{lang}"')
        if folder:
            text = text.replace('href="assets/', 'href="../assets/').replace('src="assets/', 'src="../assets/')
            for asset in ('href="style.css"', 'src="nameplate.js"', 'src="locale.js"', 'src="taiwan-address.js"'):
                text = text.replace(asset, asset.replace('="', '="../'))
        # All locale pages have static content and metadata even without JavaScript.
        canonical = f'{origin}/{folder + "/" if folder else ""}{page.name}'
        text = re.sub(r'<link rel="canonical"[^>]*>', '', text)
        meta = f'<link rel="canonical" href="{canonical}">'
        for alt, directory, _ in locales:
            meta += f'<link rel="alternate" hreflang="{alt}" href="{origin}/{directory + "/" if directory else ""}{page.name}">'
        # Preload only the active locale's storefront fonts. The checkout HTML stays structurally stable.
        if page.name not in {'checkout.html', 'internal-checkout.html'}:
            locale_font = 'noto-sans-sc' if lang == 'zh-Hans' else 'noto-sans-tc'
            latin_fonts = (f'{locale_font}/{locale_font}-latin-400-normal',
                           'space-grotesk/space-grotesk-latin-500-normal',
                           'jetbrains-mono/jetbrains-mono-latin-500-normal')
            preload = ''.join(f'<link rel="preload" href="/assets/fonts/{font}.woff2" as="font" type="font/woff2" crossorigin>' for font in latin_fonts)
            text = text.replace('<link rel="stylesheet" href=', preload + '<link rel="stylesheet" href=', 1)
        text = text.replace('</head>', meta + '</head>')
        if '</header>' in text:
            options = []
            for alternate, directory, _ in locales:
                prefix = '../' if folder else ''
                url = prefix + (directory + '/' if directory else '') + page.name
                label = {'zh-Hant': '繁體中文', 'zh-Hans': '简体中文', 'en': 'English'}[alternate]
                current = ' aria-current="true"' if lang == alternate else ''
                options.append(f'<a href="{url}" lang="{alternate}" hreflang="{alternate}" data-language="{alternate}"{current}>{label}</a>')
            current_label = {'zh-Hant': '繁', 'zh-Hans': '简', 'en': 'en'}[lang]
            switch_label = {'zh-Hant': '切換語言，目前：繁體中文', 'zh-Hans': '切换语言，当前：简体中文', 'en': 'Change language. Current: English'}[lang]
            if page.name not in {'checkout.html', 'internal-checkout.html'}:
                switch_label = {'zh-Hant': '語言：繁體中文', 'zh-Hans': '语言：简体中文', 'en': 'Language: English'}[lang]
            chevron = '<span class="language-chevron" aria-hidden="true"></span>'
            if '<header class="r2-header">' in text:
                chevron = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
            nav = f'<nav class="language-switch" aria-label="Language"><details class="language-menu"><summary aria-label="{switch_label}">{current_label}{chevron}</summary><div class="language-options">' + ''.join(options) + '</div></details></nav>'
            text = text.replace('</header>', nav + '</header>')
            prefix = '../' if folder else ''
            for script_name in ('app.js', f'{prefix}nameplate.js'):
                tag = f'<script src="{script_name}"'
                text = text.replace(tag, f'<script src="{prefix}locale.js" defer></script>' + tag)
        if lang == 'en':
            text = text.replace('makerworld.com/zh/', 'makerworld.com/en/')
        for asset in ['style.css', 'app.js', 'locale.js', 'nameplate.js', 'taiwan-address.js', 'checkout-address-search.js', 'custom-types.js', 'home-custom.js']:
            text = re.sub(r'((?:src|href)="[^"?]*' + re.escape(asset) + r')(")', lambda m: m[1] + "?v=" + build_id + m[2], text)
        (target / page.name).write_text(text)
    script = translate((src / 'app.js').read_text()).replace("'/mixdesk.js'", f"'/mixdesk.js?v={build_id}'")
    if lang == 'en':
        script = script.replace('makerworld.com/zh/', 'makerworld.com/en/')
    (target / 'app.js').write_text(script)
    (target / 'checkout-address-search.js').write_text(translate((src / 'checkout-address-search.js').read_text()))
(dist / 'style.css').write_text(site_font_css + (src / 'style.css').read_text())
for script_name in ('checkout-preview.js', 'checkout-preview-shipping.js'):
    (dist / script_name).write_text((src / script_name).read_text())
(dist / 'taiwan-address.js').write_text((src / 'taiwan-address.js').read_text().replace('__OGS_TW_ADDRESS_DATA__', (src / 'taiwan-address-data.json').read_text().strip()))
(dist / 'locale.js').write_text((src / 'locale.js').read_text())
(dist / 'custom-types.js').write_text((src / 'custom-types.js').read_text())
(dist / 'custom-options.js').write_text((src / 'custom-options.js').read_text())
subprocess.run([
    str(root / 'node_modules' / '.bin' / 'esbuild'), 'src/mixdesk.js',
    '--bundle', '--platform=browser', '--format=esm', '--minify', '--outfile=public/mixdesk.js',
], cwd=root, check=True)
subprocess.run([
    str(root / 'node_modules' / '.bin' / 'esbuild'), 'src/home-custom.js',
    '--bundle', '--platform=browser', '--format=esm', '--minify',
    '--external:/home-custom-viewer.js', '--outfile=public/home-custom.js',
], cwd=root, check=True)
subprocess.run([
    str(root / 'node_modules' / '.bin' / 'esbuild'), 'src/home-custom-viewer.js',
    '--bundle', '--platform=browser', '--format=esm', '--minify', '--legal-comments=eof',
    '--outfile=public/home-custom-viewer.js',
], cwd=root, check=True)

subprocess.run([
    str(root / 'node_modules' / '.bin' / 'esbuild'), 'src/nameplate.js',
    '--bundle', '--platform=browser', '--format=iife', '--minify', '--legal-comments=eof',
    '--outfile=public/nameplate.js',
], cwd=root, check=True)
print(f'Built 3 locales × {len(list(src.glob("*.html")))} routes, localized product data and metadata.')

# Shared admin assets are private-data free; record access is enforced by the server.
import shutil
for name in ["admin.css", "admin.js"]:
    shutil.copy2(root / "admin" / name, dist / name)

subprocess.run([
    str(root / 'node_modules' / '.bin' / 'esbuild'), 'src/admin-shipping-pdf.js',
    '--bundle', '--platform=browser', '--format=esm', '--minify', '--legal-comments=eof',
    '--outfile=public/admin-shipping-pdf.js',
], cwd=root, check=True)

# Sharing metadata is embedded in the initial HTML for link previews.
from html import escape
from opencc import OpenCC
traditional = OpenCC('s2twp')
for lang, folder, _ in locales:
    directory = dist / folder
    for page in directory.glob('*.html'):
        if not (src / page.name).exists():
            continue
        text = page.read_text()
        if lang == 'zh-Hant':
            text = traditional.convert(text)
            if page.name in {'custom.html', 'nameplate.html', 'purchase-policy.html'}:
                # OpenCC prefers 字型; the approved storefront terminology is 字體.
                text = text.replace('字型', '字體')
        locale_index = {'zh-Hant': 0, 'zh-Hans': 1, 'en': 2}[lang]
        text = label_tokens.sub(lambda match: mix_labels[match[1]][locale_index], text)
        text = text.replace('__MIX_FONT_LABEL__', ('字體', '字体', 'Typeface')[locale_index])
        title = re.search(r'<title>(.*?)</title>', text).group(1)
        description = re.search(r'<meta name="description" content="([^"]*)"', text)
        description = description.group(1) if description else title
        canonical = f'{origin}/{folder + "/" if folder else ""}{page.name}'
        metadata = (f'<meta property="og:type" content="website"><meta property="og:title" content="{escape(title, quote=True)}">'
                    f'<meta property="og:description" content="{escape(description, quote=True)}"><meta property="og:url" content="{canonical}">'
                    f'<meta property="og:image" content="{origin}/assets/ogs-sharing.jpg"><meta property="og:image:width" content="1200">'
                    f'<meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">')
        page.write_text(text.replace('</head>', metadata + '</head>'))
public_pages = ['index.html', 'products.html', 'custom.html', 'about.html', 'nameplate.html', 'purchase-policy.html', 'privacy.html']
urls = [f'{origin}/{folder + "/" if folder else ""}{page}' for _, folder, _ in locales for page in public_pages]
(dist / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    + ''.join('<url><loc>' + url + '</loc></url>' for url in urls) + '</urlset>')
(dist / 'robots.txt').write_text('User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /internal-checkout\nSitemap: ' + origin + '/sitemap.xml\n')
