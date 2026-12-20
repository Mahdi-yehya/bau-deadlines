"""Checks the App Store text against Apple's limits: python3 -I store/check.py"""
import pathlib, re, sys
text = (pathlib.Path(__file__).parent / 'app-store.md').read_text()
limits = {'name': 30, 'subtitle': 30, 'promo': 170, 'keywords': 100, 'description': 4000, 'review': 4000}
bad = False
for key, most in limits.items():
    body = re.search(rf'```{key}\n(.*?)\n```', text, re.S)[1]
    size = len(body.encode()) if key in ('keywords', 'review') else len(body)
    bad |= size > most
    print(f'{"TOO LONG" if size > most else "ok":8} {key}: {size} of {most}')
sys.exit(bad)
