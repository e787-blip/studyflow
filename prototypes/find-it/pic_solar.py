from lib import *
R = random.Random(5)
def sphere(i, light, mid, dark):   # lit from the upper left, where the Sun is
    return radial(i, [(0, light), (.55, mid), (1, dark)], .3, .26, .82)
def halo(i, col):                  # a thin glowing atmosphere
    return radial(i, [(.66, col, .75), (.8, col, .22), (1, col, 0)], .5, .5, .5)
def at(r, a): return (r*math.cos(math.radians(a)), r*math.sin(math.radians(a)))
defs = ('<defs>' + radial('sobg', [(0,'#2b3868'), (.55,'#151c3f'), (1,'#070a1b')], 0, 0, 1.25)
    + radial('sosun', [(0,'#fffef0'), (.4,'#ffec7a'), (.75,'#ffb824'), (.93,'#f98a0c'), (1,'#e96a06')], .46, .46, .54)
    + radial('soglow', [(.5,'#ffc43a',.7), (.7,'#ff9a1f',.25), (1,'#ff9a1f',0)], .5, .5, .5)
    + sphere('some','#ece7e0','#a69d95','#4c4540') + sphere('sove','#fff4d2','#e8bd6d','#7d531a') + sphere('soea','#9fd8ff','#2c7fd8','#0c2c66')
    + sphere('soma','#ffc29c','#d85c32','#6a1d0c') + sphere('soju','#fff4e0','#e2bb90','#7e5030') + sphere('sosa','#fff6d4','#e4c67c','#7c602a')
    + sphere('sour','#eafefe','#8adce0','#216d7c') + sphere('sone','#a9c2ff','#3f63da','#101f6e')
    + radial('soshade', [(.42,'#000000',0), (.72,'#000014',.28), (1,'#000014',.72)], .3, .27, .86)
    + halo('hve','#ffdf9a') + halo('hea','#7cc8ff') + halo('hma','#ff9a74') + halo('hju','#ffe3bf') + halo('hsa','#ffe9ac') + halo('hur','#b5f6f6') + halo('hne','#7f9dff')
    + '<radialGradient id="son1"><stop offset="0" stop-color="#8a64d8" stop-opacity=".36"/><stop offset="1" stop-color="#8a64d8" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="son2"><stop offset="0" stop-color="#2cb2d0" stop-opacity=".28"/><stop offset="1" stop-color="#2cb2d0" stop-opacity="0"/></radialGradient>'
    + '</defs>')
s = defs
s += '<rect x="0" y="0" width="404" height="488" fill="url(#sobg)" pointer-events="none"/>'
# nebulae and a faint band of far stars
s += e(320, 110, 160, 84, 'url(#son1)', rot=-32, extra=NO) + e(70, 400, 150, 96, 'url(#son2)', rot=24, extra=NO) + e(300, 420, 120, 74, 'url(#son1)', extra=NO) + e(204, 300, 280, 66, 'url(#son2)', rot=-48, extra=NO)
for i in range(520):
    t = R.random(); spread = R.gauss(0, 24)
    s += dc(20 + t*380 + spread*.74, 486 - t*430 + spread*.66, R.choice((.35,.45,.6)), R.choice(('#cfd8ff','#ffffff','#ffe7c9')), R.uniform(.18, .55))
for i in range(210):
    s += dc(R.uniform(2, 402), R.uniform(2, 486), R.choice((.4,.5,.7,.9,1.3)), R.choice(('#ffffff','#ffffff','#bcd2ff','#ffe9c2')), R.uniform(.3, .95))
for x, y, k in ((350,40,1.1), (40,300,.75), (232,212,.55), (380,420,.8), (300,232,.5)):
    s += dp('M%g %g Q%g %g %g %g Q%g %g %g %g Q%g %g %g %g Q%g %g %g %g Z' % (x-8*k,y, x,y, x,y-8*k, x,y, x+8*k,y, x,y, x,y+8*k, x,y, x-8*k,y), '#ffffff', o=.95)
for r in (128,163,205,245,345,428,505,572):
    d = 'M%g 0 A%g %g 0 0 1 0 %g' % (r, r, r, r)
    s += dp(d, stroke='#7f93da', w=4, o=.07) + dp(d, stroke='#a8bcf5', w=1, o=.38)
# asteroid belt: dust, then lumpy rocks lit from the Sun's side
ringd = 'M%.1f %.1f A300 300 0 0 1 %.1f %.1f L%.1f %.1f A272 272 0 0 0 %.1f %.1f Z' % (*at(300,3), *at(300,87), *at(272,87), *at(272,3))
b = p(ringd, '#c7b8a0', extra='fill-opacity="0.07"')
for i in range(340):
    x, y = at(R.uniform(272, 300), R.uniform(3, 87))
    b += dc(x, y, R.choice((.5,.7,.9,1.1)), R.choice(('#c9b99c','#9d8f78','#e3d6bc')), R.uniform(.55, .95))
