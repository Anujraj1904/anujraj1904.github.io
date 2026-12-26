"""Refresh static project/credential cards and their embedded data from content.json."""
from pathlib import Path
from html import escape
from urllib.parse import urlsplit
import json,re
root=Path(__file__).resolve().parent
data=json.loads((root/'content.json').read_text())['items']
projects=[x for x in data if x['kind']=='project']
certs=[x for x in data if x['kind']=='certificate']
# Fail loudly if an archive index is accidentally replaced by a case-study file.
for archive in ('index.html','projects/index.html'):
    source=(root/archive).read_text()
    if 'id="project-grid"' not in source:
        raise SystemExit(f'{archive} is not a project archive. Restore the correct index.html before generating cards.')
def e(s):return escape(str(s),quote=True)
def render_project(p,i,base):
    # Pre-render every card, so the archive is available even offline and without JS.
    src=base+p['image'];small=base+p['imageSmall'];url=urlsplit(p['url']);host=url.netloc+(url.path if url.path!='/' else '')
    return (
      f'<article class="project tilt" data-categories="{e(" ".join(p["categories"]))}" data-slug="{e(p["slug"])}">'
      f'<div class="project-art" aria-hidden="true" style="--accent:{e(p["accent"])};--project-color:{e(p["color"])}">'
      f'<img class="project-photo" alt="" width="640" height="440" loading="lazy" decoding="async" src="{e(src)}" srcset="{e(small)} 400w, {e(src)} 640w" sizes="(max-width:600px) calc(100vw - 32px), (max-width:1020px) 47vw, (max-width:1500px) 31vw, 470px">'
      f'<div class="mini-window"><div class="window-bar"><i></i><i></i><i></i><span title="{e(p["url"])}">{e(host)}</span></div>'
      f'<div class="window-content"><div class="window-logo">{e(p["initial"])}</div><div class="window-text">{e(p["name"])}<small>{e(p["type"])}</small></div></div></div></div>'
      f'<div class="project-body"><div class="project-type">{e(p["type"])}</div><h3>{e(p["name"])}</h3><p>{e(p["description"])}</p><div class="project-actions">'
      f'<a href="{e(p["url"])}" target="_blank" rel="noopener" aria-label="Visit website for {e(p["name"])}">Visit website</a>'
      + (f'<a href="{e(p["repoUrl"])}" target="_blank" rel="noopener" aria-label="View source repository for {e(p["name"])}">Repository</a>' if p.get('repoUrl') else '')
      +f'<button type="button" data-project="{i}" aria-label="Read details about {e(p["name"])}" hidden>Details</button>'
      f'<a href="{base}projects/{e(p["slug"])}/index.html">Project page</a></div></div></article>'
    )
def render_cert(c):
    return f'<article class="credential-card tilt" id="{e(c["id"])}"><div class="document-icon certificate-icon" aria-hidden="true"><i></i><i></i><i></i><b></b></div><div><p class="project-type">{e(" · ".join(filter(None,[c.get("issuer"),c.get("date")])))}</p><h3>{e(c["title"])}</h3><p>{e(c["description"])}</p><a class="btn secondary" href="{e(c["url"])}" target="_blank" rel="noopener noreferrer">View document</a></div></article>'
for rel,base in [('index.html','./'),('projects/index.html','../'),('credentials/index.html','../')]:
    p=root/rel;s=p.read_text()
    if 'id="project-grid"' in s:
        cards='\n'.join(render_project(x,i,base) for i,x in enumerate(projects))
        # markers keep this generator safely re-runnable.
        s=re.sub(r'(<div id="project-grid" class="projects">)(?:<!-- project-cards:start -->.*?<!-- project-cards:end -->)?(</div>)(?=<div id="project-empty")',lambda m:m[1]+'<!-- project-cards:start -->\n'+cards+'\n<!-- project-cards:end -->'+m[2],s,flags=re.S)
        s=re.sub(r'(<div id="project-count" role="status">).*?(</div>)',lambda m:m[1]+f'{len(projects)} of {len(projects)} projects'+m[2],s,flags=re.S)
        s=re.sub(r'id="project-search" type="search"(?: autocomplete="off")*','id="project-search" type="search" autocomplete="off"',s)
        s=re.sub(r'<noscript><p>Enable JavaScript to browse the project gallery,.*?</noscript>','<noscript><p>All projects are available; enable JavaScript for search, category filters and detail popups.</p><style>.filters,.search-wrap{display:none}</style></noscript>',s,flags=re.S)
        embedded=json.dumps({'items':projects},ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
        markup=f'<script type="application/json" id="portfolio-content">{embedded}</script>'
        if 'id="portfolio-content"' in s:s=re.sub(r'<script type="application/json" id="portfolio-content">.*?</script>',lambda _:markup,s,flags=re.S)
        else:s=s.replace('</body>',markup+'\n</body>')
    if 'id="credential-grid"' in s:
        cards='\n'.join(render_cert(c) for c in certs)
        s=re.sub(r'(<div class="credential-grid" id="credential-grid">)(?:<p>Loading credentials…</p>|<!-- credential-cards:start -->.*?<!-- credential-cards:end -->)(</div>)',lambda m:m[1]+'<!-- credential-cards:start -->\n'+cards+'\n<!-- credential-cards:end -->'+m[2],s,flags=re.S)
    s=re.sub(r'<strong id="live-project-total">[^<]*</strong>',f'<strong id="live-project-total">{len(projects)}</strong>',s)
    p.write_text(s)
