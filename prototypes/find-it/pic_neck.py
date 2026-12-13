# The neck drawing again, without names, each part in its own group so it can be tapped.
def g(part, body): return '<g data-part="%s">%s</g>' % (part, body)
def p(d, fill, stroke='none', w=0): return '<path d="%s" fill="%s" stroke="%s" stroke-width="%g"/>' % (d, fill, stroke, w)
def line(d, c, w): return '<path d="%s" fill="none" stroke="%s" stroke-width="%g" pointer-events="none"/>' % (d, c, w)
BONE, EDGE = 'url(#nkbn)', '#8f7232'
SIL = "M236 40 L452 40 C462 100 452 160 440 214 C432 262 436 330 452 392 C466 436 500 462 540 486 L540 520 L180 520 L180 496 C214 478 234 450 236 410 C238 372 232 340 222 306 C214 282 214 256 222 232 C198 236 170 232 160 214 C152 198 160 186 170 180 C160 172 158 162 168 154 C160 146 158 136 166 126 C150 124 140 116 146 106 C162 84 178 66 182 40 Z"
def grad(i, a, b, down=False):
    return '<linearGradient id="%s" x1="0" y1="0" x2="%d" y2="%d"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (i, 0 if down else 1, 1 if down else 0, a, b)
def across(i, x1, x2, a, b):
    return '<linearGradient id="%s" gradientUnits="userSpaceOnUse" x1="%d" y1="0" x2="%d" y2="0"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (i, x1, x2, a, b)
def deco(d, fill='none', stroke='none', w=0, o=1):
    # detail only: never tapped, never outlined
    return '<path d="%s" fill="%s" stroke="%s" stroke-width="%g" opacity="%g" stroke-linecap="round" pointer-events="none"/>' % (d, fill, stroke, w, o)
s = ('<defs>' + grad('nksk', '#fbd8c2', '#eaa98c') + grad('nkbn', '#fdf1ce', '#d9b45f') + grad('nktg', '#f6a0a6', '#d45f6c', True)
     + grad('nkph', '#cb5d69', '#9f3946') + grad('nkms', '#e48d80', '#bb584f') + grad('nkct', '#c2def1', '#7fb0d3')
     + grad('nkth', '#e88fa4', '#b14263', True) + grad('nkds', '#bcd9ee', '#74a3c8', True)
     + across('nkes', 324, 356, '#f3a69c', '#d6746b') + across('nkair', 284, 324, '#eef9fe', '#bcdef0') + across('nkcd', 383, 404, '#fffbd2', '#f0d655')
     + '<clipPath id="nkclip"><path d="%s"/></clipPath></defs>' % SIL)
s += p(SIL, 'url(#nksk)')
s += '<g clip-path="url(#nkclip)" pointer-events="none">' + deco(SIL, stroke='#c2765c', w=18, o=.16) + deco(SIL, stroke='#ffffff', w=6, o=.18) + '</g>'
s += deco(SIL, stroke='#a96d56', w=2.5)
R0 = __import__('random').Random(41)
s += '<g clip-path="url(#nkclip)" pointer-events="none">' + deco(SIL, stroke='#f8dd9e', w=9, o=.5)
s += deco('M170 232 C200 250 232 244 262 262 C282 280 282 330 280 380 L236 420 C240 360 226 300 214 270 Z', '#d98f72', o=.16)
s += deco('M432 60 C452 130 430 220 436 300 C438 380 470 440 540 486 L540 520 L440 520 C430 420 420 300 430 200 Z', '#c97c60', o=.16)
for i in range(300):
    s += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#b4684f" opacity=".14"/>' % (R0.uniform(150, 538), R0.uniform(44, 518), R0.uniform(.7, 1.9))
s += '</g>'
s += deco('M168 126 C156 132 154 146 164 152 C170 156 178 154 181 150 C176 143 176 134 181 129 C178 125 173 123 168 126 Z', '#d86a72', '#a8434f', 1.2)
s += deco('M166 157 C156 160 156 174 166 180 C173 184 181 178 183 173 C176 168 176 162 180 157 C176 154 171 154 166 157 Z', '#d86a72', '#a8434f', 1.2)
s += deco('M163 134 C161 139 162 144 165 147 M161 163 C160 168 162 173 166 176', stroke='#ffc3c3', w=2.4, o=.9)
m = p('M398 100 C440 130 432 190 420 236 C414 300 420 370 450 430 C430 440 404 430 396 400 L388 120 Z', 'url(#nkms)', '#a44a46', 1.5)
for i in range(6):
    m += line('M%g %g C%g %g %g %g %g %g' % (398+i*5,124+i*8,424+i*3,190+i*6,404+i*3,280+i*8,420+i*4,396+i*5), '#b85a53', 1.3)