for i in range(90):
    a = R.uniform(4, 86); x, y = at(R.uniform(275, 297), a); r_ = R.uniform(1.5, 3.8)
    shape = [(x + r_*R.uniform(.65, 1.25)*math.cos(k*math.pi/3), y + r_*R.uniform(.65, 1.2)*math.sin(k*math.pi/3)) for k in range(6)]
    lx, ly = -math.cos(math.radians(a)), -math.sin(math.radians(a))
    b += dp(pts(shape), R.choice(('#8d7d66','#a8987c','#76695a'))) + dc(x + lx*r_*.4, y + ly*r_*.4, r_*.38, '#efe2c4', .85)
s += g('belt', b)
# the Sun: glow, corona rays, loops of gas and a grainy surface
sun = c(0, 0, 142, 'url(#soglow)', extra=NO)
for i in range(26):
    a = i*3.8 - 3; tip = 100 + R.uniform(2, 22)
    sun += dp('M%.1f %.1f Q%.1f %.1f %.1f %.1f Q%.1f %.1f %.1f %.1f Z' % (*at(85, a-2.6), *at(97, a), *at(tip, a+R.uniform(-3, 3)), *at(94, a+1.4), *at(85, a+2.6)), R.choice(('#ffb52e','#ffd04a','#ff9412')), o=R.uniform(.55, .85))
sun += dp('M92 14 C116 18 114 46 90 42 M92 20 C106 24 104 36 90 36 M52 74 C62 102 36 112 28 88', stroke='#ffa51f', w=3.2, o=.9)
sun += c(0, 0, 88, 'url(#sosun)')
for i in range(260):
    x, y = at(88*math.sqrt(R.random())*.97, R.uniform(0, 90))
    sun += e(x, y, R.uniform(1.6, 4.2), R.uniform(1.2, 3), R.choice(('#fff6b0','#ff9d12','#ffc83a','#f07a08')), rot=R.uniform(-60, 60), extra='opacity="%.2f" %s' % (R.uniform(.22, .6), NO))
for x, y, k in ((44,52,1), (66,28,.7), (24,66,.55)):
    sun += e(x, y, 6.5*k, 4.5*k, '#c85a04', extra='opacity=".75" ' + NO) + e(x, y, 3*k, 2*k, '#7a2f02', extra=NO)
sun += dp('M85 2 C84 46 52 82 3 86', stroke='#fff0a0', w=2, o=.6)
s += g('sun', sun)
clips = []
def planet(name, r, a, size, grad, surface, glow=None, back='', front=''):
    x, y = at(r, a)
    inner = surface(x, y)
    clips.append(clip('cl' + name, '<circle cx="%.1f" cy="%.1f" r="%g"/>' % (x, y, size)))
    out = (c(x, y, size*1.42, 'url(#%s)' % glow, extra=NO) if glow else '') + back + c(x, y, size, 'url(#%s)' % grad)
    out += clipped('cl' + name, inner) + c(x, y, size, 'url(#soshade)', extra=NO)
    out += dp('M%.1f %.1f A%g %g 0 0 1 %.1f %.1f' % (x-size*.86, y+size*.2, size*.9, size*.9, x+size*.2, y-size*.86), stroke='#ffffff', w=max(1, size*.07), o=.55)
    return g(name, out + front + hit(x, y, max(size+9, 17)))
def blob(x, y, r_, col, o=1, k=.7):
    q = [(x + r_*R.uniform(.55, 1.15)*math.cos(i*math.pi/4), y + r_*k*R.uniform(.55, 1.2)*math.sin(i*math.pi/4)) for i in range(8)]
    return dp(smooth(q), col, o=o)
def craters(x, y, size, n, big):
    out = ''
    for i in range(n):
        a, rr = R.uniform(0, 6.28), size*.92*math.sqrt(R.random()); r_ = R.uniform(.6, big)
        px, py = x+rr*math.cos(a), y+rr*math.sin(a)
        out += dc(px, py, r_, '#4f463f', .55) + dp('M%.1f %.1f A%.1f %.1f 0 0 0 %.1f %.1f' % (px-r_, py+r_*.15, r_, r_, px+r_*.15, py-r_), stroke='#2f2924', w=.7, o=.6)
        out += dp('M%.1f %.1f A%.1f %.1f 0 0 0 %.1f %.1f' % (px+r_, py-r_*.15, r_, r_, px-r_*.15, py+r_), stroke='#f2ece4', w=.8, o=.7)
    return out
