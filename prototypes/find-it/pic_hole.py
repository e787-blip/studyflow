from lib import *
R = random.Random(7)
cx, cy = 202, 244
defs = ('<defs>' + radial('bhbg', [(0,'#1f2550'), (.55,'#101433'), (1,'#050713')], .5, .5, .75)
    + '<radialGradient id="bhd" cx="202" cy="244" r="188" gradientUnits="userSpaceOnUse" gradientTransform="translate(202 244) scale(1 .27) translate(-202 -244)">'
    + stops([(.32,'#ffffff'), (.42,'#fff3a8'), (.55,'#ffb92e'), (.7,'#f56a1c'), (.85,'#b32c24'), (.96,'#6a1536',.9), (1,'#4a0f34',.25)]) + '</radialGradient>'
    # the far side of the disk, bent up and over: hottest next to the hole
    + '<radialGradient id="bhl" cx="202" cy="244" r="112" gradientUnits="userSpaceOnUse">'
    + stops([(.6,'#fffbe6'), (.68,'#ffe27a'), (.78,'#ff9a24'), (.89,'#dc4a1c',.92), (1,'#7a1c34',0)]) + '</radialGradient>'
    + linear('bhju', [(0,'#4a7cf6',0), (.6,'#8fc0ff',.55), (1,'#f2fbff',.95)]) + linear('bhjd', [(0,'#f2fbff',.95), (.4,'#8fc0ff',.55), (1,'#4a7cf6',0)])
    + radial('bhg', [(.4,'#ffb347',.6), (.7,'#ff6a2a',.2), (1,'#ff6a2a',0)], .5, .5, .5) + radial('bhhot', [(0,'#ffffff',.9), (.5,'#fff2b0',.4), (1,'#fff2b0',0)], .5, .5, .5)
    + '<radialGradient id="bhn1"><stop offset="0" stop-color="#7b52c9" stop-opacity=".4"/><stop offset="1" stop-color="#7b52c9" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="bhn2"><stop offset="0" stop-color="#2a8fd0" stop-opacity=".3"/><stop offset="1" stop-color="#2a8fd0" stop-opacity="0"/></radialGradient>' + '</defs>')
s = defs + '<rect x="0" y="0" width="404" height="488" fill="url(#bhbg)" pointer-events="none"/>'
s += e(88, 96, 170, 100, 'url(#bhn1)', rot=-28, extra=NO) + e(330, 400, 170, 100, 'url(#bhn2)', rot=-34, extra=NO) + e(344, 90, 110, 80, 'url(#bhn2)', extra=NO) + e(60, 420, 120, 90, 'url(#bhn1)', extra=NO)
for i in range(300):
    s += dc(R.uniform(2, 402), R.uniform(2, 486), R.choice((.35,.5,.7,1,1.4)), R.choice(('#ffffff','#ffffff','#bcd2ff','#ffe9c2')), R.uniform(.25, .95))
for x, y, k in ((52,52,1), (356,128,.7), (66,386,.65), (346,454,.8), (300,34,.55)):
    s += dp('M%g %g Q%g %g %g %g Q%g %g %g %g Q%g %g %g %g Q%g %g %g %g Z' % (x-8*k,y, x,y, x,y-8*k, x,y, x+8*k,y, x,y, x,y+8*k, x,y, x-8*k,y), '#ffffff', o=.95)
# light from stars behind, smeared into arcs round the hole
for i in range(46):
    r_ = R.uniform(112, 168); a = R.uniform(0, 6.28); da = R.uniform(.05, .22)
    if abs(math.sin(a)) > .3 and abs(math.cos(a)) > .2:
        s += dp('M%.1f %.1f A%.1f %.1f 0 0 1 %.1f %.1f' % (cx+r_*math.cos(a), cy+r_*math.sin(a), r_, r_, cx+r_*math.cos(a+da), cy+r_*math.sin(a+da)), stroke=R.choice(('#cfe0ff','#ffffff','#ffe6c0')), w=R.uniform(.7, 1.5), o=R.uniform(.35, .8))
s += dc(cx, cy, 164, 'url(#bhg)', .65)
# jets: a soft cone, a bright core and twisting threads
jets = p('M193 192 L160 10 Q202 -4 244 10 L211 192 Z', 'url(#bhju)') + p('M193 296 L160 478 Q202 492 244 478 L211 296 Z', 'url(#bhjd)')
for sign, y0 in ((-1, 188), (1, 300)):
    for dx, k0, k1 in ((-1.7, .08, .7), (1.5, .2, .95), (-.8, .5, 1.0), (.9, .05, .45)):
        jets += dp('M%g %g L%g %g' % (cx + dx*(6 + 26*k0)/2, y0 + sign*(8 + 165*k0), cx + dx*(6 + 26*k1)/2, y0 + sign*(8 + 165*k1)), stroke='#dff2ff', w=1.2, o=.55)
    jets += dp('M202 %g L202 %g' % (y0, y0 + sign*170), stroke='#aee0ff', w=7, o=.35) + dp('M202 %g L202 %g' % (y0, y0 + sign*172), stroke='#ffffff', w=2.4, o=.95)
    for i in range(36):
        k = R.random(); jets += dc(cx + R.uniform(-1, 1)*(6 + 28*k), y0 + sign*(8 + 160*k), R.uniform(.6, 1.7), '#eaf7ff', R.uniform(.4, .9)*(1-k*.6))
