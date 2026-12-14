import json
s=open('Main.java').read()
a=s.index('        new Wall')
b=s.index('        new Unit')
c=s.rindex('    }')
w=[i.strip().split(' ',3) for i in open('words')]
open('assets/data.js','w').write('const [head,wall,unit,tail,words]='+json.dumps([s[:a],s[a:b],s[b:c],s[c:],w],ensure_ascii=False)+';')
