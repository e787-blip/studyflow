from lib import *
R = random.Random(21)
defs = ('<defs>' + linear('wasky', [(0,'#3f93da'), (.45,'#8cc6ef'), (.72,'#d6ecf8'), (.86,'#fdf1dc')])
    + radial('wasun', [(0,'#ffffff'), (.35,'#fff3a8'), (.75,'#ffd23c'), (1,'#ffa81c')], .4, .36, .66)
    + radial('waglow', [(.28,'#fff6bd',.95), (.55,'#ffe58a',.35), (1,'#ffe58a',0)], .5, .5, .5)
    + linear('wamtn', [(0,'#b3b6c4'), (.45,'#848b9e'), (1,'#5d6477')]) + linear('wasnow', [(0,'#ffffff'), (1,'#dcebfb')])
    + linear('wahill', [(0,'#a9d56c'), (.5,'#72b14f'), (1,'#3f7f3c')]) + linear('wasea', [(0,'#5fd0e6'), (.18,'#2aa3d3'), (.55,'#146fb0'), (1,'#093a70')])
    + linear('wasoil', [(0,'#b9895a'), (.35,'#96684a'), (1,'#5f3f2e')]) + linear('wagw', [(0,'#8ee2f7'), (1,'#2689bd')])
    + linear('wariver', [(0,'#8fdcf7'), (1,'#2497d4')])
    + '<linearGradient id="wavap" gradientUnits="userSpaceOnUse" x1="0" y1="346" x2="0" y2="226">' + stops([(0,'#ffffff',.05), (.5,'#ffffff',.8), (1,'#ffffff',1)]) + '</linearGradient>'
    + '<linearGradient id="wacl" gradientUnits="userSpaceOnUse" x1="0" y1="48" x2="0" y2="128">' + stops([(0,'#ffffff'), (.55,'#f4f9ff'), (1,'#b9cde6')]) + '</linearGradient>'
    + '<linearGradient id="wadk" gradientUnits="userSpaceOnUse" x1="0" y1="24" x2="0" y2="116">' + stops([(0,'#d3dce9'), (.45,'#97a5bd'), (1,'#596782')]) + '</linearGradient></defs>')
s = defs + '<rect x="0" y="0" width="404" height="488" fill="url(#wasky)" pointer-events="none"/>'
# thin high clouds, then far ranges fading into the air
for x, y, w, o in ((96,150,70,.5), (150,170,46,.35), (300,128,80,.3), (24,128,40,.4), (206,30,60,.45)):
    s += dp('M%g %g q%g -7 %g -1 q%g 5 %g -3' % (x, y, w*.3, w*.55, w*.2, w*.45), stroke='#ffffff', w=3, o=o)
s += dp('M0 296 L34 262 L60 280 L96 238 L132 276 L164 252 L196 282 L238 230 L268 262 L404 214 L404 372 L0 372 Z', '#a9cbe4', o=.7)
s += dp('M96 238 L106 248 L100 247 L97 252 L93 247 L87 248 Z M238 230 L247 241 L241 240 L237 245 L233 238 Z', '#ffffff', o=.85)
s += dp('M0 318 C26 290 56 296 84 306 C118 270 152 268 184 292 C212 270 246 272 276 290 L404 262 L404 380 L0 380 Z', '#7fabb9', o=.85)
for i in range(150):
    x = R.uniform(86, 286); y = R.uniform(292, 330) - (6 if 120 < x < 170 else 0); k = R.uniform(.7, 1.3)
    s += dp('M%.1f %.1f l%.1f %.1f l%.1f %.1f Z' % (x, y, 2.6*k, 7*k, -5.2*k, 0), R.choice(('#4f8591', '#5d95a0', '#43757f')), o=.75)
s += dp('M70 342 C120 300 176 304 224 318 C270 296 330 300 404 292 L404 390 L70 390 Z', '#79ad7c')
# the sun
sun = c(62, 58, 66, 'url(#waglow)', extra=NO)
for i in range(24):
    a = math.radians(i*15 + 4); long_ = i % 2 == 0
    r0, r1, h = 37, (59 if long_ else 49), (3.4 if long_ else 2.4)
    ax, ay = math.cos(a), math.sin(a)
    sun += dp(pts([(62+r0*ax - h*ay, 58+r0*ay + h*ax), (62+r1*ax, 58+r1*ay), (62+r0*ax + h*ay, 58+r0*ay - h*ax)]), '#ffc42e', o=.95 if long_ else .7)
