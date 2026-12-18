from lib import *
R = random.Random(9)
defs = ('<defs>' + linear('vosky', [(0,'#5f93c9'), (.4,'#9cc8ec'), (.64,'#ffe3bd'), (.72,'#ffd3a1')])
    + linear('vorock', [(0,'#a08674'), (.45,'#7a6055'), (1,'#463431')], 1, 0)
    + linear('vomag', [(0,'#ffd23f'), (.45,'#ff7a1a'), (1,'#b51e0c')]) + radial('vocore', [(0,'#fff6bf'), (.45,'#ffc233',.85), (1,'#ff7a1a',0)], .5, .5, .5)
    + linear('vopipe', [(0,'#ffb52e'), (1,'#f0561a')]) + linear('volava', [(0,'#ff4d12'), (1,'#ffc233')])
    + radial('voash', [(0,'#d9d4d3'), (.5,'#b6b0b3'), (.84,'#9f989e'), (1,'#958e96')], .4, .36, .66)
    + radial('voglow', [(0,'#ffb347',.8), (1,'#ffb347',0)], .5, .5, .5) + radial('vofire', [(0,'#ff8a1f',.85), (1,'#ff8a1f',0)], .5, .5, .5)
    + linear('vograss', [(0,'#8fbd62'), (1,'#46742f')]) + '</defs>')
cone = 'M0 338 C44 332 66 316 92 286 C128 244 150 196 174 150 L188 158 L202 152 L216 160 L230 148 C256 198 282 250 316 288 C342 318 366 332 404 338 Z'
s = defs + '<rect x="0" y="0" width="404" height="340" fill="url(#vosky)" pointer-events="none"/>'
# far ranges, then a few soft clouds
s += dp('M0 306 L44 262 L70 284 L104 256 L142 300 L142 340 L0 340 Z M262 306 L302 254 L322 274 L350 238 L382 276 L404 262 L404 340 L262 340 Z', '#8fa7c4', o=.75)
s += dp('M0 326 C40 296 70 308 100 322 L150 340 L0 340 Z M252 340 C292 304 332 296 362 312 C382 300 394 304 404 306 L404 340 Z', '#6f93a0', o=.85)
for x, y, k in ((30,128,1), (352,184,.85), (24,222,.55)):
    puff = ((0,0,14), (17,-7,19), (37,0,13), (18,4,14))
    s += dg(''.join(c(x+dx*k, y+dy*k, r_*k, '#ffffff') for dx, dy, r_ in puff) + dp('M%g %g H%g' % (x-8*k, y+13*k, x+46*k), stroke='#cfdcec', w=3*k, o=.9), 'opacity=".85"')
# the ground, in layers of rock
cr = ''
for y, h, col, hi in ((336,44,'#a5835f','#c6a883'), (378,40,'#86634b','#a68468'), (416,38,'#6d4f40','#8c6d5b'), (452,36,'#513730','#6f5249')):
    d = 'M0 %g C80 %g 130 %g 202 %g C280 %g 340 %g 404 %g' % (y, y-7, y+6, y, y-6, y+7, y)
    cr += p(d + ' L404 %g C320 %g 240 %g 202 %g C130 %g 60 %g 0 %g Z' % (y+h+4, y+h-4, y+h+8, y+h+2, y+h-4, y+h+6, y+h+3), col, '#43291f', 1.2)
    cr += dp(d.replace('M0 %g' % y, 'M0 %g' % y), stroke=hi, w=3.5, o=.75)
for i in range(170):
    x, y = R.uniform(4, 400), R.uniform(344, 484); r_ = R.uniform(1, 3.2)
    cr += e(x, y, r_*1.3, r_*.8, R.choice(('#3f2b22','#c9ab8c','#8b6a55')), rot=R.uniform(-30,30), extra='opacity=".55" ' + NO)
for x, y in ((28,356), (74,404), (40,456), (330,372), (372,420), (306,470), (110,468), (366,466)):
    cr += dp('M%g %g l9 6 l-3 8 l8 6 M%g %g l10 -3' % (x, y, x+6, y+14), stroke='#38241c', w=1.4, o=.6)
