# index.html を作り直す:python src/build.py
import base64,json,os,re
H=os.path.dirname(os.path.abspath(__file__))
R=lambda p:open(os.path.join(H,p),encoding='utf-8').read()
js='\n'.join(["const $=id=>document.getElementById(id);",R('mm.js'),R('sf.js'),R('recparts.js'),R('engine.js'),R('app.js'),R('chord.js'),R('form.js'),R('link.js')])
lame=R('lamejs.iife.js')
assert '</script' not in js and '</script' not in lame
demo=json.dumps(json.loads(R('demo.json')),ensure_ascii=False)
libs='<script>/* lamejs LGPL-3.0 */\n'+lame+'\n</script>\n<script>\n{const DEMO='+demo.replace('<','\\u003c')+';\n'+js+'\n}</script>'
h=R('page.html')
for k,v in (('/*VER*/',R('VERSION').strip()),('/*SF*/',base64.b64encode(open(os.path.join(H,'TimGM6mb.sf2.gz'),'rb').read()).decode()),('/*MCPB*/',base64.b64encode(open(os.path.join(H,'..','m-studio.mcpb'),'rb').read()).decode()),('/*LIBS*/',libs)):
    assert h.count(k)==(2 if k=='/*VER*/' else 1),k
    h=h.replace(k,v)
open(os.path.join(H,'..','index.html'),'w',encoding='utf-8',newline='\n').write(h)
print('ok',len(h))
