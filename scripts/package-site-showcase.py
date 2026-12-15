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
out.mkdir(parents=True,exist_ok=True)
for name,html in [('gis.html',gis),('twin.html',twin)]:
    if 'Content-Security-Policy' not in html:
        raise SystemExit('Expected sandbox content policy')
    data=html.encode('utf-8')
    (out/name).write_bytes(data)
    print(name,len(data),hashlib.sha256(data).hexdigest())
