import base64
BLUE='#4a7cf6'; INK='#1a1d2e'
LEFT='M20 90C52 74 92 76 122 98V224C92 204 54 202 20 214Z'
LEAF='M134 224V108C140 62 176 30 232 26C202 54 188 90 188 134C165 150 146 180 134 224Z'
BACK='M200 92C212 89 224 89 236 91V214C208 204 178 205 150 218C164 188 180 169 200 155Z'
MARK=LEFT+LEAF+BACK
def save(n,w,body): open(n,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} 256"><title>StudyFlow</title>{body}</svg>\n')
save('studyflow-symbol.svg',256,f'<path fill="{BLUE}" d="{MARK}"/>')
f=base64.b64encode(open('/Users/ethanhwang/Documents/studyflow/fonts/instrument-serif-normal-400-latin.woff2','rb').read()).decode()
st=f'<style>@font-face{{font-family:"SFSerif";src:url(data:font/woff2;base64,{f}) format("woff2")}}</style>'
def word(x,y,size,fill,anchor='start'): return f'<text x="{x}" y="{y}" font-family="SFSerif" font-size="{size}" fill="{fill}" text-anchor="{anchor}">StudyFlow</text>'
for name,m,w in [('',BLUE,INK),('-reversed','#fff','#fff'),('-black','#000','#000')]:
    save(f'studyflow-lockup{name}.svg',920,st+f'<path fill="{m}" d="{MARK}"/>'+word(284,214,168,w))
    save(f'studyflow-stacked{name}.svg',520,st+f'<path fill="{m}" d="{MARK}" transform="translate(165 4) scale(.74)"/>'+word(260,238,76,w,"middle"))
