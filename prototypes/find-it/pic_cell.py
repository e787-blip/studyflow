from lib import *
R = random.Random(11)
defs = ('<defs>' + radial('cecy', [(0,'#fffef2'), (.55,'#e3f4fb'), (.85,'#bfe2f6'), (1,'#9ccbe9')], .45, .4, .66)
    + radial('cenu', [(0,'#e6d3fa'), (.55,'#b48fe0'), (1,'#6d479f')]) + radial('ceno', [(0,'#9d6ad0'), (.6,'#6a399c'), (1,'#3d1c63')])
    + linear('cerer', [(0,'#a8c9ff'), (.5,'#6d9ce8'), (1,'#3f68b8')]) + linear('ceser', [(0,'#bdf0e0'), (.5,'#6cc4ae'), (1,'#2f8a78')])
    + linear('cego', [(0,'#ffe3ac'), (.5,'#f7b552'), (1,'#d3822a')]) + radial('cemi', [(0,'#ffc2a3'), (.6,'#ef7a55'), (1,'#b53c26')])
    + radial('cely', [(0,'#ffc2dc'), (.6,'#dd6199'), (1,'#9c2a62')]) + radial('ceva', [(0,'#ffffff',.95), (.55,'#c6e8fa',.9), (1,'#6fb2da')])
    + linear('cece', [(0,'#e3ee8e'), (.5,'#a9ba3c'), (1,'#68761d')], 1, 0) + radial('ceve', [(0,'#ffffff'), (1,'#9fc9e6')])
    + '</defs>')
OUT = [(196,12),(292,28),(362,92),(390,196),(378,300),(392,382),(326,452),(226,478),(120,458),(40,402),(16,300),(30,206),(14,110),(92,34)]
outer = smooth(OUT)
def shadow(shape, dx=3.5, dy=5.5, o=.2):    # a soft shadow, so a part sits above the jelly
    return '<g transform="translate(%g %g)" opacity="%g" pointer-events="none">%s</g>' % (dx, dy, o, shape)
def blob_(d, w=0): return '<path d="%s" fill="#2c5578" stroke="#2c5578" stroke-width="%g"/>' % (d, w)
def disc_(x, y, rx, ry=None, rot=0): return '<ellipse cx="%g" cy="%g" rx="%g" ry="%g" transform="rotate(%g %g %g)" fill="#2c5578"/>' % (x, y, rx, ry or rx, rot, x, y)
s = defs
s += dp(outer, '#3f6c9a', o=.2).replace('<path', '<path transform="translate(5 9)"')
s += g('cytoplasm', p(outer, 'url(#cecy)'))
# faint filaments (the cell's skeleton), granules and small bubbles
fil = ''
for i in range(30):
    x, y = R.uniform(60, 340), R.uniform(60, 430); a = R.uniform(0, 6.28); L = R.uniform(30, 80)
    fil += dp('M%.1f %.1f q%.1f %.1f %.1f %.1f' % (x, y, L*.5*math.cos(a+.6), L*.5*math.sin(a+.6), L*math.cos(a), L*math.sin(a)), stroke='#7fb0d4', w=.9, o=R.uniform(.25, .5))
for i in range(320):
    fil += dc(R.uniform(34, 370), R.uniform(40, 450), R.uniform(.6, 1.7), R.choice(('#5f93bd','#5f93bd','#b08ac8','#d99a7c')), R.uniform(.14, .42))
for x, y, r_ in ((60,130,5), (352,262,6), (150,66,4), (344,336,4.5), (52,300,5), (226,448,4), (260,112,3.4), (42,196,3.5), (118,160,3), (306,160,3.6)):
    fil += c(x, y, r_, 'url(#ceve)', '#6d9fc4', .9, 'opacity=".85" ' + NO)
s += clip('ceout', '<path d="%s"/>' % outer) + clipped('ceout', fil)
# membrane: two rows of tiny heads with oily tails between
mem = p(outer, 'none', '#f0b094', 13)
heads = spaced(OUT, 6.6)
cx0 = sum(a[0] for a in heads)/len(heads); cy0 = sum(a[1] for a in heads)/len(heads)
tails = ''; beads = ''
for i, (x, y) in enumerate(heads):
    nx2, ny2 = heads[(i+1) % len(heads)][0] - heads[i-1][0], heads[(i+1) % len(heads)][1] - heads[i-1][1]
    L = math.hypot(nx2, ny2) or 1; nx, ny = ny2/L, -nx2/L          # points outward (the outline runs clockwise)
    tails += 'M%.1f %.1f L%.1f %.1f ' % (x - nx*4.4, y - ny*4.4, x + nx*4.4, y + ny*4.4)
    for side in (6.2, -6.2):
        beads += dc(x + nx*side, y + ny*side, 3.1, '#d9735a') + dc(x + nx*side - .7, y + ny*side - .8, 1.5, '#ffd7c4', .95)