sun += c(62, 58, 32, 'url(#wasun)', '#f09a0c', 1.6) + dp('M42 46 C48 34 62 30 74 34', stroke='#ffffff', w=3.5, o=.8)
s += g('sun', sun)
# the mountain: a lit side and a shaded side for every ridge
MT = 'M188 346 L214 292 L226 300 L248 244 L262 214 L276 226 L288 232 L306 190 L316 166 L324 146 L334 162 L342 166 L352 190 L366 176 L378 196 L386 200 L404 238 L404 360 L188 360 Z'
s += clip('wacm', '<path d="%s"/>' % MT)
shade = ''
for f in ('M324 146 L334 162 L342 166 L352 190 L366 176 L378 196 L386 200 L404 238 L404 360 L372 360 L360 300 L372 276 L346 238 L350 214 L330 194 Z',
          'M262 214 L276 226 L288 232 L286 262 L300 290 L284 318 L296 360 L266 360 L272 320 L258 292 L270 262 Z',
          'M214 292 L226 300 L236 322 L226 346 L232 360 L216 360 L220 330 Z'):
    shade += dp(f, '#2d3552', o=.42)
shade += dp('M324 146 L316 176 L322 196 L302 220 L306 240 L288 262 L296 232 L306 190 Z M262 214 L256 244 L238 270 L248 244 Z M366 176 L362 204 L372 222 L360 244 L352 214 L352 190 Z', '#e6e9f4', o=.5)
for x, y, dx, dy in ((318,200,-14,44), (310,244,-18,40), (286,262,-10,34), (246,270,-14,40), (354,244,10,46), (380,236,8,50), (392,268,6,40), (236,306,-12,34), (332,214,6,30), (270,296,-12,36)):
    shade += dp('M%g %g l%g %g l%g %g' % (x, y, dx*.6, dy*.5, dx*.15, dy*.5), stroke='#39415a', w=1.3, o=.6)
for i in range(150):
    x, y = R.uniform(206, 400), R.uniform(196, 346)
    shade += dp('M%.1f %.1f l%.1f %.1f' % (x, y, R.uniform(-2, 2), R.uniform(2, 6)), stroke=R.choice(('#d8dcea', '#3b4360')), w=1, o=.4)
s += p(MT, 'url(#wamtn)', '#414a61', 1.6) + clipped('wacm', shade + dp('M188 312 L404 300 L404 360 L188 360 Z', '#8fb7a4', o=.35))
# snow, lying along the ridges
SN1 = 'M324 146 L334 162 L342 166 L352 190 L356 204 L346 196 L342 210 L334 192 L326 214 L320 190 L310 218 L308 196 L296 222 L300 204 L306 190 L316 166 Z'
SN2 = 'M366 176 L378 196 L386 200 L398 226 L388 218 L384 232 L376 212 L368 226 L364 206 L354 218 L356 196 L352 190 Z'
SN3 = 'M262 214 L276 226 L282 244 L272 238 L268 252 L262 238 L252 254 L252 236 L248 244 Z'
snow = p(SN1, 'url(#wasnow)', '#b9cfe8', 1.2) + p(SN2, 'url(#wasnow)', '#b9cfe8', 1.2) + p(SN3, 'url(#wasnow)', '#b9cfe8', 1.2)
snow += dp('M324 146 L334 162 L342 166 L352 190 L356 204 L346 196 L342 210 L334 192 L330 170 Z M366 176 L378 196 L386 200 L398 226 L388 218 L378 204 Z M262 214 L276 226 L282 244 L272 238 L268 226 Z', '#a7c4ec', o=.75)
snow += dp('M322 154 L309 186 M366 182 L359 196 M262 220 L255 236', stroke='#ffffff', w=3, o=.95)
s += g('snow', snow)
# meadow on the land, then the cut face under it
LAND = 'M104 374 C130 346 158 336 192 332 C222 318 250 340 290 326 C330 312 366 326 404 306 L404 408 L176 408 C150 402 126 390 104 374 Z'
s += clip('wacg', '<path d="%s"/>' % LAND) + p(LAND, 'url(#wahill)', '#336b2c', 1.4)
meadow = ''
for x, y, rx, ry, col in ((216,392,60,14,'#4f9440'), (356,344,64,14,'#8cc75a'), (150,366,40,10,'#b7de76'), (300,398,80,12,'#3d8236'), (250,344,50,9,'#9ccf63'), (396,386,40,22,'#4a8f3e')):
    meadow += e(x, y, rx, ry, col, extra='opacity=".5"')
