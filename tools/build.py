"""Build Sad Alien.
  python3 tools/build.py          -> build/sadalien.html (Claude artifact version) + docs/ (website, sadalien.auryonplay.com)
Website changes vs the artifact: local three.js (docs/lib), site leaderboard adapter (docs/leaderboard.js + docs/config.js), site meta tags.
"""
import os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, DOCS = os.path.join(ROOT, 'src'), os.path.join(ROOT, 'docs')
order = ['p1.html','p2.js','p2b.js','p3.js','p3b.js','p3m.js','p3w.js','p3c.js','p4.js','p5.js','p5b.js','p6.js','p6b.js','p14.js','p9.js','p9x.js','p9w.js','p10.js','p15.js','p16.js','p11.js','p11b.js','p12.js','p12n.js','p17.js','p18.js','p19.js','p20.js','p21.js','p22.js','p23.js','p24.js','p25.js','p26.js','p13.js']
src = ''.join(open(os.path.join(SRC, f)).read() for f in order)
os.makedirs(os.path.join(ROOT, 'build'), exist_ok=True)
open(os.path.join(ROOT, 'build', 'sadalien.html'), 'w').write(src)
m = re.search(r"<script>\n([\s\S]*?)</script>", src)
open('/tmp/sa_check.js', 'w').write(m.group(1))
r = subprocess.run(['node', '--check', '/tmp/sa_check.js'], capture_output=True, text=True)
if r.returncode: sys.exit('syntax error:\n' + r.stderr[:1500])
s = src
for f in re.findall(r'https://cdn\.jsdelivr\.net/npm/three@0\.128\.0/examples/js/[\w/]+/(\w+\.js)', s) + ['three.min.js']:
    assert os.path.exists(os.path.join(DOCS, 'lib', f)), 'missing docs/lib/' + f
s = s.replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'lib/three.min.js')
s = re.sub(r'https://cdn\.jsdelivr\.net/npm/three@0\.128\.0/examples/js/[\w/]+/(\w+\.js)', r'lib/\1', s)
a = "async function lbInit(){try{if(!window.claude||!claude.use)return;const db=await claude.use('db'),user=await claude.use('user');"
assert s.count(a) == 1
s = s.replace(a, "async function lbInit(){try{const B=window.SA_BACKEND;if(!B&&(!window.claude||!claude.use))return;const db=B?B.db:await claude.use('db'),user=B?B.user:await claude.use('user');")
s = re.sub(r"The global leaderboard shows up in the shared copy of Sad Alien when you\\'re signed in\.", "Your best time is saved on this device.", s)
s = s.replace("Posting to the global board needs Contributor access to this game.", "It could not be posted to the global board just now. Check your connection and finish a run again.")
s = s.replace("kept in this browser AND in your Claude account when you're signed in", "kept in this browser")
head = open(os.path.join(ROOT, 'tools', 'site_head.html')).read()
s = s.replace('<title>Sad Alien</title>', head, 1)
open(os.path.join(DOCS, 'index.html'), 'w').write(s)
print('built build/sadalien.html and docs/index.html', len(s))