mem += dp(tails, stroke='#c9795f', w=1.1, o=.75) + beads
for x, y, rot in ((388,180,80), (30,250,-84), (292,29,24), (123,458,194)):      # protein gates in the membrane
    mem += e(x, y, 9, 11, '#8fa8e8', '#3f5a9e', 1.4, rot, NO) + e(x, y, 2.6, 8, '#dfe7ff', rot=rot, extra=NO)
s += g('membrane', mem)
# rough ER: ribbons hugging the nucleus, studded with ribosomes
ERS = ((86,-118,36), (104,-100,24), (121,-78,4))
ers = ''.join(blob_(band(176, 220, r_, 12, a0, a1, 3.5, 5, 26)) for r_, a0, a1 in ERS)
s += shadow(ers)
er = ''
for r_, a0, a1 in ERS:
    er += p(band(176, 220, r_, 12, a0, a1, 3.5, 5, 26), 'url(#cerer)', '#2f5a9e', 1.5)
    er += dp(band(176, 220, r_-2.4, 1.6, a0+3, a1-3, 3.5, 5, 26), '#e3efff', o=.8)
    a = a0 + 5
    while a < a1 - 3:
        rr = r_ + 3.5*math.sin((a-a0)/(a1-a0)*math.pi*5) + 8
        x, y = 176 + rr*math.cos(math.radians(a)), 220 + rr*math.sin(math.radians(a))
        er += dc(x, y, 2.6, '#2b3f6b') + dc(x-.7, y-.8, .9, '#aebfe8'); a += 8
s += g('rough', er)
# nucleus: a double envelope with pores, threads of DNA inside
s += shadow(disc_(176, 220, 71), 5, 8, .22)
nu = c(176, 220, 70, 'url(#cenu)', '#553183', 3) + dp(band(176,220,65,2.6,0,359), '#efe2ff', o=.55) + dp(band(176,220,61.5,1.2,0,359), '#553183', o=.55)
for i in range(18):
    a = math.radians(i*20 + 6); x, y = 176+66.5*math.cos(a), 220+66.5*math.sin(a)
    nu += dc(x, y, 3.8, '#553183') + dc(x, y, 2.2, '#f6eeff')
for i in range(26):
    a, rr = R.uniform(0, 6.28), 48*math.sqrt(R.random()); x, y = 176+rr*math.cos(a), 220+rr*math.sin(a)
    nu += dp('M%.1f %.1f c%.1f %.1f %.1f %.1f %.1f %.1f s%.1f %.1f %.1f %.1f' % (x, y, R.uniform(-9,9), R.uniform(-9,9), R.uniform(-9,9), R.uniform(-9,9), R.uniform(-8,8), R.uniform(-8,8),
             R.uniform(-9,9), R.uniform(-9,9), R.uniform(-8,8), R.uniform(-8,8)), stroke=R.choice(('#5e3493','#4f2a80','#e2cdfa')), w=R.uniform(1.2, 2.6), o=R.uniform(.35, .7))
for i in range(70):
    a, rr = R.uniform(0, 6.28), 56*math.sqrt(R.random())
    nu += dc(176+rr*math.cos(a), 220+rr*math.sin(a), R.uniform(.8, 2.2), '#4c2579', .45)
nu += dp('M128 192 C140 168 164 156 190 158', stroke='#ffffff', w=7, o=.4) + dc(126, 204, 3, '#ffffff', .55)
s += g('nucleus', nu)
no_ = c(194, 232, 23, 'url(#ceno)', '#33165a', 1.8)
for i in range(46):
    a, rr = R.uniform(0, 6.28), 19*math.sqrt(R.random())
    no_ += dc(194+rr*math.cos(a), 232+rr*math.sin(a), R.uniform(1, 2.6), R.choice(('#33165a','#a97fd6')), .55)