meadow += dp('M104 374 C130 346 158 336 192 332 C222 318 250 340 290 326 C330 312 366 326 404 306', stroke='#d8f09a', w=3.5, o=.8)
for i in range(150):
    x, y = R.uniform(124, 402), R.uniform(334, 406); k = .5 + (y-330)/110
    meadow += dp('M%.1f %.1f q%.1f %.1f %.1f %.1f M%.1f %.1f q%.1f %.1f %.1f %.1f' % (x, y, -1*k, -3*k, -3*k, -6*k, x+1, y, 1*k, -3*k, 3*k, -5*k), stroke=R.choice(('#cdea8c','#2f6e2c','#5ea545')), w=1, o=.8)
for i in range(40):
    x, y = R.uniform(150, 396), R.uniform(350, 402)
    meadow += dc(x, y, R.uniform(.9, 1.5), R.choice(('#ffffff','#ffe57a','#ffb3c8')), .95)
s += clipped('wacg', meadow)
s += p('M104 374 C126 390 150 402 176 408 L404 408 L404 488 L0 488 L0 440 L104 440 Z', 'url(#wasoil)', '#43291a', 1.4, 'pointer-events="none"')
soil = dp('M150 408 L404 408 L404 416 C340 421 300 412 240 418 C200 422 170 414 150 408 Z', '#4a3222', o=.9)
soil += dp('M104 440 C150 428 196 442 250 432 C306 422 350 438 404 426', stroke='#c99a6c', w=5, o=.5)
soil += dp('M104 478 C170 486 220 474 276 482 C330 488 370 476 404 480 L404 488 L104 488 Z', '#4b3226', o=.85)
for i in range(150):
    x, y = R.uniform(112, 402), R.uniform(416, 486); r_ = R.uniform(1, 3.4)
    soil += e(x, y, r_*1.25, r_*.85, R.choice(('#5a3a28','#caa077','#8e6142','#a9805c')), rot=R.uniform(-30, 30), extra='opacity=".85"')
    if r_ > 2.4: soil += dc(x-r_*.35, y-r_*.3, r_*.3, '#f0d2ac', .8)
for x, y, k in ((372,390,1.0), (200,386,.9), (346,376,.7), (390,368,.6)):       # roots under the trees
    soil += dp('M%g %g c%g 10 %g 14 %g 28 M%g %g c%g 8 %g 12 %g 20 M%g %g l%g %g' % (x, y+14, -2*k, -8*k, -10*k, x, y+14, 3*k, 8*k, 11*k, x-6*k, y+30, -8*k, 4*k), stroke='#e8c9a0', w=1.3, o=.65)
s += dg(soil)
GW = 'M128 448 C170 436 214 456 262 446 C308 436 352 452 404 440 L404 470 C350 480 306 462 262 472 C214 482 166 464 128 472 C110 470 110 452 128 448 Z'
gw = p(GW, 'url(#wagw)', '#1b648d', 1.5) + dp('M126 452 C170 441 214 461 262 451 C308 441 352 457 404 445', stroke='#e2f8ff', w=2.4, o=.75)
for i in range(46):
    gw += dc(R.uniform(130, 398), R.uniform(454, 468), R.uniform(.8, 1.8), '#d6f3ff', .65)
for x in (160, 214, 270, 326, 372):
    gw += dp('M%g 461 h-20 m6 -4.5 l-7 4.5 l7 4.5' % x, stroke='#ffffff', w=2.2, o=.95)