s += g('crust', cr)
# the mountain: layers of old lava and ash, cut open
s += clip('vocone', '<path d="%s"/>' % cone)
lay = p(cone, 'url(#vorock)', '#3a2822', 2)
bands = ''
for k, (col, w) in enumerate((('#c4a283',10), ('#6a5044',7), ('#d2b693',6), ('#7a5c4b',11), ('#b2967f',8), ('#59423a',9), ('#c6a686',7), ('#866a58',10))):
    y = 182 + k*21
    j = [R.uniform(-5, 5) for _ in range(5)]
    d = 'M-10 %.1f C70 %.1f 120 %.1f 168 %.1f S190 %.1f 202 %.1f C220 %.1f 256 %.1f 288 %.1f S350 %.1f 414 %.1f' % (y+112, y+68+j[0], y+22+j[1], y-2+j[2], y-9, y-8, y-6+j[3], y+26+j[4], y+52+j[0], y+90, y+110)
    bands += dp(d, stroke=col, w=w, o=.9) + dp(d, stroke='#33221c', w=1, o=.45).replace('<path', '<path transform="translate(0 %g)"' % (w/2.))
lay += clipped('vocone', bands + dp(cone, stroke='#3a2822', w=2.5))
s += g('layers', lay)
# light and rock texture over the layers
tex = dp('M202 140 L420 140 L420 344 L250 344 C268 300 240 250 232 214 C226 188 210 164 202 140 Z', '#1d100d', o=.3)
tex += dp('M230 148 C256 198 282 250 316 288 C342 318 366 332 404 338 L362 342 C320 322 300 296 280 262 C262 232 240 190 224 158 Z', '#140a08', o=.25)
tex += dp('M174 152 C152 196 124 252 82 300 L116 304 C142 258 162 202 188 160 Z', '#ffeacb', o=.2)
for d in ('M176 160 L166 196 L170 214 L150 250 L152 268 L128 306', 'M166 196 L146 214 L142 232', 'M222 158 L236 196 L232 218 L256 252 L254 272 L286 316',
          'M236 196 L252 212 L258 232', 'M150 250 L134 262 L118 288', 'M256 252 L276 266 L298 300', 'M214 224 L226 252 L222 280 L238 310'):
    tex += dp('M' + d[1:], stroke='#2e1c16', w=3, o=.45) + dp('M' + d[1:], stroke='#e8cdb0', w=1.1, o=.45).replace('<path', '<path transform="translate(-2.5 0)"')
for i in range(230):
    x, y = R.uniform(70, 334), R.uniform(164, 336)
    tex += dp('M%.1f %.1f l%.1f %.1f l%.1f %.1f Z' % (x, y, R.uniform(2,5.5), R.uniform(-2,1), R.uniform(-2,0), R.uniform(2,4.5)), R.choice(('#33211a','#e0c4a8','#7b5c4a')), o=.45)
s += clipped('vocone', tex)
# grass at the foot
s += dp('M0 338 C44 332 66 316 92 286 C78 318 52 344 0 350 Z', 'url(#vograss)') + dp('M404 338 C366 332 342 318 316 288 C328 320 356 344 404 350 Z', 'url(#vograss)')
s += dp('M0 338 C44 332 66 316 92 286 M316 288 C342 318 366 332 404 338', stroke='#c7e493', w=2.5, o=.85)
# magma chamber
s += dc(202, 434, 126, 'url(#voglow)')
CH = smooth([(80,436),(112,408),(170,400),(202,392),(240,402),(300,412),(330,440),(296,466),(220,476),(130,470)])
s += dp(CH, stroke='#ff9a2a', w=11, o=.35) + dp(CH, stroke='#5a2012', w=7, o=.7)
ch = p(CH, 'url(#vomag)', '#7d1606', 2.5)
ch += e(200, 426, 74, 30, 'url(#vocore)', extra=NO)
for d in ('M104 440 C128 420 158 428 160 444 C162 458 140 462 130 452', 'M246 420 C276 416 300 430 296 446 C292 458 268 458 262 446', 'M180 462 C196 446 224 448 232 462', 'M150 414 C170 410 188 418 190 430', 'M214 410 C228 404 250 408 256 418'):
    ch += dp(d, stroke='#ffe680', w=3, o=.75)
for x, y, rx, ry in ((118,452,14,6), (306,440,12,6), (250,464,18,6), (160,466,16,5), (98,432,9,5)):
    ch += e(x, y, rx, ry, '#8f2208', extra='opacity=".5" ' + NO)
for i in range(46):
    x, y = R.uniform(108, 304), R.uniform(408, 466); r_ = R.uniform(1, 3.2)
    ch += c(x, y, r_, '#fff2a8', '#ff9a2a', .8, 'opacity=".8" ' + NO)