for i in range(5):
    m += deco('M%g %g C%g %g %g %g %g %g' % (402+i*5,132+i*8,427+i*3,196+i*6,407+i*3,286+i*8,423+i*4,392+i*5), stroke='#f3b1a6', w=1, o=.7)
m += deco('M398 100 C414 112 424 124 428 140 C416 126 404 118 396 114 Z', '#fdeee4', o=.9) + deco('M404 404 C416 424 432 438 450 430 C430 440 410 432 404 404 Z', '#fdeee4', o=.9)
m += deco('M388 120 L396 400 C404 430 430 440 450 430 C428 422 410 404 406 380 L398 130 Z', '#8c302e', o=.3)
s += g('muscles', m)
s += p('M168 156 C200 134 262 130 306 150 L318 178 L286 190 C250 178 210 172 168 168 Z', '#8d3b45')
nc = 'M158 112 C168 102 172 80 196 66 C224 50 288 52 308 78 C318 92 316 106 304 110 C270 98 224 98 184 108 C176 110 166 118 158 112 Z'
n = p(nc, '#c4747d', '#8a3a48', 1.8)
for d, c in (('M196 78 C220 62 262 62 292 80 C268 76 240 76 214 84 C204 88 194 86 196 78 Z', '#f2a9a6'),
             ('M190 92 C214 80 262 78 296 92 C272 90 238 90 208 98 C198 100 188 100 190 92 Z', '#f0a09f'),
             ('M186 103 C210 95 256 91 298 103 C270 101 232 100 202 106 C194 108 186 108 186 103 Z', '#ee9798')):
    n += deco(d, c, '#a85560', 1, 1)
s += g('nasal', n)
s += g('palate', p('M180 120 C220 108 268 110 304 128 L306 146 C262 130 216 130 180 142 Z', BONE, '#a98a48', 1.5) + deco('M190 120 C224 112 266 114 298 129', stroke='#ffffff', w=3, o=.55))
s += g('tongue', p('M180 168 C204 148 262 142 292 168 C310 186 312 212 300 232 C276 238 244 226 214 206 C194 192 180 182 180 168 Z', 'url(#nktg)', '#a9434f', 2) + deco('M192 166 C214 151 262 148 288 172', stroke='#ffffff', w=4, o=.35) + line('M196 170 C226 160 262 162 286 186 M214 188 C240 184 264 194 286 214', '#c85f69', 1.3))
s += '<g pointer-events="none">' + deco('M188 204 C204 218 232 232 262 232 C284 232 296 224 302 214 C292 240 262 252 232 246 C214 242 198 228 188 204 Z', '#d98079', '#a44a46', 1.2, .9)
for ex, ey in ((206,238),(222,242),(240,243),(258,240),(276,234),(292,226)):
    s += deco('M196 210 Q%g %g %g %g' % ((196+ex)/2+6, (210+ey)/2, ex, ey), stroke='#f4b3a6', w=1.4, o=.85)
for ex, ey in ((196,172),(214,164),(236,162),(260,168),(280,182),(292,204)):
    s += deco('M192 204 Q%g %g %g %g' % ((192+ex)/2, (204+ey)/2+8, ex, ey), stroke='#c75763', w=1.2, o=.45)