s += g('groundwater', gw)
# the river: sandy banks, deep water, light on the surface
RV = 'M318 196 C316 230 300 244 304 268 C308 292 280 300 268 318 C254 338 270 348 240 358 C212 368 190 356 168 372 C152 384 138 388 118 386 L128 405 C148 406 166 398 180 388 C202 372 226 386 254 372 C288 356 270 340 284 328 C300 312 324 300 320 272 C318 252 330 236 323 196 Z'
rv = p(RV, 'url(#wariver)', '#1b6aa3', 1.4)
rv += dp('M320.5 204 C319 238 304 250 309 270 C312 294 286 304 274 322 C262 340 272 354 244 364 C218 374 196 362 174 378 C160 388 146 394 126 395', stroke='#14669f', w=3.5, o=.35)
rv += dp('M319.5 206 C316 236 302 250 306 266 M305 288 C296 300 280 308 272 322 M262 346 C256 358 240 362 226 364 M202 366 C188 366 178 374 170 380 M316 232 l-3 8 M280 318 l-4 7 M228 372 l-10 3', stroke='#ffffff', w=2, o=.9)
s += dp(RV, 'none', '#e9d8a0', 6.5) + g('river', rv)
for x, y, r_ in ((300,262,3.6), (323,283,3), (262,332,4), (286,338,3), (232,355,3.4), (262,372,3.2), (188,362,3.8), (206,386,3), (150,380,2.6), (326,246,2.6)):
    s += dg(e(x, y, r_*1.3, r_, '#a7aab6', '#5c6172', 1) + dc(x-1, y-1, r_*.4, '#eef0f6', .9))
s += dg(e(321, 197, 9, 4, '#ffffff', extra='opacity=".95"') + dp('M313 199 q8 7 17 0', stroke='#ffffff', w=2.4, o=.85))   # the snow-melt spring
# the sea
SEA = 'M0 352 C26 344 46 360 70 352 C92 345 100 362 112 374 C130 392 150 404 176 408 C160 430 130 440 110 440 L110 488 L0 488 Z'
sea = p(SEA, 'url(#wasea)', '#0a3f76', 1.5)
for x, y, n, o, w in ((4,364,5,.9,2.6), (13,380,5,.75,2.4), (2,398,5,.55,2.2), (10,420,3,.4,2), (6,446,3,.28,1.8)):
    sea += dp('M%g %g q9 -6 18 0' % (x, y) + ' t18 0' * (n-1), stroke='#dff8ff', w=w, o=o)
sea += dp('M18 408 L6 488 L26 488 L34 408 Z M62 412 L52 488 L84 488 L74 412 Z', '#ffffff', o=.07)
for x, y, k in ((46,434,1.0), (66,448,.7), (34,466,.55)):                       # fish
    sea += dp('M%g %g q%g %g %g 0 q%g %g %g 0 Z M%g %g l%g %g v%g Z' % (x, y, 8*k, -7*k, 17*k, -9*k, 7*k, -17*k, x+16*k, y, 7*k, -5*k, 10*k), '#ffb15c', o=.95) + dc(x+4*k, y-1*k, 1.2*k, '#12233f')