def bands(x, y, size, rows, wave=1.0):
    out = ''
    for dy, col, w, o in rows:
        d = 'M%.1f %.1f' % (x-size-2, y+dy)
        step = (size*2+4)/4.
        for i in range(4):
            d += ' q%.1f %.1f %.1f 0' % (step/2, wave*(2.4 if i % 2 else 3.4), step)
        out += dp(d, stroke=col, w=w, o=o)
    return out
def mercury(x, y): return craters(x, y, 11, 22, 2.8) + blob(x+3, y+2, 5, '#6d635b', .35)
def venus(x, y):
    return (bands(x, y, 16, [(-11,'#fff6dd',3.6,.8),(-5,'#c78f36',2.6,.65),(0,'#fff0cc',3,.7),(6,'#b47a28',2.8,.6),(11,'#f6dca0',3,.7)], 1.6)
            + dp('M%g %g c6 -6 14 -1 10 4 c-3 4 -9 1 -6 -2' % (x-9, y+1), stroke='#fff8e6', w=1.8, o=.75))
def earth(x, y):
    o = blob(x-8, y-6, 8.5, '#4fa754') + blob(x-6, y+3, 4.5, '#7cb457') + blob(x-1, y+9, 5, '#4a9a50', 1, 1.2) + blob(x+9, y-3, 6.5, '#58ae5b', 1, 1.3) + blob(x+11, y+8, 4, '#b8a15f') + blob(x+2, y-10, 3, '#a9bd6a')
    o += e(x, y-17, 9, 4, '#ffffff', extra='opacity=".95"') + e(x, y+17.5, 8, 3.4, '#ffffff', extra='opacity=".9"')
    for d in ('M%g %g q9 -6 19 -1 q5 3 11 0' % (x-16, y-9), 'M%g %g q8 5 17 1 q7 -3 13 2' % (x-14, y+8), 'M%g %g c7 -7 15 -2 11 3 c-3 3 -8 0 -5 -2' % (x-2, y-2)):
        o += dp(d, stroke='#ffffff', w=2, o=.85)
    return o
def mars(x, y):
    return (blob(x-3, y+2, 7, '#9c3a1c', .65) + blob(x+6, y-3, 5, '#ab4322', .55) + blob(x-7, y-4, 4, '#f0906a', .6) + craters(x, y, 13, 6, 1.6)
            + dp('M%g %g q6 3 11 1 q5 -1 8 2' % (x-9, y+4), stroke='#6a1d0c', w=1.2, o=.8) + e(x-1, y-11.6, 6, 2.8, '#fff8f2'))
def jupiter(x, y):
    o = bands(x, y, 42, [(-33,'#a97450',6,.85),(-24,'#fff2da',7,.9),(-16,'#c4845a',5,.9),(-10,'#ffeaca',5,.95),(-3,'#b56e46',8,.9),(6,'#fff0d4',8,.95),
                         (15,'#c98f62',5,.85),(22,'#fbe0ba',6,.9),(29,'#a66f4e',6,.85),(36,'#c9a080',5,.8)], 1.1)
    o += bands(x, y, 42, [(-21,'#c9976e',1,.8),(-6,'#fff6e6',1.2,.8),(2,'#a35f3a',1,.7),(10,'#e0a97c',1,.8),(26,'#8e5a3c',1,.6)], 1.9)
    for dx, dy, w in ((-22,-7,10), (4,-1,13), (-10,17,9), (20,-13,8), (-28,12,7)):
        o += dp('M%g %g c%g -5 %g -1 %g 2 c%g 2 %g -1 %g -2' % (x+dx, y+dy, w*.4, w*.9, w*.6, -w*.2, -w*.4, -w*.1), stroke='#fff7ea', w=1.3, o=.75)
    sx, sy = x+14, y+17
    o += e(sx, sy, 12.5, 8, '#f3cfae') + e(sx, sy, 9.5, 6, '#c8512f') + dp('M%g %g c4 -4 11 -2 10 1 c-1 3 -7 3 -7 0' % (sx-5, sy), stroke='#ffb394', w=1.2, o=.9)
    return o + e(x, y-40, 30, 9, '#8e664c', extra='opacity=".5"') + e(x, y+40, 30, 9, '#8e664c', extra='opacity=".5"')
def saturn(x, y):
    o = bands(x, y, 29, [(-19,'#b8944e',4,.75),(-12,'#fff3ca',5,.8),(-5,'#cfa95e',3,.7),(2,'#fff6d2',6,.8),(11,'#bf964c',5,.75),(19,'#efd694',4,.7)], .5)
    return o + e(x, y-27, 20, 7, '#8d8a6a', extra='opacity=".55"') + dp('M%g %g Q%g %g %g %g' % (x-31, y+13, x, y+3, x+31, y-9), stroke='#5a4519', w=3.4, o=.45)