no_ += dc(186, 223, 5.5, '#d9c2f7', .75)
s += g('nucleolus', no_)
# smooth ER: wavy tubes, no dots
SES = ((262,268,40,8,112), (262,268,59,12,100), (262,268,78,20,88))
s += shadow(''.join(blob_(band(cx, cy, r_, 11, a0, a1, 5, 4, 24)) for cx, cy, r_, a0, a1 in SES))
se = ''
for cx, cy, r_, a0, a1 in SES:
    se += p(band(cx, cy, r_, 11, a0, a1, 5, 4, 24), 'url(#ceser)', '#1d6b5f', 1.5) + dp(band(cx, cy, r_-2.2, 1.6, a0+4, a1-4, 5, 4, 24), '#e2fff6', o=.85)
s += g('smooth', se)
# golgi: a stack of flat sacs with little bubbles
GOS = ((84,66,112,11), (100,64,114,12), (116,68,112,11), (131,74,106,9))
BUB = ((66,352,8), (60,372,5), (180,368,7), (186,388,4.5), (74,390,6), (168,404,3.4), (52,350,3.4))
s += shadow(''.join(blob_(band(122, 262, r_, w, a0, a1, 2, 2)) for r_, a0, a1, w in GOS) + ''.join(disc_(*b) for b in BUB))
go = ''
for r_, a0, a1, w in GOS:
    go += p(band(122, 262, r_, w, a0, a1, 2, 2), 'url(#cego)', '#9a5c10', 1.5) + dp(band(122, 262, r_-w*.24, 1.8, a0+3, a1-3, 2, 2), '#fff2d0', o=.9)
for x, y, r_ in BUB:
    go += c(x, y, r_, 'url(#cego)', '#9a5c10', 1.3) + dc(x-r_*.3, y-r_*.35, r_*.28, '#fff7e0', .95)
s += g('golgi', go)
# mitochondria: an outer skin and a folded inner one
def folds():
    top, bot = [], []
    xs = [-26,-19,-12,-5,2,9,16,23]
    out = 'M-31 0 C-31 -10 -24 -13 -17 -13 '
    inner = ''
    for i, x in enumerate(xs):
        down = i % 2 == 0
        y0 = -14 if down else 14; y1 = 4 if down else -4
        inner += 'M%g %g C%g %g %g %g %g %g C%g %g %g %g %g %g ' % (x-2.6, y0, x-3, y0*.2, x-2.6, y1, x, y1, x+2.6, y1, x+3, y0*.2, x+2.6, y0)
    return inner
MI = ((106,98,-28,1.05), (72,248,78,.95), (300,392,32,1.0))
s += shadow(''.join(disc_(x, y, 40*k, 21*k, rot) for x, y, rot, k in MI), 4, 6, .22)
# the outline copies direct children, so each mitochondrion is its own part group
for x, y, rot, k in MI:
    s += '<g data-part="mito" transform="translate(%g %g) rotate(%g) scale(%g)">' % (x, y, rot, k)
    s += e(0, 0, 40, 21, 'url(#cemi)', '#84281a', 2.2) + e(0, 0, 33.5, 15, '#ffe3d0', '#a83c26', 1.5, extra=NO)
    s += dp(folds(), '#ee8a66', '#a83c26', 1.2)
    for i in range(14):
        s += dc(R.uniform(-24, 24), R.uniform(-8, 8), .9, '#8f2f1d', .65)
    s += dp('M-29 -11 C-14 -21 12 -21 26 -13', stroke='#ffffff', w=2.8, o=.6) + '</g>'
LY = ((300,96,22), (232,426,16))
s += shadow(''.join(disc_(x, y, r_) for x, y, r_ in LY))
ly = ''
for x, y, r_ in LY:
    ly += c(x, y, r_, 'url(#cely)', '#7e1f4c', 2) + c(x, y, r_-3.2, 'none', '#ffd0e4', 1, 'opacity=".55" ' + NO)
    for i in range(18):
        a, rr = R.uniform(0, 6.28), (r_-6)*math.sqrt(R.random())
        ly += e(x+rr*math.cos(a), y+rr*math.sin(a), R.uniform(1.4, 3.4), R.uniform(1, 2.4), '#74163f', rot=R.uniform(0, 180), extra='opacity=".65" ' + NO)
    ly += dc(x-r_*.38, y-r_*.44, r_*.2, '#ffffff', .75)