s += g('chamber', ch)
SIDE = 'M196 336 C214 318 232 306 248 288 C260 274 272 268 286 262 L292 276 C280 280 270 288 260 300 C242 322 222 336 206 354 Z'
VENT = 'M190 400 C196 340 186 300 192 250 C196 214 190 186 192 156 L212 156 C214 186 210 220 214 252 C220 300 210 344 216 400 Z'
s += dp(SIDE, stroke='#ff9a2a', w=9, o=.3) + dp(VENT, stroke='#ff9a2a', w=10, o=.3)
s += g('side', p(SIDE, 'url(#vopipe)', '#7a1c06', 2) + dp('M200 340 C226 316 244 296 262 282', stroke='#ffe066', w=4, o=.85) + dp('M206 346 C230 326 250 298 284 270', stroke='#fff6bf', w=1.4, o=.7))
s += g('vent', p(VENT, 'url(#vopipe)', '#7a1c06', 2) + dp('M202 392 C208 340 198 296 204 246 C207 212 201 186 202 160', stroke='#ffe066', w=7, o=.8) + dp('M202 388 C208 340 198 296 204 246 C207 212 201 186 202 160', stroke='#fff9d6', w=2, o=.9))
# crater: a jagged rim round a glowing bowl
s += dc(202, 142, 46, 'url(#vofire)')
s += g('crater', p('M170 150 L178 142 L186 145 L194 140 L204 143 L214 139 L224 144 L234 147 C230 166 214 172 202 170 C188 172 176 166 170 150 Z', '#3a2620', '#22140f', 2)
    + e(202, 154, 21, 8, 'url(#vopipe)', '#7a1c06', 1.2, 0, NO) + e(202, 153, 11, 3.6, '#fff2a8', extra=NO)
    + dp('M172 151 L179 145 L187 148 L194 143 M214 142 L224 147 L232 149', stroke='#c9a58c', w=2, o=.85))
# lava running down the left side, with a cooling crust
LV = 'M180 160 C170 176 166 194 154 208 C144 222 144 236 130 248 C118 260 116 274 100 288 C88 298 82 312 70 318 C84 322 96 312 108 302 C124 288 128 274 140 262 C154 248 156 232 166 218 C176 204 182 186 190 166 Z'
s += dp(LV, stroke='#ff9a2a', w=10, o=.35)
lv = p(LV, 'url(#volava)', '#8f2208', 1.8)
lv += dp('M184 166 C172 190 160 210 150 226 C138 246 124 262 112 280 C100 294 90 306 80 316', stroke='#ffe680', w=3.4, o=.95) + dp('M182 170 C172 188 163 204 154 218 M134 250 C126 262 118 272 110 282', stroke='#fffbe0', w=1.4, o=.95)
for x, y, rot in ((172,190,-55), (160,212,-48), (146,232,-52), (136,252,-42), (122,268,-48), (106,290,-44), (90,306,-34), (165,196,-55), (118,284,-45), (151,236,-50)):
    off = R.choice((-4.5, 4.5))
    lv += e(x + off*.8, y + off*.6, R.uniform(4,6), R.uniform(2,2.8), '#5b2416', rot=rot, extra='opacity=".85" ' + NO)
s += g('lava', lv)
# ash: billows, each lit from the upper left
PUFFS = ((202,118,20), (186,100,22), (218,96,26), (194,74,30), (158,66,25), (236,60,32), (272,42,26), (208,36,34), (164,34,25), (302,54,20), (126,48,18),
         (214,78,26), (192,106,18), (252,76,22), (140,34,15), (290,30,16), (184,22,18), (242,20,20), (176,60,18), (252,40,20))
ash = ''.join(c(x, y, r_, 'url(#voash)', '#655e68', 3) for x, y, r_ in PUFFS)          # outlines first ...
ash += ''.join(c(x, y, r_ - .4, 'url(#voash)', extra='data-skip="1"') for x, y, r_ in PUFFS)   # ... then billows over the inner lines
for x, y, r_ in PUFFS:
    ash += dp('M%g %g A%g %g 0 0 1 %g %g' % (x-r_*.7, y-r_*.28, r_*.76, r_*.76, x+r_*.15, y-r_*.72), stroke='#efecea', w=r_*.09, o=.4)
    ash += dp('M%g %g Q%g %g %g %g' % (x-r_*.2, y+r_*.55, x+r_*.55, y+r_*.6, x+r_*.7, y-r_*.1), stroke='#7b737e', w=r_*.1, o=.35)
for x, y, r_ in ((202,122,18), (190,104,18), (218,102,20), (200,86,16)):
    ash += dc(x, y, r_, 'url(#vofire)', .6)
for i in range(70):
    ash += dc(R.uniform(136, 296), R.uniform(24, 108), R.uniform(.7, 2.2), '#5d5660', .3)
