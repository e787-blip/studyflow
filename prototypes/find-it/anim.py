# What moves in each picture. A step = a name, one or two sentences, and its movers.
#   emit  : little shapes that travel along a path      clone : a copy of a part that travels
#   turn  : a part that tilts on a hinge                 hide  : still artwork hidden while its copy moves
import math, random
R = random.Random(4)
def circ(r, fill, stroke='none', w=0): return '<circle r="%g" fill="%s" stroke="%s" stroke-width="%g"/>' % (r, fill, stroke, w)
def E(path, shape, n=6, dur=4, **kw): return dict(path=path, shape=shape, n=n, dur=dur, **kw)
def S(name, text, emit=(), tag=None, **kw): return dict(name=name, text=text, emit=list(emit), tag=tag, **kw)
def line(x0, y0, x1, y1): return 'M%g %g L%g %g' % (x0, y0, x1, y1)
def ell(cx, cy, rx, ry): return 'M%g %g A%g %g 0 1 1 %g %g A%g %g 0 1 1 %g %g' % (cx-rx, cy, rx, ry, cx+rx, cy, rx, ry, cx-rx, cy)

# ---------- water ----------
vapour = circ(6.5, '#ffffff', '#2f8fd0', 2)
drop = '<path transform="scale(1.3)" d="M0 -7 C3 -2 4.5 1 4.5 3 A4.5 4.5 0 0 1 -4.5 3 C-4.5 1 -3 -2 0 -7 Z" fill="#1f8fd6" stroke="#0d5c99" stroke-width="1"/>'
foam = circ(4.8, '#ffffff', '#0d5c99', 1.8)
flake = '<path d="M-4 0 H4 M0 -4 V4 M-3 -3 L3 3 M3 -3 L-3 3" stroke="#ffffff" stroke-width="1.6" fill="none"/>'
RIVER = 'M320 212 C318 238 304 250 309 270 C312 294 286 304 274 322 C262 340 272 354 244 364 C218 374 196 362 174 378 C160 388 146 394 128 396'
water = [
 S('The Sun heats the water', 'Sunlight warms the ocean. Some water turns into an invisible gas and rises. This is evaporation. Trees give off water too, which is called transpiration.',
   [E(line(84,84,56,350), circ(3, '#ffd23f', '#f0930c', 1), 6, 3.2),
    E('M34 356 C20 310 52 280 36 236 C26 206 46 180 60 160', vapour, 7, 4.5, wobble=5, grow=[.6,1.3]),
    E('M66 352 C84 308 54 276 72 232 C86 198 78 172 92 150', vapour, 7, 5, wobble=5, grow=[.6,1.3]),
    E('M214 326 C204 296 226 274 208 240', vapour, 4, 4, wobble=4, grow=[.5,1]),
    E('M376 326 C390 298 366 278 384 244', vapour, 4, 4.4, wobble=4, grow=[.5,1])], tag='evaporation'),
 S('Clouds form', 'High up it is cooler, so the gas turns back into tiny drops. They crowd together as a cloud, and wind pushes it toward the land.',
   [E('M40 250 C52 190 80 130 140 100', vapour, 7, 4, wobble=4, grow=[1.1,.5]),
    E('M84 224 C100 170 120 120 168 108', vapour, 6, 4.4, wobble=4, grow=[1.1,.5]),
    E(line(60,142,250,126), '<path d="M-12 0 H8" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>', 3, 3)],
   tag='condensation', clone=[dict(part='condensation', index=0, path=line(150,92,262,72), dur=7, home=[176,92], phase=0)]),
 S('Rain and snow fall', 'Drops bump together and grow until they are too heavy to float. They fall as rain, or as snow where it is cold.',
   [E(line(272,106,258,176), drop, 3, 1.5), E(line(292,110,280,200), drop, 3, 1.7), E(line(312,112,308,148), flake, 2, 1.4),
    E(line(330,108,322,150), flake, 2, 1.6), E(line(348,102,338,196), drop, 3, 1.55), E(line(362,98,356,174), drop, 3, 1.8)],
   tag='precipitation', hide=['precipitation']),
 S('It runs back to the sea', 'Water flows downhill in rivers, and some soaks into the ground. It all heads back to the ocean, and the cycle starts again.',
   [E(RIVER, foam, 11, 5.5), E('M250 364 C256 392 248 420 252 450', drop, 3, 3), E('M352 366 C348 394 356 420 350 448', drop, 3, 3.4),
    E('M398 457 C360 450 326 466 290 458 C250 450 210 472 170 460 C150 454 136 460 112 456', foam, 7, 6)], tag='river'),
]