s += g('jets', jets)
disk = 'M14 244 a188 51 0 1 0 376 0 a188 51 0 1 0 -376 0 Z M137 244 a65 15 0 1 1 130 0 a65 15 0 1 1 -130 0 Z'
s += g('disk', p(disk, 'url(#bhd)', extra='fill-rule="evenodd"'))
def swirl(front):
    out = ''
    for i in range(230):
        k = R.uniform(.4, .99); a0 = R.uniform(-.1, 2.7) if front else R.uniform(3.1, 5.8); a1 = a0 + R.uniform(.16, .7)
        a0, a1 = (max(.02, a0), min(3.12, a1)) if front else (max(3.16, a0), min(6.26, a1))
        if a1 - a0 < .05: continue
        rx, ry = 188*k, 51*k
        col = R.choice(('#ffffff','#fff3b8','#ffd76a','#ff9a2a','#c7351c') if k < .72 else ('#ffc05a','#ff8428','#d6461c','#8d2234','#4f1030'))
        out += dp('M%.1f %.1f A%.1f %.1f 0 0 1 %.1f %.1f' % (cx+rx*math.cos(a0), cy+ry*math.sin(a0), rx, ry, cx+rx*math.cos(a1), cy+ry*math.sin(a1)), stroke=col, w=R.uniform(.7, 2.8), o=R.uniform(.35, .95))
    return out
s += dg(swirl(False))
# bent light: over the top, and a thinner arc underneath
LT = 'M97 244 C97 168 144 136 202 136 C260 136 307 168 307 244 L270 244 C270 204 242 174 202 174 C162 174 134 204 134 244 Z'
LB = 'M130 252 C134 302 168 322 202 322 C236 322 270 302 274 252 C266 292 238 305 202 305 C166 305 138 292 130 252 Z'
lens = p(LT, 'url(#bhl)') + p(LB, 'url(#bhl)')
for i in range(70):
    r_ = R.uniform(72, 100); a0 = R.uniform(3.2, 5.9); a1 = min(6.22, a0 + R.uniform(.2, .8))
    col = R.choice(('#ffffff','#fff0a8','#ffc24a')) if r_ < 85 else R.choice(('#ffb13a','#e8561e','#a32a2c'))
    lens += dp('M%.1f %.1f A%.1f %.1f 0 0 1 %.1f %.1f' % (cx+r_*math.cos(a0), cy+r_*math.sin(a0), r_, r_, cx+r_*math.cos(a1), cy+r_*math.sin(a1)), stroke=col, w=R.uniform(.7, 2.2), o=R.uniform(.35, .9))
lens += dp('M126 238 C128 192 160 166 202 166 C244 166 276 192 278 238', stroke='#fffbe6', w=3, o=.9) + dp('M142 276 C156 304 180 313 202 313 C224 313 248 304 262 276', stroke='#ffd76a', w=2, o=.85)
s += g('light', lens)
s += dc(cx, cy, 82, 'url(#bhg)', .9)
s += g('photon', c(cx, cy, 67, 'none', '#ffd76a', 6) + c(cx, cy, 67, 'none', '#fffdf0', 2.4, NO) + c(cx, cy, 63, 'none', '#ff9a2a', 1, 'opacity=".7" ' + NO))
s += g('horizon', c(cx, cy, 58, '#000000') + c(cx, cy, 56.5, 'none', '#ff9a2a', 1.4, 'opacity=".4" ' + NO))
# the near side of the disk, passing in front
front = p('M14 244 A188 51 0 0 0 390 244 L267 244 A65 15 0 0 1 137 244 Z', 'url(#bhd)')
for rx, ry, op, w in ((168,44,.4,1), (146,38,.55,1.6), (120,31,.55,1), (96,24.5,.7,2), (76,18,.9,2.6)):
    front += dp('M%g 244 A%g %g 0 0 0 %g 244' % (cx-rx, rx, ry, cx+rx), stroke='#fff6c8', w=w, o=op)
for i in range(190):
    a, k = R.uniform(.1, 3.04), R.uniform(.44, .96)
    front += dc(cx + 188*k*math.cos(a), cy + 51*k*math.sin(a), R.uniform(.5, 1.8), '#fff6cf', R.uniform(.35, .9))
s += g('disk', front)
s += dg(swirl(True) + e(112, 262, 74, 20, 'url(#bhhot)', rot=7))      # the side coming toward us looks brighter
s += g('singularity', c(cx, cy-12, 17, '#000', extra='fill-opacity="0"') + c(cx, cy-12, 9.5, 'none', '#cfd8ff', 1.2, 'stroke-dasharray="2 3" opacity=".9"') + dc(cx, cy-12, 6, '#8f9bd6', .35) + dc(cx, cy-12, 3.2, '#ffffff'))

PARTS = [
 ('horizon','event horizon','','The edge of no return. Nothing that crosses it can get out, not even light.'),
 ('photon','photon sphere','','Where gravity is so strong that light can circle the black hole.'),
 ('disk','accretion disk','','Gas and dust spiraling inward. It gets so hot that it glows.'),
 ('jets','jets','','Beams of particles shot out near the poles, almost as fast as light. Not every black hole has them.'),
 ('light','bent light','','Light from the back of the disk, bent by gravity so you can see it over the top and bottom.'),
 ('singularity','singularity','','The center, where physics says matter is squeezed to a point. Nobody can see it.')]
PIC = dict(id='hole', title='Black hole', vb=[0, 0, 404, 488], art=s, parts=PARTS,
  ask=[a[0] for a in PARTS], small=['photon','singularity','light','horizon'], accepts={}, dark=True,
  veil='<rect x="0" y="0" width="404" height="488" fill="#04060f" fill-opacity=".7"/>',
  note='A simplified picture, not to scale. The singularity is hidden inside and is drawn here only to show where it is.')
PIC.update(at={'disk': [66, 244], 'photon': [262, 186], 'jets': [202, 48], 'light': [202, 148], 'horizon': [202, 276]})
