# Small helpers shared by the drawings. Parts are <g data-part>; detail never takes a tap.
import math, random
def g(part, body): return '<g data-part="%s">%s</g>' % (part, body)
def p(d, fill, stroke='none', w=0, extra=''): return '<path d="%s" fill="%s" stroke="%s" stroke-width="%g" stroke-linejoin="round" %s/>' % (d, fill, stroke, w, extra)
def c(x, y, r, fill, stroke='none', w=0, extra=''): return '<circle cx="%.1f" cy="%.1f" r="%g" fill="%s" stroke="%s" stroke-width="%g" %s/>' % (x, y, r, fill, stroke, w, extra)
def e(x, y, rx, ry, fill, stroke='none', w=0, rot=0, extra=''): return '<ellipse cx="%.1f" cy="%.1f" rx="%g" ry="%g" fill="%s" stroke="%s" stroke-width="%g" transform="rotate(%g %.1f %.1f)" %s/>' % (x, y, rx, ry, fill, stroke, w, rot, x, y, extra)
NO = 'pointer-events="none"'
def dp(d, fill='none', stroke='none', w=0, o=1): return p(d, fill, stroke, w, 'opacity="%g" stroke-linecap="round" pointer-events="none"' % o)
def dc(x, y, r, fill, o=1): return c(x, y, r, fill, extra='opacity="%g" pointer-events="none"' % o)
def hit(x, y, r): return c(x, y, r, '#000', extra='fill-opacity="0" data-skip="1"')
def stops(s): return ''.join('<stop offset="%g" stop-color="%s" stop-opacity="%g"/>' % (a[0], a[1], a[2] if len(a) > 2 else 1) for a in s)
def radial(i, s, cx=.38, cy=.32, r=.75): return '<radialGradient id="%s" cx="%g" cy="%g" r="%g">%s</radialGradient>' % (i, cx, cy, r, stops(s))
def linear(i, s, x2=0, y2=1): return '<linearGradient id="%s" x1="0" y1="0" x2="%g" y2="%g">%s</linearGradient>' % (i, x2, y2, stops(s))
def smooth(pts):
    # a closed curve through the points (Catmull-Rom)
    n = len(pts); d = 'M%.1f %.1f' % pts[0]
    for i in range(n):
        a, b, cc, dd = pts[i-1], pts[i], pts[(i+1) % n], pts[(i+2) % n]
        d += ' C%.1f %.1f %.1f %.1f %.1f %.1f' % (b[0]+(cc[0]-a[0])/6, b[1]+(cc[1]-a[1])/6, cc[0]-(dd[0]-b[0])/6, cc[1]-(dd[1]-b[1])/6, cc[0], cc[1])
    return d + ' Z'
def band(cx, cy, r, w, a0, a1, wave=0, n=3, steps=14):
    # a curved ribbon (part of a ring) with rounded ends, optionally wavy
    def pt(rr, a): return (cx + rr*math.cos(math.radians(a)), cy + rr*math.sin(math.radians(a)))
    mid = [(a0 + (a1-a0)*i/steps) for i in range(steps+1)]
    rad = [r + wave*math.sin(i/steps*math.pi*n) for i in range(steps+1)]
    out = [pt(rad[i]+w/2, mid[i]) for i in range(steps+1)]
    back = [pt(rad[i]-w/2, mid[i]) for i in range(steps, -1, -1)]
    d = 'M%.1f %.1f ' % out[0] + ' '.join('L%.1f %.1f' % q for q in out[1:])
    d += ' A%g %g 0 0 1 %.1f %.1f ' % (w/2, w/2, back[0][0], back[0][1]) + ' '.join('L%.1f %.1f' % q for q in back[1:])
    return d + ' A%g %g 0 0 1 %.1f %.1f Z' % (w/2, w/2, out[0][0], out[0][1])
def pts(q, close=True): return 'M' + ' L'.join('%.1f %.1f' % a for a in q) + (' Z' if close else '')
def dg(body, extra=''): return '<g pointer-events="none" %s>%s</g>' % (extra, body)          # detail, never tapped
def clip(i, body): return '<clipPath id="%s">%s</clipPath>' % (i, body)
def clipped(i, body): return dg(body, 'clip-path="url(#%s)"' % i)
def sample(q, step=1/12.):
    # points along the closed curve smooth(q) draws
    n = len(q); out = []
    for i in range(n):
        a, b, cc, dd = q[i-1], q[i], q[(i+1) % n], q[(i+2) % n]
        p1 = (b[0]+(cc[0]-a[0])/6, b[1]+(cc[1]-a[1])/6); p2 = (cc[0]-(dd[0]-b[0])/6, cc[1]-(dd[1]-b[1])/6)
        t = 0.0
        while t < .999:
            u = 1-t
            out.append(tuple(u*u*u*b[k] + 3*u*u*t*p1[k] + 3*u*t*t*p2[k] + t*t*t*cc[k] for k in (0, 1)))
            t += step
    return out
def spaced(q, gap):
    # evenly spaced points along that curve
    s = sample(q, 1/60.); out = [s[0]]; run = 0
    for a, b in zip(s, s[1:]):
        run += math.hypot(b[0]-a[0], b[1]-a[1])
        if run >= gap: out.append(b); run = 0
    return out
