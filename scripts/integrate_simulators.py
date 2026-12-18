"""Copie les simulateurs d'origine dans public/simulators/ avec les seuls ajouts
nécessaires à l'intégration WATCH EXPERIENCE (mode « compare » activé par l'URL).
Usage (depuis la racine du projet) :
  python3 scripts/integrate_simulators.py ".." "."
(<dossier_source> contient « Simulation Garmin Forerunner 265.html » et « Simulation COROS PACE 4.html »)"""
import sys, pathlib

src, proj = map(pathlib.Path, sys.argv[1:3])

BOOT = """<!-- WATCH EXPERIENCE : intégration. ?embed=compare active le mode comparateur (panneau sous la montre). Sans paramètre, la page reste identique à l'original. -->
<script>(function(){try{var m=new URLSearchParams(location.search).get('embed');if(m==='compare')document.documentElement.classList.add('wx-embed','wx-compare')}catch(e){}})();</script>
"""

SIMS = {
    "garmin": {
        "file": "Simulation Garmin Forerunner 265.html",
        "css": """<style id="wx-embed-css">
/* WATCH EXPERIENCE : mode comparateur (n'agit que si html.wx-compare) */
html.wx-compare body{background:#0b0c0f}
html.wx-compare .app{grid-template-columns:minmax(0,1fr)}
html.wx-compare .stage{min-height:100vh;padding:6px 0}
html.wx-compare .panel{border-left:0;border-top:1px solid var(--line);max-height:none}
</style>
""",
        "patches": [(
            "const mob=innerWidth<=920;const aw=st.clientWidth-16,ah=(mob?innerHeight*.78:innerHeight-20);",
            "const emb=document.documentElement.classList.contains('wx-compare');const mob=innerWidth<=920&&!emb;const aw=st.clientWidth-16,ah=(mob?innerHeight*.78:innerHeight-(emb?12:20));",
        )],
    },
    "coros": {
        "file": "Simulation COROS PACE 4.html",
        "css": """<style id="wx-embed-css">
/* WATCH EXPERIENCE : mode comparateur (n'agit que si html.wx-compare) */
html.wx-compare .top{display:none}
html.wx-compare .lay{grid-template-columns:minmax(0,1fr);padding-top:4px}
html.wx-compare .stage{position:relative;min-height:100vh;justify-content:center;padding:4px 0}
html.wx-compare .cap{display:none}
</style>
""",
        "patches": [(
            "function fit(){const w=Math.min(520,$('.stage').clientWidth),wide=innerWidth>980;const k=Math.max(.5,Math.min(1,w/520,wide?(innerHeight-150)/640:1));",
            "function fit(){const emb=document.documentElement.classList.contains('wx-compare');const w=Math.min(520,$('.stage').clientWidth),wide=innerWidth>980;const k=Math.max(emb?.3:.5,Math.min(1,w/520,emb?(innerHeight-84)/640:wide?(innerHeight-150)/640:1));",
        )],
    },
}

for key, cfg in SIMS.items():
    html = (src / cfg["file"]).read_text(encoding="utf-8")
    anchor = '<meta charset="utf-8">\n'
    assert html.count(anchor) == 1, (key, "charset")
    html = html.replace(anchor, anchor + BOOT, 1)
    assert html.count("</head>") == 1, (key, "head")
    html = html.replace("</head>", cfg["css"] + "</head>", 1)
    for old, new in cfg["patches"]:
        assert html.count(old) == 1, (key, old[:40])
        html = html.replace(old, new, 1)
    out = proj / "public" / "simulators" / key / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print(key, "->", out, len(html))