# ---------- neck: breathing, then one swallow ----------
air = circ(6, '#ffffff', '#2563c9', 2.6)
food = '<g transform="scale(1.35)"><path d="M-9 -2 C-8 -9 3 -10 8 -5 C12 0 8 8 0 8 C-7 8 -10 4 -9 -2 Z" fill="#8fd14f" stroke="#ffffff" stroke-width="4.5"/><path d="M-9 -2 C-8 -9 3 -10 8 -5 C12 0 8 8 0 8 C-7 8 -10 4 -9 -2 Z" fill="#8fd14f" stroke="#2f6b12" stroke-width="1.8"/><circle cx="-2" cy="-3" r="2.6" fill="#d4f5a8"/></g>'
AIR = 'M146 118 C170 106 186 92 214 88 C262 80 300 84 318 108 C332 132 336 168 332 200 C328 232 318 254 306 272 C300 292 304 320 305 360 C306 420 310 470 314 524'
neck = [
 S('Breathing', 'Air comes in through your nose, goes past your throat and voice box, and travels down the windpipe to your lungs.',
   [E(AIR, air, 12, 6)], tag='nasal', tagAt=[200,52]),
 S('Chewing', 'Your teeth cut and grind food. Your tongue mixes it with spit and rolls it into a soft ball.',
   [E(ell(236,158,18,7), food, 1, 1.4, fade=0)], tag='tongue'),
 S('Swallowing', 'The soft palate lifts to close the way to your nose. The epiglottis folds over your voice box, so food cannot go down the windpipe.',
   [E('M206 154 C236 146 276 150 306 168 C326 184 332 218 334 252 C336 284 336 310 337 334', food, 1, 3.4, fade=.06)],
   tag='epiglottis', tagAt=[204,286], turn=[dict(part='softpalate', deg=-36, at=[298,130]), dict(part='epiglottis', deg=72, at=[289,270])]),
 S('Down the food pipe', 'Muscles in the food pipe squeeze in a wave and push the food down to your stomach. The flaps open again so you can breathe.',
   [E('M336 328 C338 380 340 450 347 522', food, 2, 3, fade=.08)], tag='esophagus'),
]

# ---------- cell: making a protein ----------
mrna = circ(6, '#ff3d8f', '#ffffff', 2)
prot = circ(6.5, '#ffd23f', '#7a5200', 2)
ves = '<g><circle r="9" fill="#ffe3b0" fill-opacity=".92" stroke="#a96515" stroke-width="1.8"/><circle r="3.6" fill="#ffd23f" stroke="#9a6a00" stroke-width="1.2"/></g>'
cell = [
 S('Instructions leave', 'The nucleus holds DNA. Copies of one instruction, called messenger RNA, slip out through tiny holes in the nucleus.',
   [E('M190 200 C206 170 222 150 236 134', mrna, 4, 3), E('M200 214 C232 204 254 196 272 188', mrna, 4, 3.3), E('M196 232 C228 240 248 248 262 252', mrna, 4, 3.6)], tag='nucleus'),
 S('A protein is built', 'Ribosomes on the rough ER read the message and join small pieces together into a protein.',
   [E(line(x,y,x+1,y-1), prot, 1, 2.2, grow=[.2,1.5], phase=p) for x,y,p in ((214,134,0),(252,150,.3),(274,178,.6),(284,214,.15),(278,252,.75),(238,122,.45))], tag='rough'),
 S('Off to the Golgi', 'The protein is wrapped in a little bubble and carried to the Golgi apparatus.',
   [E('M250 276 C226 316 196 330 164 344 C150 350 140 354 132 362', ves, 4, 5)], tag='golgi'),
 S('Packed and shipped', 'The Golgi finishes the protein, packs it up and sends it to where it is needed, such as outside the cell.',
   [E('M96 396 C80 410 66 424 46 440', ves, 3, 4), E('M68 356 C50 358 36 362 18 366', ves, 3, 4.4), E('M130 402 C120 430 112 450 106 470', ves, 3, 4.8)], tag='membrane'),
]

# ---------- volcano ----------
blob = circ(5.5, '#ffe066', '#ff8a1f', 2)
puff = circ(11, '#bdb8ba', '#8b858b', 1.5)
rockb = '<path d="M-6 -2 L-1 -7 L6 -3 L5 5 L-4 6 Z" fill="#4b332a" stroke="#ff8a1f" stroke-width="1.8"/>'
cooled = circ(5, '#5b4640', '#2a1a15', 1.4)
LAVA = 'M184 162 C172 190 160 210 150 226 C138 246 124 262 112 280 C100 294 90 306 76 318'
volcano = [
 S('Magma rises', 'Melted rock is lighter than the solid rock around it, so it pushes up from the magma chamber through the vents.',
   [E('M202 430 C206 370 198 320 202 260 C206 220 201 190 202 160', blob, 7, 3.4), E('M200 342 C226 318 246 292 284 268', blob, 4, 2.8),
    E(ell(205,438,76,16), blob, 5, 6, fade=0)], tag='chamber'),
 S('Eruption', 'Gas trapped in the magma bursts out. Ash shoots high into the sky and lumps of lava fly through the air.',
   [E('M202 154 C204 110 176 80 146 30', puff, 6, 4, grow=[.4,2.1], wobble=4), E('M202 154 C198 108 232 78 270 26', puff, 6, 4.4, grow=[.4,2.1], wobble=4),
    E('M202 154 C202 112 204 70 204 18', puff, 5, 3.6, grow=[.4,2], wobble=5),
    E('M196 154 Q150 44 92 214', rockb, 2, 2.4, fade=.08), E('M208 154 Q262 40 318 230', rockb, 2, 2.7, fade=.08),
    E('M200 154 Q176 80 134 180', rockb, 2, 2, fade=.08), E('M206 154 Q240 82 280 186', rockb, 2, 2.2, fade=.08)], tag='ash'),
 S('Lava flows', 'Magma that reaches the surface is called lava. It runs downhill, glowing hot.',
   [E(LAVA, blob, 8, 4.5), E('M202 430 C206 370 198 320 202 260 C206 220 201 190 202 160', blob, 4, 4)], tag='lava'),
 S('It cools into rock', 'The lava cools and hardens, adding a new layer. Eruption after eruption, the mountain grows.',
   [E(LAVA, cooled, 6, 10, grow=[.8,1.3])], tag='layers'),
]

