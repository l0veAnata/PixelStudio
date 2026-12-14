exec(open('v3.py').read().split(" shot('lib3')")[0]+r"""
 ev("Host.writeClip=s=>window.saved=s;Host.readClip=i=>acceptClip(i+'|'+window.saved)")
 t.get_by_text('高炉',exact=True).first.click()
 ev("itemIds()")
 print(ev("$('idRows').innerText"))
 t.fill('#idFilter','refined-iron')
 click('#idRows button')
 assert ev('saved')=='refined-iron'
 ev("$('idRows').querySelectorAll('button')[1].click()")
 assert ev('saved')=='精铁'
 ev("box.close();cm.setCursor(0,0);selectText();$('plainCode').setSelectionRange(0,4);$('takeRange').click();copyCode()")
 print(ev("saved"))
 assert ev("saved===cm.getValue().slice(0,4)")
 ev("window.before=cm.getValue();window.saved='abc|d\\r\\nxyz';pasteCode()")
 print(ev('cm.getValue().slice(0,20)'))
 assert ev("cm.getValue()==='abc|d\\nxyz'+before.slice(4)")
 ev("cm.undo();switchMode(false);itemIds();$('idRows').lastChild.querySelectorAll('button')[1].click()")
 assert ev("saved==='refined'")
 assert ev("decode(encode('description'))==='description' && encode('description')==='描述'") if ev("isCN()") else ev("translate('描述',false,lang)==='description'")
 assert not errors
""")