sea += dp('M0 488 C20 470 36 482 56 474 C76 468 90 482 110 474 L110 488 Z', '#d9b98a', o=.95)
sea += dp('M16 488 q-6 -14 2 -26 M24 488 q6 -10 0 -20 M90 486 q-5 -12 3 -20', stroke='#3f9a6a', w=2.6, o=.95)
sea += dp('M106 372 C122 388 144 402 174 408', stroke='#ffffff', w=3.4, o=.95) + dp('M96 362 q6 5 10 10 M126 396 q8 5 14 6', stroke='#ffffff', w=2, o=.8)
sea += dp('M44 350 L44 322 L62 348 Z', '#ffffff', '#8fa8c4', 1) + dp('M42 349 L42 330 L28 348 Z', '#ffd9a0', '#b98a4a', 1) + dp('M43 354 L43 320', stroke='#5b4332', w=1.6)
sea += dp('M24 351 H66 L58 361 C48 364 38 364 31 361 Z', '#d4573b', '#8a2f1d', 1.2) + dp('M30 355 H61', stroke='#ffffff', w=1.4, o=.8) + dp('M20 366 q8 -3 14 0 M56 367 q8 -3 15 0', stroke='#ffffff', w=1.8, o=.75)
s += g('ocean', sea)
# trees: three tiers of branches, lit from the left
def pine(x, y, k):
    o = dg(e(x+7*k, y+8*k, 17*k, 3.4*k, '#1f4d22', extra='opacity=".4"'))
    o += '<rect x="%g" y="%g" width="%g" height="%g" rx="1.4" fill="#7a5130"/>' % (x-2*k, y-8*k, 4*k, 16*k)
    for dy, w, h in ((-6,16,20), (-18,13,19), (-30,10,17)):
        top, base = y+(dy-h)*k, y+dy*k
        o += p('M%g %g C%g %g %g %g %g %g Q%g %g %g %g Q%g %g %g %g C%g %g %g %g %g %g Z' % (x, top, x+3*k, top+8*k, x+7*k, base-6*k, x+w*k, base,
               x+w*.45*k, base-1.5*k, x, base+2.6*k,  x-w*.45*k, base-1.5*k, x-w*k, base,  x-7*k, base-6*k, x-3*k, top+8*k, x, top), '#2e7d45', '#1a532e', 1.1)
        o += dp('M%g %g C%g %g %g %g %g %g Q%g %g %g %g Z' % (x, top, x+3*k, top+8*k, x+7*k, base-6*k, x+w*k, base, x+w*.45*k, base-1.5*k, x+1*k, base+1.6*k), '#174c2b', o=.55)
        o += dp('M%g %g L%g %g M%g %g l%g %g' % (x-1.5*k, top+5*k, x-w*.6*k, base-3.5*k, x-2*k, top+9*k, -3*k, 4*k), stroke='#a8dd8a', w=1.5*k, o=.85)
    return o
def round_tree(x, y, k):
    blobs = ((-9,-18,9), (9,-18,9), (0,-27,11), (-3,-15,9), (6,-24,8))
    o = dg(e(x+7*k, y+8*k, 15*k, 3.4*k, '#1f4d22', extra='opacity=".4"'))
    o += p('M%g %g L%g %g L%g %g L%g %g Z' % (x-2.6*k, y+8*k, x-1.6*k, y-12*k, x+1.6*k, y-12*k, x+2.6*k, y+8*k), '#7a5130')
    o += ''.join(c(x+dx*k, y+dy*k, r_*k, '#4a9c46', '#2c6b30', 2) for dx, dy, r_ in blobs)
    o += ''.join(dc(x+dx*k, y+dy*k, (r_-.6)*k, '#4a9c46') for dx, dy, r_ in blobs)
    for i in range(34):
        a, rr = R.uniform(0, 6.28), math.sqrt(R.random())
        px, py = x+15*k*rr*math.cos(a), y-21*k+13*k*rr*math.sin(a)
        o += dc(px, py, 1.7*k, '#b9e27a' if (px < x and py < y-18*k) else '#2c6f30' if px > x+3*k else '#68b552', .95)
    return o
tr = ''
for kind, x, y, k in ((pine,222,350,.8), (round_tree,197,366,1.05), (pine,344,354,.85), (pine,388,344,.8), (pine,370,372,1.15)):
    tr += kind(x, y, k)
for x, y in ((190,324), (214,308), (362,312), (386,300)):                       # trees breathing water out
    tr += dp('M%g %g c-5 -7 5 -10 0 -18' % (x, y), stroke='#ffffff', w=2.2, o=.7)
s += g('trees', tr)
# water vapour rising from the sea: ribbons that fade in as they climb
ev = '<rect x="12" y="212" width="86" height="132" rx="30" fill="#fff" fill-opacity="0"/>'
for x, y, k in ((28,338,1), (52,320,1.12), (78,340,.94)):
    ev += p('M%g %g c-12 -18 12 -26 0 -46 c-10 -16 8 -24 2 -44' % (x, y), 'none', 'url(#wavap)', 6*k, 'stroke-linecap="round" data-skip="1"')
    ev += p(pts([(x-7, y-84), (x+2, y-101), (x+11, y-84), (x+2, y-88)]), '#ffffff', '#ffffff', 1.5, 'data-skip="1"')