s += g('lysosome', ly)
s += shadow(disc_(336, 214, 27, 33, 12), 4, 6)
s += g('vacuole', e(336, 214, 27, 33, 'url(#ceva)', '#3f7fa8', 2.2, 12) + e(336, 214, 23, 29, 'none', '#ffffff', 1.4, 12, 'opacity=".7" ' + NO)
       + dp('M320 200 C324 187 336 182 345 185', stroke='#ffffff', w=4.5, o=.95) + dc(347, 232, 2.6, '#ffffff', .9) + dc(330, 228, 1.6, '#6fb2da', .8))
CE = ((128,414,42,18), (178,402,18,42))
s += shadow(''.join('<rect x="%g" y="%g" width="%g" height="%g" rx="7" fill="#2c5578"/>' % a for a in CE))
ct = ''
for x, y, w, h in CE:
    ct += '<rect x="%g" y="%g" width="%g" height="%g" rx="6" fill="url(#cece)" stroke="#4d5815" stroke-width="1.8"/>' % (x, y, w, h)
    for i in range(1, 7):
        ct += dp(('M%g %g l2 %g' % (x+i*w/7-1, y+2, h-4)) if w > h else ('M%g %g l%g 2' % (x+2, y+i*h/7-1, w-4)), stroke='#f4fabf', w=2, o=.9)
        ct += dp(('M%g %g l2 %g' % (x+i*w/7+1.4, y+2, h-4)) if w > h else ('M%g %g l%g 2' % (x+2, y+i*h/7+1.4, w-4)), stroke='#56621a', w=1, o=.8)
    end = (x+w-1.5, y+h/2, 5, h/2-1) if w > h else (x+w/2, y+1.5, w/2-1, 5)
    ct += e(*end, '#dbe880', '#4d5815', 1.4, 0, NO) + e(end[0], end[1], end[2]*.4, end[3]*.4, '#68761d', extra=NO)
s += g('centrioles', ct)
rb = ''
for x, y in ((212,60), (344,150), (66,174), (264,350)):
    rb += c(x, y, 17, '#fff', extra='fill-opacity="0"')
    for i in range(12):
        a, rr = R.uniform(0, 6.28), 12.5*math.sqrt(R.random()); px, py = x+rr*math.cos(a), y+rr*math.sin(a)
        rb += dc(px+1, py+1.8, 3.1, '#2c5578', .2) + dc(px, py, 3.2, '#34497a') + dc(px-.9, py-1, 1.1, '#b9c8ee')
s += g('ribosomes', rb)
PARTS = [
 ('membrane','cell membrane','','The thin skin of the cell. It controls what gets in and out.'),
 ('cytoplasm','cytoplasm','','The jelly-like fluid that fills the cell and holds the other parts.'),
 ('nucleus','nucleus','','The control center. It holds most of the cell’s DNA.'),
 ('nucleolus','nucleolus','','A spot inside the nucleus where parts of ribosomes are made.'),
 ('rough','rough ER','','Folded membranes covered in ribosomes. They help make and move proteins.'),
 ('smooth','smooth ER','','Tubes with no ribosomes. They make fats and help clear out harmful chemicals.'),
 ('golgi','Golgi apparatus','','The packaging center. It sorts proteins and sends them where they belong.'),
 ('mito','mitochondrion','','It releases energy from food so the cell can use it.'),
 ('lysosome','lysosome','','A bag of digestive chemicals that breaks down waste and worn-out parts.'),
 ('vacuole','vacuole','','A small storage bubble for water, food or waste.'),
 ('centrioles','centrioles','','A pair of tiny tubes that help when the cell divides.'),
 ('ribosomes','ribosomes','','Tiny dots that build proteins.')]
PIC = dict(id='cell', title='Animal cell', vb=[0, 0, 404, 488], art=s, parts=PARTS,
  ask=[a[0] for a in PARTS if a[0] != 'cytoplasm'], small=['nucleolus','centrioles','ribosomes','lysosome','vacuole','smooth','golgi','membrane','rough','mito'], accepts={},
  veil='<path d="%s" fill="#f7f9fe" fill-opacity=".74"/>' % outer,
  note='A simplified animal cell. Real cells have many more of each part.')
PIC.update(at={'membrane': [202, 468], 'cytoplasm': [262, 336]}, noclone=['cytoplasm'], multi=['mito','lysosome','ribosomes'])
PIC['at']['rough']=[300,96]