s += '</g>'
s += g('jaw', p('M170 196 C180 190 192 196 198 208 C206 220 224 230 240 232 L236 242 C206 242 180 232 168 214 Z', BONE, '#a98a48', 1.5))
s += deco('M176 139 C182 132 192 133 192 139 C189 136 180 136 176 139 Z M176 193 C180 200 192 200 195 193 C190 196 182 196 176 193 Z', '#d9717c', '#a8434f', 1)
s += g('teeth', p('M179 139 C184 137 189 139 189 143 L186 160 C185 164 181 163 181 159 Z', '#fffdf6', '#9c8f6a', 1.3) + p('M181 193 L180 172 C182 168 187 168 188 172 L190 192 Z', '#fffdf6', '#9c8f6a', 1.3))
s += g('pharynx', p('M296 104 C326 100 346 118 346 150 L346 330 L326 330 L322 270 C318 252 310 244 312 226 C320 204 316 176 302 160 C292 146 288 120 296 104 Z', 'url(#nkph)', '#7f2f3b', 2) + deco('M303 112 C322 112 336 128 338 150 L340 316', stroke='#ffffff', w=3, o=.22))
s += g('softpalate', p('M298 127 C314 128 324 140 325 156 C326 169 320 178 315 171 C316 160 310 149 296 146 Z', 'url(#nktg)', '#a9434f', 1.8))
s += g('esophagus', p('M326 324 L346 324 C348 390 350 450 356 520 L330 520 C326 450 324 390 326 324 Z', 'url(#nkes)', '#a44a46', 2) + line('M338 330 C338 400 340 460 344 516', '#a44a46', 2))
# the airway is two parts: voice box on top, windpipe below. One outline over both.
s += g('larynx', p('M312 250 C300 262 288 278 286 296 L290 356 L290.3 362 L320 362 C320 351 320.5 340 322 330 C326 300 322 270 312 250 Z', 'url(#nkair)'))
s += g('trachea', p('M290.2 360.5 L290.3 362 C292.5 425 296 472 300 520 L326 520 C322.5 460 319 405 320 362 L320 360.5 Z', 'url(#nkair)'))
s += line('M312 250 C300 262 288 278 286 296 L290 356 C292 420 296 470 300 520 M326 520 C322 450 318 390 322 330 C326 300 322 270 312 250', '#4f86a8', 2)
r = ''
for y in range(368, 512, 19):
    r += '<rect x="%g" y="%g" width="13" height="11" rx="5" fill="url(#nkct)" stroke="#4f86a8" stroke-width="1.5"/>' % (281+(y-368)*0.055, y)
    r += deco('M%g %g h5' % (284.5+(y-368)*0.055, y+3.5), stroke='#ffffff', w=2, o=.8)
s += g('trachea', r)
s += g('larynx', p('M282 264 C262 280 256 300 264 316 C268 328 276 336 290 338 L292 322 C280 316 276 306 278 296 C280 284 284 276 292 270 Z', 'url(#nkct)', '#3f7596', 2)
     + p('M272 344 C282 340 292 342 294 350 L292 360 C284 362 276 360 272 356 Z', 'url(#nkct)', '#3f7596', 2)
     + p('M318 324 C328 328 330 344 326 358 L318 356 Z', 'url(#nkct)', '#3f7596', 2))
s += g('vocal', p('M281 302 C294 298 308 300 321 306 C308 312 294 311 281 308 Z', '#fff7ef', '#a96d56', 1.8))
s += g('epiglottis', p('M284 272 C284 250 296 230 314 220 C320 224 316 230 310 236 C300 246 294 258 292 274 Z', '#f4d58a', '#9c7a2c', 2))
s += g('hyoid', p('M252 248 C262 242 278 244 284 252 C280 260 266 260 256 258 C250 256 248 252 252 248 Z', BONE, EDGE, 2))
s += g('thyroid', p('M268 360 C282 354 292 366 290 386 C288 402 278 412 268 406 C258 398 256 372 268 360 Z', 'url(#nkth)', '#8c2f4e', 2) + ''.join('<circle cx="%d" cy="%d" r="%g" fill="#fbd3dd" opacity=".6" pointer-events="none"/>' % c for c in ((271,372,3),(281,381,2.4),(272,392,3.4),(279,401,2))))
v = p('M398 92 C376 90 364 96 362 106 L376 108 C382 102 390 100 398 102 Z', BONE, EDGE, 1.5)
v += '<ellipse cx="354" cy="104" rx="8" ry="11" fill="url(#nkbn)" stroke="#8f7232" stroke-width="1.8"/>'
v += p('M364 96 C372 94 376 102 376 112 L382 124 L382 150 C382 156 378 158 372 158 L358 158 C352 156 352 150 352 144 L352 128 C354 120 362 118 364 114 Z', BONE, EDGE, 1.8)
def body(x, y, w, h):
    d = ('M%g %g C%g %g %g %g %g %g L%g %g C%g %g %g %g %g %g L%g %g C%g %g %g %g %g %g L%g %g C%g %g %g %g %g %g Z' % (
        x+2,y, x+w*.4,y+3, x+w*.6,y+3, x+w-2,y,  x+w,y+4, x+w-5,y+h*.35, x+w-5,y+h*.65, x+w,y+h-4,
        x+w-2,y+h, x+w*.6,y+h-3, x+w*.4,y+h-3, x+2,y+h,  x,y+h-4, x+5,y+h*.65, x+5,y+h*.35, x,y+4))
    o = p(d, BONE, EDGE, 1.8)
    o += '<rect x="%g" y="%g" width="%g" height="%g" rx="6" fill="#fff8e2" opacity=".55" pointer-events="none"/>' % (x+8, y+7, w-16, h-14)
    import random
    r = random.Random(int(y))
    for i in range(16):
        o += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#c9a04c" opacity=".45" pointer-events="none"/>' % (r.uniform(x+8, x+w-8), r.uniform(y+6, y+h-6), r.uniform(.6, 1.3))
    return o
