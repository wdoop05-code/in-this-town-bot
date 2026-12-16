import sys
n=sys.argv[1]
s=open('main.js').read()
a=s.index('// ---------- shots ----------'); b=s.index('// ---------- captions ----------')
out=s[:a]+open('props.js').read()+'\n'+(open('props_extra.js').read()+'\n' if int(n)>=5 else '')+open(f'shots{n}.js').read()+'\n'+s[b:]
out=out.replace("  drawCaptions(t);\n","  drawCaptions(t);\n  drawTitle(t);\n  if (typeof drawOverlay === 'function') drawOverlay(t);\n")
out=out.replace("const TAIL = 1.2;","const TAIL = 1.6;")
open(f'main{n}.js','w').write(out)
open(f'lines{n}.js','w').write('window.LINES_DATA = '+open(f'lines{n}.json').read()+';')
open(f'index{n}.html','w').write(open('index.html').read().replace('lines.js',f'lines{n}.js').replace('main.js',f'main{n}.js'))