# ---------- black hole ----------
gas = lambda col: circ(4.2, col)
photon = circ(4.4, '#ffffff', '#ffd23f', 2.2)
cx, cy = 202, 244
back = [cx, cy, 62]           # gas on the far side passes behind the hole
def orbit(rx, ry, col, n, dur): return E(ell(cx,cy,rx,ry), gas(col), n, dur, fade=0, behind=back)
def spiral(turns, start):
    pts = []
    for i in range(121):
        k = i/120; a = start + turns*2*math.pi*k; r = 184 - 118*k
        pts.append('%.1f %.1f' % (cx + r*math.cos(a), cy + r*.27*math.sin(a)))
    return 'M' + ' L'.join(pts)
hole = [
 S('Gas circles', 'Gas near a black hole races around it in a flat disk. The closer it is, the faster it goes, and the hotter it glows.',
   [orbit(170,45,'#ff7a45',12,9), orbit(132,35,'#ffb52e',11,6), orbit(98,26,'#fff3c4',9,3.6)], tag='disk'),
 S('Spiraling in', 'Rubbing against other gas slows it, so it slides inward. Once it crosses the event horizon, it never comes back.',
   [E(spiral(2.4, a), gas(col), 7, 9, grow=[1.5,.35], behind=back, phase=a/7) for a, col in ((0,'#ffe27a'),(2.1,'#ff9a2a'),(4.2,'#ffffff'))], tag='horizon'),
 S('Jets blast out', 'Some black holes fling particles out near their poles, almost as fast as light. These come from outside the horizon.',
   [E(line(cx+dx*.2,180,cx+dx,14), gas('#cfeeff'), 6, 1.4+i*.2, grow=[.6,1.5]) for i,dx in enumerate((-30,0,30))]
   + [E(line(cx+dx*.2,308,cx+dx,476), gas('#cfeeff'), 6, 1.4+i*.2, grow=[.6,1.5]) for i,dx in enumerate((-30,0,30))], tag='jets'),
 S('Light bends', 'Gravity bends the path of light. Light from the far side of the disk curves up and over, so we can see what is behind.',
   [E('M30 244 C80 236 112 232 118 220 C128 178 160 156 202 154 C246 156 278 178 288 220 C292 234 330 238 374 244', photon, 8, 4),
    E(ell(cx,cy,67,67), photon, 5, 3, fade=0)], tag='light'),
]
ANIM = dict(water=water, neck=neck, cell=cell, volcano=volcano, hole=hole)

# ---------- planets: each moves along its own orbit ----------
def planets():
    def at(r, a): return (r*math.cos(math.radians(a)), r*math.sin(math.radians(a)))
    clones = []
    for name, r, a, dur in (('mercury',128,62,6), ('venus',163,28,8.5), ('earth',205,55,10.5), ('mars',245,25,13),
                            ('jupiter',345,50,22), ('saturn',428,66,29), ('uranus',505,42,38), ('neptune',572,53,46)):
        a0, a1 = -14, 104
        x0, y0 = at(r, a0); x1, y1 = at(r, a1); hx, hy = at(r, a)
        clones.append(dict(part=name, index=0, path='M%.1f %.1f A%g %g 0 0 1 %.1f %.1f' % (x0, y0, r, r, x1, y1), dur=dur*1.4, home=[round(hx,1), round(hy,1)], phase=(a-a0)/(a1-a0)))
    rocks = [E('M%.1f %.1f A%g %g 0 0 1 %.1f %.1f' % (*at(r,0), r, r, *at(r,90)), circ(1.8, '#e3d6bc'), 6, 20 + i*3) for i, r in enumerate((277,286,295))]
    hide = [c['part'] for c in clones]
    return [
     S('Everything orbits', 'The Sun’s gravity keeps the planets moving around it. You see a quarter of each path here. They really go all the way round.', rocks, clone=clones, hide=hide),
     S('Closer means faster', 'Watch Mercury race while Neptune crawls. One lap takes Mercury 88 days and Neptune about 165 years.', rocks, clone=clones, hide=hide),
    ]
ANIM['solar'] = planets()