def vert(y, h):
    return body(352, y, 31, h) + p('M398 %g C412 %g 428 %g 438 %g C430 %g 414 %g 398 %g Z' % (y+6,y+8,y+16,y+28,y+28,y+22,y+18), BONE, EDGE, 1.5)
def disc(y):
    return ('<ellipse cx="367.5" cy="%g" rx="15" ry="4.8" fill="url(#nkds)" stroke="#3f7596" stroke-width="1.3"/>' % (y+4.5)
            + '<ellipse cx="368" cy="%g" rx="6" ry="2.2" fill="#e4f2fb" pointer-events="none"/>' % (y+4.5))
y = 167; d = ''
for k in range(5):
    d += disc(y-9); v += vert(y, 36); y += 45
d += disc(383) + disc(427)
t = body(352, 392, 31, 34) + body(353, 436, 31, 34)
s += g('vertebrae', v) + g('thoracic', t) + g('disc', d)
s += g('cord', p('M384 40 C386 100 384 200 385 300 C386 380 388 450 392 520 L404 520 C400 450 398 380 397 300 C396 200 398 100 400 40 Z', 'url(#nkcd)', '#b59a1e', 1.8) + deco('M391 46 C393 106 391 204 392 300 C393 380 395 450 398 514', stroke='#c9a92a', w=1.4, o=.8))

s += deco('M294 366 C296 420 299 470 303 518 M321 366 C319 408 320 462 323 518', stroke='#f0a3a6', w=2.6, o=.85)
s += deco('M283 270 C268 283 262 298 266 312 M276 347 C282 345 288 346 291 349', stroke='#ffffff', w=2.6, o=.7)
s += deco('M312 256 C318 268 320 284 318 296', stroke='#ffffff', w=2, o=.8)
PARTS = [
 ('trachea','trachea','windpipe','The tube that carries air down to your lungs. Rings of cartilage help hold it open.'),
 ('esophagus','esophagus','food pipe','A muscle tube that squeezes food and drink down to your stomach.'),
 ('larynx','larynx','voice box','It holds your vocal cords and sits at the top of your windpipe.'),
 ('vocal','vocal cord','','Folds of tissue that vibrate when air passes between them. That makes your voice.'),
 ('epiglottis','epiglottis','','A flap that helps cover your voice box when you swallow, so food goes into the food pipe.'),
 ('pharynx','pharynx','throat','The passage behind your nose and mouth. Air and food both travel through it.'),
 ('thyroid','thyroid gland','','It makes hormones that help control how fast your body uses energy.'),
 ('hyoid','hyoid bone','','A small U-shaped bone, cut through here. It helps hold up your tongue and touches no other bone.'),
 ('cord','spinal cord','','A thick bundle of nerves that carries messages between your brain and your body.'),
 ('vertebrae','cervical vertebrae','neck bones','Seven bones that hold up your head and protect your spinal cord.'),
 ('nasal','nasal cavity','','The space behind your nose. It warms, moistens and filters the air you breathe.'),
 ('softpalate','soft palate','','The soft back of the roof of your mouth. It lifts when you swallow so food stays out of your nose.'),
 ('palate','hard palate','','The bony roof of your mouth. It separates your mouth from your nose.'),
 ('tongue','tongue','','A group of muscles that moves food, helps you swallow and shapes your words.'),
 ('jaw','lower jaw bone','','It holds your lower teeth and moves so you can chew and talk.'),
 ('teeth','teeth','','They bite and chew food, the first step of digestion.'),
 ('disc','disc','','A soft cushion between two spine bones. It soaks up bumps and lets your neck bend.'),
 ('muscles','neck muscles','','They hold your head up and help you turn and tip it.'),
 ('thoracic','thoracic vertebrae','upper back bones','The top of your upper back. Your ribs join onto these bones.')]
PIC = dict(id='neck', title='The neck', vb=[140, 36, 404, 488], art=s, parts=PARTS,
  ask=['trachea','esophagus','larynx','vocal','epiglottis','pharynx','thyroid','hyoid','cord','vertebrae','nasal','softpalate'],
  small=['vocal','hyoid','epiglottis','thyroid','cord','disc','teeth','softpalate','thoracic','jaw','palate','vertebrae','muscles','esophagus','trachea','pharynx','larynx'],
  accepts={'larynx': {'vocal': 'Yes. The vocal cords sit inside the voice box.'}},
  veil='<path d="%s" fill="#f7f9fe" fill-opacity=".72"/>' % SIL,
  note='A neck cut down the middle, seen from the side, with the face on the left.')
PIC.update(at={}, multi=['disc','teeth'])