for x, y, r_ in ((18,306,2.2), (42,258,1.8), (66,288,2.4), (90,262,1.8), (40,342,1.6), (96,318,2)):
    ev += dc(x, y, r_, '#ffffff', .9)
s += g('evaporation', ev)
def cloud(i, puffs, fill, line, light, belly, floor):
    o = ''.join(c(x, y, r, fill, line, 3.2) for x, y, r in puffs)
    o += ''.join(c(x, y, r - .5, fill, extra='data-skip="1"') for x, y, r in puffs)
    inside = ''
    for x, y, r in puffs:
        inside += dp('M%g %g A%g %g 0 0 1 %g %g' % (x-r*.74, y-r*.22, r*.78, r*.78, x+r*.2, y-r*.74), stroke=light, w=r*.13, o=.8)
        inside += dp('M%g %g A%g %g 0 0 0 %g %g' % (x-r*.5, y+r*.55, r*.8, r*.8, x+r*.8, y+r*.2), stroke=belly, w=r*.11, o=.3)
    inside += e(sum(a[0] for a in puffs)/len(puffs), floor+6, 72, 14, belly, extra='opacity=".4"')
    return o + clip(i, ''.join('<circle cx="%g" cy="%g" r="%g"/>' % a for a in puffs)) + clipped(i, inside)
white = cloud('wac1', ((136,94,22), (164,80,28), (196,90,24), (176,100,23), (150,102,19), (214,101,16)), 'url(#wacl)', '#8fa9cb', '#ffffff', '#9db8d9', 114)
dark = cloud('wac2', ((268,76,24), (298,56,32), (336,64,30), (362,82,22), (314,86,29), (282,92,21)), 'url(#wadk)', '#54627c', '#edf2f9', '#43506c', 108)
rain = '<rect x="262" y="110" width="104" height="62" fill="#fff" fill-opacity="0"/>'
for i in range(30):
    x, y = 266 + (i % 10)*10.4 + R.uniform(-3, 3), 117 + (i//10)*19 + R.uniform(-4, 6)
    L = R.uniform(9, 15)
    rain += p('M%.1f %.1f l%.1f %.1f' % (x, y, -L*.38, L), 'none', R.choice(('#1b74bd','#2f93d6')), R.uniform(2, 2.8), 'stroke-linecap="round" data-skip="1"')
s += g('condensation', white)
s += g('precipitation', rain)
s += g('condensation', dark)
for x, y, k in ((120,190,1), (140,200,.7), (232,168,.6)):                       # birds
    s += dp('M%g %g q%g %g %g 0 q%g %g %g 0' % (x, y, 4*k, -5*k, 8*k, 4*k, -5*k, 8*k), stroke='#33415c', w=1.6, o=.8)
PARTS = [
 ('sun','Sun','','Its heat powers the whole water cycle.'),
 ('evaporation','evaporation','','The Sun warms water until it turns into an invisible gas that rises. The arrows show it going up.'),
 ('condensation','condensation','','High up, the air is cooler. The gas turns back into tiny drops, which make clouds.'),
 ('precipitation','precipitation','','When drops get big and heavy, they fall as rain or snow.'),
 ('snow','snow','','Water can wait on mountains as snow, then melt later.'),
 ('river','river','runoff','Water flowing over the land back toward the sea is called runoff.'),
 ('groundwater','groundwater','','Some water soaks into the ground and moves slowly underneath.'),
 ('trees','trees','','Plants pull water up their roots and let it out through their leaves. This is transpiration.'),
 ('ocean','ocean','','Most of Earth’s water is here.')]
PIC = dict(id='water', title='Water cycle', vb=[0, 0, 404, 488], art=s, parts=PARTS,
  ask=[a[0] for a in PARTS], small=['trees','snow','river','ocean'], accepts={},
  veil='<rect x="0" y="0" width="404" height="488" fill="#f2f8fd" fill-opacity=".74"/>',
  note='The water cycle, with the ground cut open at the front.')
PIC.update(at={'sun':[62,112],'ocean':[62,462],'river':[262,300],'groundwater':[300,430],'precipitation':[314,184],'evaporation':[56,226],'trees':[360,292]}, multi=['trees','snow','condensation'])
PIC['at']['condensation']=[176,142]
