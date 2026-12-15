"""Build the two private, digest-pinned site exhibits. Never commit the output."""
import argparse
import hashlib
import re
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('gis', type=Path)
parser.add_argument('twin', type=Path)
parser.add_argument('output', type=Path)
args = parser.parse_args()
out = args.output.resolve()
if Path(__file__).resolve().parents[1] in [out, *out.parents]:
    raise SystemExit('The private output must be outside the repository.')

def reviewed(path, expected):
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != expected:
        raise SystemExit('Unreviewed input: ' + path.name)
    return data.decode('utf-8')

gis = reviewed(args.gis, '7f8f57a2bfea40ab375cad64166525b8497b3436465734598e29f114e5adee55')
twin = reviewed(args.twin, 'df4d2b3ce3e90218a791ee8e78df1ca090e31edf12c1119933fe810217a1fc24')
policy = """<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'">"""
gis = gis.replace('<meta charset="utf-8">', '<meta charset="utf-8">'+policy, 1)
# The opaque sandbox receives a dedicated channel, never a session token or DOM access.
start = gis.index('const storageKey=')
end = gis.index('\n', gis.index('try{records=JSON.parse(localStorage', start))
gis = gis[:start] + """
let hostPort;
window.addEventListener('message',function connect(event){
 if(event.source!==parent||event.data!=='waterx:gis:init'||!event.ports[0]||hostPort)return;
 window.removeEventListener('message',connect);
 hostPort=event.ports[0];
 hostPort.onmessage=({data})=>{
  if(data.type==='init'){
   storageOK=data.available;records=Array.isArray(data.records)?data.records:[];
   start().catch(()=>{$('wait').textContent='地图加载失败，请重新打开。'});
  }else if(data.type==='unavailable'){
   storageOK=false;if(tab==='business')business()
  }
 };
 hostPort.postMessage({type:'ready'});
});
""" + gis[end:]
gis = re.sub(r'<a target="_blank" rel="noopener" href="\.\./[^"]+">', '<button id="openTwin">',gis).replace('</a>','</button>')
gis = gis.replace("$('pane').innerHTML=html;", """$('pane').innerHTML=html;
 if($('openTwin'))$('openTwin').onclick=()=>hostPort.postMessage({type:'openTwin'});""")
gis = gis.replace("try{localStorage.setItem(storageKey,JSON.stringify(records));storageOK=true}catch{storageOK=false}", "hostPort.postMessage({type:'save',records});")
gis = gis[:gis.rindex('start().catch(')] + '</script></html>\n'
if any(s in gis for s in ['localStorage','href="../','target="_blank"']) or 'id="openTwin"' not in gis:
    raise SystemExit('Unexpected navigation or storage reference')

# Apply the reviewed chrome offline. The two frames cannot inherit host styles.
scripts = Path(__file__).resolve().parent
ui = scripts.parent / 'apps/admin-web/src'
components = (ui / 'waterx-components.css').read_text(encoding='utf-8')
start = components.index('#app .wx-fullscreen-action {')
end = components.index('\n', components.index('#app .wx-fullscreen-action:focus-visible', start))
shared = (ui / 'design-tokens.css').read_text(encoding='utf-8')
shared += components[start:end+1].replace('#app .wx-fullscreen-action', ':root button.wx-fullscreen-action')

def styles(module):
    layout = (scripts / 'site-showcase' / (module + '.css')).read_text(encoding='utf-8')
    return '<style>' + shared + layout + '</style>'

def replace_once(html, old, new):
    if html.count(old) != 1:
        raise SystemExit('Unexpected site template: missing or repeated control')
    return html.replace(old, new)

def fullscreen_button(key):
    return f'<button id="{key}" class="wx-fullscreen-action" aria-pressed="false" title="全屏"><span aria-hidden="true">⛶</span><span>全屏</span></button>'

def fullscreen_handler(key):
    return """{
 const control=document.getElementById('%s');
 function sync(){
   const on=!!document.fullscreenElement;
   control.setAttribute('aria-pressed',String(on));
   control.title=control.lastElementChild.textContent=on?'退出全屏':'全屏';
   window.dispatchEvent(new Event('resize'));
 }
 control.onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
   catch{control.title='当前浏览器限制了全屏，请用 Chrome 打开预览';}
 };
 document.addEventListener('fullscreenchange',sync);
}""" % key

def header(html):
    return html[html.index('<header>'):html.index('</header>') + len('</header>')]

toolbar = header(gis)
docs = toolbar[toolbar.index('<button id="sources"'):toolbar.index('<button id="full"')]
docs = docs.replace('<em style="font-style:normal">图纸与口径</em>', '')
docs = docs.replace('title="图纸与口径"', 'title="图纸与口径" aria-label="图纸与口径"')
back = toolbar[toolbar.index('<button id="backToMap"'):toolbar.index('<button id="sources"')]
gis = replace_once(gis, toolbar, '')
gis = replace_once(gis, '厂区近景</button></div>', '厂区近景</button>' + fullscreen_button('full') + '</div>')
zoom = '<div id="zoom" class="card">'
gis = replace_once(gis, zoom, zoom + docs)
gis = replace_once(gis, '<div id="layerbody">', back + '<div id="layerbody">')
gis = replace_once(gis, "$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();",
                   fullscreen_handler('full'))
gis = replace_once(gis, '<main>', styles('gis') + '<main>')

toolbar = header(twin)
phase = toolbar[toolbar.index('<label'):toolbar.index('</label>') + len('</label>')]
twin = replace_once(twin, toolbar, '')
twin = replace_once(twin, '<footer>', '<footer>' + phase + '<button id="compare">汇报图对照</button>')
twin = replace_once(twin, '<button id="fullscreen">⛶ 全屏</button>', fullscreen_button('fullscreen'))
# Only the fullscreen handler changes. Keep the scene, materials and cut controls intact.
start = twin.index(" $('fullscreen').onclick=")
end = twin.index('\n', twin.index("document.addEventListener('fullscreenchange'", start))
twin = twin[:start] + fullscreen_handler('fullscreen') + twin[end:]
twin = replace_once(twin, '</head>', styles('twin') + '</head>')

out.mkdir(parents=True,exist_ok=True)
for name,html in [('gis.html',gis),('twin.html',twin)]:
    if 'Content-Security-Policy' not in html:
        raise SystemExit('Expected sandbox content policy')
    data=html.encode('utf-8')
    (out/name).write_bytes(data)
    print(name,len(data),hashlib.sha256(data).hexdigest())