s += g('ash', ash)
for i in range(70):                                                              # ash falling downwind
    x = R.uniform(262, 372); y = R.uniform(76, 196)
    if x - 262 > (y - 76)*.2 - 6: s += dc(x, y, R.uniform(.6, 1.7), '#6f6770', R.uniform(.25, .6))
bo = ''
for x, y, r_ in ((140,122,7.5), (122,152,5.5), (262,116,7), (284,146,8.5), (254,160,5)):
    sx, sy = (202-x)*.32, (150-y)*.32
    bo += hit(x, y, 13) + dp(pts([(x-sy*.1, y+sx*.1), (x+sx, y+sy), (x+sy*.1, y-sx*.1)]), '#ff9a3c', o=.65)
    bo += p(smooth([(x+r_,y), (x+r_*.3,y+r_*.9), (x-r_*.8,y+r_*.5), (x-r_*.7,y-r_*.7), (x+r_*.4,y-r_*.8)]), '#43291f', '#ff7a1a', 1.8)
    bo += dp('M%g %g l%g %g l%g %g' % (x-r_*.5, y, r_*.5, -r_*.2, r_*.35, r_*.4), stroke='#ffd23f', w=1.4)
s += g('bombs', bo)
def pine(x, y, k):
    d = 'M%g %g L%g %g L%g %g L%g %g L%g %g L%g %g L%g %g Z' % (x,y-30*k, x+7*k,y-17*k, x+4*k,y-17*k, x+10*k,y-3*k, x-10*k,y-3*k, x-4*k,y-17*k, x-7*k,y-17*k)
    return (dg(e(x+6*k, y+3*k, 11*k, 2.6*k, '#1c3d1e', extra='opacity=".45"')) + dp('M%g %g v%g' % (x, y-3*k, 6*k), stroke='#5c3d24', w=3*k) + dp(d, '#37803f', '#1d4a29', 1.1)
            + dp('M%g %g L%g %g L%g %g L%g %g L%g %g Z' % (x,y-30*k, x+7*k,y-17*k, x+4*k,y-17*k, x+10*k,y-3*k, x+1*k,y-3*k), '#12361f', o=.5)
            + dp('M%g %g l%g %g M%g %g l%g %g' % (x-1*k, y-25*k, -3.5*k, 6*k, x-2*k, y-13*k, -4.5*k, 7*k), stroke='#a8d98a', w=1.3*k, o=.85))
for x, y, k in ((12,342,.85), (40,332,.7), (24,346,1.1), (58,336,.9), (360,334,.8), (394,338,.75), (378,347,1.15), (76,325,.6), (340,324,.6), (352,343,.7)):
    s += pine(x, y, k)
for x, y in ((90,334), (318,336)):                                               # two houses show how big it is
    s += dg(dp('M%g %g h13 v9 h-13 Z' % (x-6, y-6), '#f2e6d0', '#6b4b33', 1) + dp('M%g %g l8.5 -7 l8.5 7 Z' % (x-8, y-6), '#b5442f', '#6b2418', 1) + dp('M%g %g v6' % (x, y-3), stroke='#5c3d24', w=2.6))

PARTS = [
 ('chamber','magma chamber','','A big pool of melted rock deep underground. It feeds the volcano.'),
 ('vent','main vent','','The main pipe that carries magma up to the top.'),
 ('side','side vent','','A smaller pipe that branches off to the side.'),
 ('crater','crater','','The bowl-shaped opening at the top.'),
 ('lava','lava flow','','Magma that reaches the surface is called lava. It runs downhill and hardens into rock.'),
 ('ash','ash cloud','','Tiny bits of rock and glass blown high into the air.'),
 ('bombs','lava bombs','','Blobs of lava thrown out that cool as they fly.'),
 ('layers','layers of lava and ash','','Each eruption adds a layer, so the mountain slowly grows.'),
 ('crust','rock layers','','The solid rock of Earth’s crust under the volcano.')]
PIC = dict(id='volcano', title='Volcano', vb=[0, 0, 404, 488], art=s, parts=PARTS,
  ask=[a[0] for a in PARTS], small=['bombs','crater','side','lava','vent','crust'], accepts={},
  veil='<rect x="0" y="0" width="404" height="488" fill="#f2f8fd" fill-opacity=".74"/>',
  note='A volcano cut in half so you can see inside.')
PIC.update(at={'layers': [126, 262], 'crust': [66, 362], 'lava': [116, 244]}, noclone=['layers','crust'], multi=['bombs'])
