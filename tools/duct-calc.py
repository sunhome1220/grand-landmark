import math,json
S=.0098
# path from unit to each outlet: list of points, diameters per segment, and fittings
old={'L':[(786,251),(790,263),(790,330),(790,560),(690,560)],
     'K':[(786,251),(790,263),(790,330),(790,470),(812,470),(950,470)],
     'M':[(786,251),(790,263),(790,330),(790,560),(790,688),(520,688),(372,688),(372,560)],
     'S':[(786,251),(790,263),(790,330),(790,560),(790,688),(790,772),(520,772),(400,772),(400,800)]}
new={'L':[(786,251),(790,263),(790,520),(790,560),(690,560)],
     'K':[(786,251),(790,263),(790,470),(812,470),(950,470)],
     'M':[(786,251),(790,263),(790,470),(790,520),(540,520),(520,520),(372,520),(372,560)],
     'S':[(786,251),(790,263),(790,470),(790,520),(540,520),(540,800),(520,800),(400,800)]}
share={'M':.34,'K':.22,'S':.20,'L':.24}
def run(P,q0):
    # segment flow = sum of outlets whose path contains that segment
    seg={}
    for o,p in P.items():
        for a,b in zip(p,p[1:]):
            if a==b: continue
            seg.setdefault((a,b),set()).add(o)
    out={}
    for o,p in P.items():
        L=0;dp=0;elb=0;tees=0
        pts=[x for i,x in enumerate(p) if i==0 or x!=p[i-1]]
        for i,(a,b) in enumerate(zip(pts,pts[1:])):
            l=math.dist(a,b)*S;L+=l
            os=seg[(a,b)];q=sum(share[x] for x in os)*q0/3600
            D=.15 if len(os)>1 else .10
            v=q/(math.pi*D*D/4);pd=1.2*v*v/2
            dp+=.02*l/D*pd
            if i>0:
                pa,pb=pts[i-1],a
                d1=(a[0]-pa[0],a[1]-pa[1]);d2=(b[0]-a[0],b[1]-a[1])
                turn=abs(d1[0]*d2[1]-d1[1]*d2[0])>1e-6 and min(map(abs,d1+d2))<1e-6 or (d1[0]*d2[1]-d1[1]*d2[0])!=0
                prev=seg[(pa,a)]
                branch=len(prev)>len(os)
                if branch and turn: dp+=1.0*pd;tees+=1
                elif branch: dp+=.2*pd;tees+=1
                elif turn: dp+=.3*pd;elb+=1
        out[o]=dict(L=round(L,2),elb=elb,tees=tees,dp=round(dp,1))
    tot=sum(math.dist(a,b)*S*1 for a,b in seg)
    return out,round(tot,2)
for nm,P in [('old',old),('new',new)]:
    for q0 in (300,400):
        print(nm,q0,run(P,q0))