def uranus(x, y): return bands(x, y, 21, [(-10,'#ffffff',3,.3),(-2,'#5fb9c2',4,.3),(8,'#ffffff',3,.28),(14,'#4a9fae',3,.3)], .3) + e(x+6, y-12, 9, 5, '#ffffff', extra='opacity=".28"')
def neptune(x, y):
    return (bands(x, y, 21, [(-12,'#dbe6ff',2.4,.55),(-5,'#2442ab',4,.55),(8,'#2c47ad',3,.55),(13,'#a9bfff',2,.5)], .5)
            + e(x+6, y+3, 6, 3.6, '#13237a') + dp('M%g %g q6 -3 12 0 M%g %g h9' % (x-1, y-1, x-13, y-6), stroke='#ffffff', w=1.6, o=.85))
def rings(x, y):
    lines = ((56,16,'#bda878',2.6,.75), (52,14.9,'#e9d7a4',4.6,.95), (47,13.4,'#fbeecb',4,1), (41.5,11.9,'#c9b27c',3.4,.9), (37,10.6,'#a8946a',2.4,.6))
    back = '<g transform="rotate(-20 %.1f %.1f)" pointer-events="none">' % (x, y)
    front = back
    for rx, ry, col, w, o in lines:
        back += dp('M%g %g A%g %g 0 0 1 %g %g' % (x-rx, y, rx, ry, x+rx, y), stroke=col, w=w, o=o)
        front += dp('M%g %g A%g %g 0 0 0 %g %g' % (x-rx, y, rx, ry, x+rx, y), stroke=col, w=w, o=o)
    return back + '</g>', front + '</g>'
planets = [planet('mercury',128,62,10.5,'some', mercury), planet('venus',163,28,15.5,'sove', venus, 'hve'), planet('earth',205,55,17.5,'soea', earth, 'hea')]
x, y = at(205, 55); mx, my = x+27, y-9
planets[2] += dg(c(mx, my, 3.6, 'url(#some)') + dc(mx+1, my+1, 1, '#5b534c', .7))       # our Moon
planets += [planet('mars',245,25,13,'soma', mars, 'hma'), planet('jupiter',345,50,42,'soju', jupiter, 'hju')]
back, front = rings(*at(428, 66))
planets.append(planet('saturn',428,66,29,'sosa', saturn, 'hsa', back, front))
x, y = at(505, 42)
urb = '<g transform="rotate(18 %.1f %.1f)" pointer-events="none">%s%s</g>' % (x, y, dp('M%g %g A9 33 0 0 1 %g %g' % (x, y-33, x, y+33), stroke='#cdf1f2', w=2.2, o=.9), dp('M%g %g A6.5 28 0 0 1 %g %g' % (x, y-28, x, y+28), stroke='#9fd0d6', w=1, o=.7))
urf = '<g transform="rotate(18 %.1f %.1f)" pointer-events="none">%s%s</g>' % (x, y, dp('M%g %g A9 33 0 0 0 %g %g' % (x, y-33, x, y+33), stroke='#e6fbfb', w=2.2), dp('M%g %g A6.5 28 0 0 0 %g %g' % (x, y-28, x, y+28), stroke='#b4dee2', w=1, o=.8))
planets.append(planet('uranus',505,42,21,'sour', uranus, 'hur', urb, urf))
planets.append(planet('neptune',572,53,21,'sone', neptune, 'hne'))
s += '<defs>' + ''.join(clips) + '</defs>' + ''.join(planets)

PARTS = [
 ('sun','Sun','','The star at the center. It holds almost all the mass in the solar system.'),
 ('mercury','Mercury','','The smallest planet and the closest to the Sun. A year there is just 88 Earth days.'),
 ('venus','Venus','','The hottest planet, because its thick clouds trap heat.'),
 ('earth','Earth','','Our home, and the only place we know of with life.'),
 ('mars','Mars','','The red planet. Rust in its soil gives it that color.'),
 ('belt','asteroid belt','','A wide ring of rocky leftovers between Mars and Jupiter.'),
 ('jupiter','Jupiter','','The biggest planet. Its Great Red Spot is a giant storm.'),
 ('saturn','Saturn','','Famous for its wide rings, made of countless chunks of ice and rock.'),
 ('uranus','Uranus','','It spins tipped over on its side.'),
 ('neptune','Neptune','','The farthest planet. It has some of the fastest winds in the solar system.')]
PIC = dict(id='solar', title='Solar system', vb=[0, 0, 404, 488], art=s, parts=PARTS,
  ask=[a[0] for a in PARTS], small=['mercury','venus','earth','mars','saturn','belt'], accepts={}, dark=True,
  veil='<rect x="0" y="0" width="404" height="488" fill="#070a18" fill-opacity=".7"/>',
  note='Sizes and distances are not to scale. In real life the planets are far smaller and farther apart.')
PIC.update(at={'sun': [50, 106], 'belt': [196, 200]})
