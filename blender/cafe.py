from prim import *
import json
pi=math.pi; H=3.8
RUST=hexc('b5573a');OCH=hexc('d59b45');GRN=hexc('2c5a49');CRM=hexc('efe2c8');SAGE=hexc('8fa383');TERR=hexc('bb6644');INK=hexc('25201c');WHT=hexc('f3ece0');BRS=hexc('c99a4e');COF=hexc('3a1d0f');BLSH=hexc('dba489')
TABLES=[]
def table(id,name,seats,x,y,z,r,why,sx=None,sy=None): TABLES.append(dict(id=id,name=name,seats=seats,p=[x,y,z],r=r,sx=sx,sy=sy,why=why))
# ---------- shell
box('A','floor',0,13,0,10,-.2,0,skip='-x +x -y +y -z')if 0 else None
def floor(mat,x0,x1,y0,y1,z=0): quad('A',mat,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],uv=[(x/MATS[mat][1][0],y/MATS[mat][1][0]) for x,y in((x0,y0),(x1,y0),(x1,y1),(x0,y1))])
cx0,cx1,cy0,cy1=9.2,13,3.4,7.6
px0,px1,py0,py1=3.5,7.5,3.95,6.45   # patterned rug tiles
floor('floor',0,px0,0,10); floor('floor',px1,cx0,0,10); floor('floor',px0,px1,0,py0); floor('floor',px0,px1,py1,10)
floor('floor',cx0,11.0,0,cy0); floor('floor',cx0,13,cy1,10); floor('patt',px0,px1,py0,py1); floor('patt',11.0,13,0,3.25); floor('floor',11.0,13,3.25,cy0)
floor('stone',cx0,13,cy0,cy1)
for a in((px0-.05,px1+.05,py0-.05,py0),(px0-.05,px1+.05,py1,py1+.05),(px0-.05,px0,py0,py1),(px1,px1+.05,py0,py1),(10.95,11.0,0,3.25),(11,13,3.25,3.3)): box('A','plain',*a,-.01,.004,tint=GRN,skip='-z')
WIN=[4.5,6.8,9.45]; WW=[1.75,1.75,2.0]
ops=[arch_pts(1.9,1.5,0,2.0)]+[arch_pts(c,w,.62 if i<2 else 1.12,2.05) for i,(c,w) in enumerate(zip(WIN,WW))]
wall('A','clay','y',0,.32,0,13,H,ops,inner=1,rev='plaster')
wall('A','plaster','x',0,.3,0,10,H,[],inner=1)
# north wall with arched book recess left plain
wall('A','plaster','y',10,.3,0,13,H,[],inner=-1)
wall('A','clay','x',13,.3,0,3.4,H,[],inner=-1); wall('A','plaster','x',13,.3,3.4,10,H,[],inner=-1)
# court colonnade
wall('A','plaster','x',9.05,-.3,cy0-.3,cy1,H,[arch_pts(c,1.16,0,2.05) for c in(4.12,5.5,6.88)],inner=-1,both=True) if 0 else None
def slab(axis,p0,p1,a0,a1,opens,mat='clay'):
    wall('A',mat,axis,p0,p1-p0,a0,a1,H,opens,inner=-1,both=True,rev='plaster')
slab('x',9.05,9.35,3.25,7.75,[arch_pts(c,1.16,0,2.05) for c in(4.12,5.5,6.88)])
slab('y',3.1,3.4,9.35,13,[arch_pts(c,1.3,0,2.0) for c in(10.3,12.05)])
box('A','clay',9.05,9.35,3.1,3.25,0,H,skip='-z +z'); 
# jaali screen north of court (y 7.6-7.75)
jy=7.68
box('A','clay',9.35,13,7.6,7.76,0,.75,skip='-z'); box('A','clay',9.35,13,7.6,7.76,2.95,H,skip='+z'); box('A','clay',9.35,9.6,7.6,7.76,.75,2.95,skip='-z +z'); box('A','clay',12.75,13,7.6,7.76,.75,2.95,skip='-z +z')
u=.21
for i in range(15):
    for j in range(int(2.2/u)+0):
        x=9.6+u*(i+.5);z=.75+u*(j+.5)
        if (i+j)%2==0: box('V','plain',-u/2,u/2,-.05,.05,-.022,.022,tint=TERR,M=T(x,jy,z,ry=pi/4,s=1.46)); 
        else: box('V','plain',-u/2,u/2,-.05,.05,-.022,.022,tint=TERR,M=T(x,jy,z,ry=-pi/4,s=1.46))
# ceiling
for (x0,x1,y0,y1) in((0,9.05,0,10),(9.05,13,0,3.1),(9.05,13,7.76,10)):
    box('A','plaster',x0,x1,y0,y1,H,H+.2,skip='-x +x -y +y +z'); quad('X','plaster',[(x0,y0,H+.2),(x1,y0,H+.2),(x1,y1,H+.2),(x0,y1,H+.2)])
for y in np.arange(.75,10,1.25): box('F','wood_dark',0,9.05,y-.06,y+.06,H-.2,H,skip='+z -x +x')
for y in(.75,2.0): box('F','wood_dark',9.05,13,y-.06,y+.06,H-.2,H,skip='+z -x +x')
box('F','wood_dark',9.35,13,8.9,9.02,H-.2,H,skip='+z')
for x in np.arange(9.9,13,.75): box('F','wood',x-.045,x+.045,3.4,7.6,H-.16,H,skip='')
# skirting
for a in((0,.02,0,10),(0,13,9.98,10)): box('F','wood_dark',*a,0,.1,skip='-z')
# window frames and mullions
for c,w,s in zip(WIN,WW,(.62,.62,1.12)):
    pts=arch_pts(c,w-.05,s+.03,2.05,16); tube('V','plain',[(a,-.17,z) for a,z in pts]+[(c-w/2+.025,-.17,s+.03)],.032,4,tint=hexc('5a3a22'))
    r=w/2-.025
    box('V','plain',c-.018,c+.018,-.19,-.15,s,2.05+r,tint=hexc('5a3a22')); box('V','plain',c-r,c+r,-.19,-.15,2.03,2.07,tint=hexc('5a3a22'))
    for k in(-.5,.5): box('V','plain',c+k*r-.012,c+k*r+.012,-.185,-.155,s,2.05,tint=hexc('5a3a22'))
    box('F','wood',c-w/2,c+w/2,-.3,.03,s-.04,s+.001,r=.008)
# outside
quad('S','street',[(-9,-8,-3.4),(22,-8,-3.4),(22,-8,6.3),(-9,-8,6.3)])
quad('X','plain',[(-9,-8,-.05),(22,-8,-.05),(22,-.3,-.05),(-9,-.3,-.05)],tint=hexc('343c26'))
for i in range(150):
    x=R(3.3,10.8); leafblade('V',(x,-.62+R(-.12,.12),.25),R(0,6.28),R(.8,1.5),R(.35,.8),R(.03,.06),[GRN,SAGE,hexc('3f7550')][i%3],1.3,4)
box('V','plain',3.2,10.9,-.85,-.4,0,.32,tint=TERR)
# ---------- furniture prims
def chair(x,y,rz,col=OCH,wood=hexc('6b4024')):
    M=T(x,y,0,rz)  # faces +y (back at -y)
    lathe('V','plain',[(.0,.425),(.195,.425),(.205,.44),(.2,.455),(.17,.458)],18,wood,M,cap=False); disc('V','cane',.175,.459,3,18,M=M)
    for sx,sy in((-1,1),(1,1),(-1,-1),(1,-1)): tube('V','plain',[(sx*.13,sy*.13,.43),(sx*.165,sy*.17,.2),(sx*.19,sy*.2,0)],.016,6,wood,M,r2=.012)
    pts=[(.17*math.cos(t)*1.12,-.17-.05*math.sin(t),.44+.40*math.sin(t)**.62) for t in np.linspace(0,pi,17)]
    tube('V','plain',pts,.014,6,wood,M)
    pin=[(.115*math.cos(t),-.175-.045*max(0,math.sin(t))-.01,.62+.145*math.sin(t)) for t in np.linspace(0,2*pi,21)[:-1]]
    tube('V','plain',pin,.008,5,wood,M,closed=True)
    emit('V','cane',[(0,-.2,.62)]+pin,[(0,i+1,(i+1)%20+1) for i in range(20)],M=M)
    lathe('V','plain',[(.155,.22),(.16,.225),(.155,.23)],14,wood,M,cap=False)
def stool(x,y):
    M=T(x,y,0); w=hexc('6b4024')
    lathe('V','fabric',[(.0,.66),(.17,.66),(.185,.68),(.18,.71),(.12,.725),(0,.727)],18,RUST,M,cap=False)
    for a in(.785,2.356,3.927,5.498): tube('V','plain',[(.12*math.cos(a),.12*math.sin(a),.66),(.2*math.cos(a),.2*math.sin(a),0)],.015,6,w,M)
    tube('V','brass',[(.165*math.cos(t),.165*math.sin(t),.25) for t in np.linspace(0,2*pi,17)[:-1]],.008,5,BRS,M,closed=True)
def soft(grp,mat,sx,sy,sz,r,tint,M,n=4): V,F=rbox(sx,sy,sz,r,n); emit(grp,mat,V,F,tint,M,smooth=True)
def armchair(x,y,rz,col=GRN):
    M=T(x,y,0,rz); S=lambda a,b,c,**k:M@T(a,b,c,**k)
    soft('V','fabric',.72,.68,.2,.06,col,S(0,0,.25)); soft('V','fabric',.5,.52,.15,.06,col,S(0,.06,.42),5)
    soft('V','fabric',.72,.17,.62,.075,col,S(0,-.3,.5,rx=.16),5)
    for s in(-1,1): soft('V','fabric',.13,.64,.34,.06,col,S(s*.32,.0,.42),5); 
    for a,b in((-1,-1),(1,-1),(-1,1),(1,1)): tube('V','plain',[(a*.29,b*.26,.17),(a*.32,b*.3,0)],.018,6,hexc('6b4024'),M,r2=.012)
    soft('V','fabric',.36,.12,.32,.055,OCH if R(0,1)>.4 else BLSH,S(R(-.05,.05),-.14,.62,rx=.32),4)
def rtable(x,y,r,h=.74,mat='wood',foot='plain'):
    M=T(x,y,0); lathe('F',mat,[(0,h-.035),(r-.02,h-.035),(r,h-.022),(r,h-.008),(r-.008,h),(0,h)],40,M=M,cap=False)
    lathe('V','plain',[(.21*r/.35,0),(.21*r/.35,.012),(.05,.035),(.028,.08),(.026,h-.12),(.05,h-.06),(.12,h-.036)],18,INK,M)
def cup(x,y,z,col=WHT,cof=True,s=1):
    M=T(x,y,z,R(0,6.28),s)
    lathe('V','gloss',[(.02,0),(.045,.004),(.072,.014),(.074,.017),(.045,.009),(0,.008)],16,col,M,cap=False)
    lathe('V','gloss',[(.022,.01),(.036,.03),(.041,.062),(.038,.062),(.034,.032),(.0,.03)],16,col,M,cap=False)
    if cof: disc('V','plain',.0375,.055,2,14,COF if R(0,1)<.6 else hexc('b98253'),M)
    tube('V','gloss',[(.04,0,.052),(.062,0,.048),(.06,0,.028),(.036,0,.024)],.0045,5,col,M)
def tumbler(x,y,z):
    M=T(x,y,z); lathe('V','brass',[(.0,.004),(.034,.004),(.042,.03),(.05,.032),(.048,.028),(.036,0)],16,BRS,M,cap=False)
    lathe('V','brass',[(.022,.012),(.026,.05),(.031,.098),(.036,.102),(.028,.096),(.024,.06),(0,.06)],16,BRS,M,cap=False); disc('V','plain',.029,.092,2,14,hexc('a06a3c'),M)
def plate(x,y,z,food):
    M=T(x,y,z,R(0,6.28)); lathe('V','gloss',[(.05,0),(.09,.008),(.11,.018),(.108,.02),(.08,.011),(0,.009)],22,WHT,M,cap=False)
    if food==0:
        for i in range(3): soft('V','plain',.085,.085,.022,.008,[hexc('d8a25a'),hexc('c98a42'),hexc('e0b070')][i],M@T(R(-.01,.01),R(-.01,.01),.022+i*.022,rz=.3*i),2)
        for i in range(5): lathe('V','gloss',[(0,-.009),(.008,-.004),(.009,.003),(0,.01)],8,[RUST,hexc('7a1f2b')][i%2],M@T(R(-.03,.03),R(-.03,.03),.092),cap=False)
    elif food==1: 
        V=[(0,0,.01),(.1,-.035,.01),(.1,.035,.01),(0,0,.07),(.1,-.035,.07),(.1,.035,.07)]; emit('V','plain',V,[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],hexc('f0dfbd'),M@T(-.05,0,0)); box('V','plain',-.05,.05,-.02,.02,.071,.076,tint=hexc('7a4a28'),M=M)
    else:
        tube('V','plain',[(.055*math.cos(t),.055*math.sin(t)-.02,.03) for t in np.linspace(.2,2.94,12)],.021,8,hexc('c4813d'),M)
def pot(x,y,r,h,col=TERR,z=0): 
    lathe('V','plain',[(r*.62,0),(r*.72,h*.1),(r*.95,h*.82),(r*1.06,h*.84),(r*1.06,h),(r*.92,h),(r*.9,h*.9),(0,h*.9)],20,col,T(x,y,z),cap=False); return h*.9+z
def banana(x,y,r=.2,h=.36,n=9,L=1.0,col=TERR,z=0):
    b=pot(x,y,r,h,col,z)
    for i in range(n):
        a=i*2.4+R(-.2,.2); e=R(1.0,1.45); st=L*R(.35,.7); p1=(x+.05*math.cos(a)+st*math.cos(e)*math.cos(a)*.6,y+.05*math.sin(a)+st*math.cos(e)*math.sin(a)*.6,b+st*math.sin(e))
        tube('V','plain',[(x+.03*math.cos(a),y+.03*math.sin(a),b-.02),p1],.012,5,hexc('6d8a4a')); leafblade('V',p1,a,e-.15,L*R(.6,.9),L*R(.11,.16),[hexc('2f6a43'),hexc('4a8450'),hexc('1f5039'),hexc('6b9a55')][i%4],R(1.2,2.1),8)
def snake(x,y,r=.14,h=.28,col=CRM,z=0):
    b=pot(x,y,r,h,col,z)
    for i in range(12): a=i*2.4; leafblade('V',(x+.05*math.cos(a),y+.05*math.sin(a),b),a,R(1.35,1.55),R(.35,.7),.028,[hexc('4c7a4c'),hexc('8aa35a'),hexc('2f5a40')][i%3],R(0,.25),5,.5)
def trail(x,y,z,n=7,L=.9,col=TERR,wallside=None,potit=True):
    if potit: pot(x,y,.09,.13,col,z); z+=.11
    for i in range(n):
        a=R(0,6.28) if wallside is None else wallside+R(-.9,.9); l=L*R(.4,1); q=np.array([x,y,z]); d=np.array([math.cos(a)*.1,math.sin(a)*.1,.03]); k=int(l/.06)
        for j in range(k):
            q=q+d*(1 if j<2 else .06)+np.array([R(-.008,.008),R(-.008,.008),-.06 if j>=2 else -.01]); leafblade('V',q,R(0,6.28),R(-.6,.3),R(.05,.085),R(.02,.03),[hexc('4f8a4a'),hexc('79a552'),hexc('35683f')][(i+j)%3],.8,2,.15)
PAL=[hexc(h) for h in('8c3f2b','2c5a49','d2a354','1f2f3a','e6d5b2','6e3b3a','5d7257','b0643f','3b2a24','c6b28c','7d8f8a','a33b2c')]
def books(x0,x1,z,y,depth,M=None,dens=1.0):
    x=x0
    while x<x1-.03:
        if R(0,1)>dens: x+=R(.08,.25); continue
        w=R(.022,.052); h=R(.19,.285); d=R(.15,.2); col=PAL[int(R(0,len(PAL)))]; 
        if x+w>x1: break
        box('V','plain',x,x+w-.002,y-d,y,z,z+h,tint=col,skip='-z +y',M=M)
        if R(0,1)<.5: 
            for q in(.18,.82): box('V','brass',x+.0,x+w-.002,y-d-.0008,y-d+.001,z+h*q,z+h*q+.006,tint=BRS,skip='-z +z +y -x +x',M=M)
        x+=w
# ---------- window bench
box('F','wood',3.4,7.95,0,.5,.05,.42,r=.012); 
for i in range(3): box('F','fabric',3.42+i*1.51,3.42+i*1.51+1.49,.0,.5,.42,.5,tint=RUST,r=.03)
for i,(x,c) in enumerate(((3.65,OCH),(4.0,CRM),(5.1,GRN),(5.45,OCH),(6.1,CRM),(7.3,GRN),(7.65,BLSH))): soft('V','fabric',.36,.12,.34,.055,c,T(x,.1,.66,rz=R(-.2,.2),rx=-.25),4)
for i,x in enumerate((4.2,5.68,7.15)):
    rtable(x,.98,.33); chair(x,1.58,pi+R(-.1,.1)); table(f'W{i+1}','Window seat',2,x,.98,.74,.33,'Morning light and street view. Bengaluru lists praise natural light again and again.')
cup(4.1,.95,.74);plate(4.32,1.05,.74,2);tumbler(5.6,.95,.74);cup(5.8,1.05,.74,CRM);plate(7.1,.9,.74,1);cup(7.3,1.08,.74,SAGE)
# ---------- laptop counter
box('F','wood',8.38,10.55,.06,.62,1.0,1.045,r=.012)
for x in(8.5,9.47,10.43): box('F','wood_dark',x-.03,x+.03,.1,.56,0,1.0,skip='-z +z')
box('F','wood_dark',8.45,10.48,.07,.1,.45,1.0)
for i in range(4):
    x=8.68+i*.53; stool(x,.92); table(f'L{i+1}','Laptop seat',1,x,.4,1.045,.22,'Its own zone with a plug at every stool, so laptops do not take over the dining tables.')
    box('V','gloss',x+.13,x+.21,.09,.17,1.045,1.075,tint=WHT)
    for k in(-.012,.012): box('V','plain',x+.17+k-.004,x+.17+k+.004,.12,.14,1.0751,1.077,tint=INK)
for x in(9.2,10.27):
    M=T(x,.36,1.046,R(-.12,.12)); box('V','plain',-.155,.155,-.11,.11,0,.014,tint=hexc('8f9296'),M=M); box('V','plain',-.135,.135,-.03,.09,.0141,.015,tint=INK,M=M) 
    box('V','plain',-.155,.155,-.004,.004,0,.21,tint=hexc('8f9296'),M=M@T(0,-.115,.012,rx=.28)); 
cup(8.72,.42,1.045,RUST);cup(9.5,.4,1.045);tumbler(9.98,.42,1.045)
for x in(8.42,10.5): pass
# ---------- service counter on the west
cX0,cX1,cY0,cY1=1.45,2.15,3.3,7.5
box('F','gtile',cX0,cX1,cY0,cY1,.08,.98,skip='-z +z'); box('F','wood_dark',cX0+.03,cX1-.04,cY0+.04,cY1-.04,0,.08,skip='-z +z'); box('F','terrazzo',cX0-.05,cX1+.06,cY0-.06,cY1+.06,.98,1.03,r=.012)
tube('V','brass',[(cX1+.1,cY0+.05,.2),(cX1+.1,cY1-.05,.2)],.018,8,BRS)
for y in np.linspace(cY0+.3,cY1-.3,5): tube('V','brass',[(cX1+.1,y,.2),(cX1,y,.2)],.01,6,BRS)
# pastry case
gx0,gx1,gy0,gy1=1.55,2.08,3.5,5.1
for z in(1.03,1.24): box('V','wood',gx0,gx1,gy0,gy1,z,z+.018)
for y in(gy0,gy1): 
    for x in(gx0,gx1): tube('V','brass',[(x,y,1.03),(x,y,1.5)],.008,5,BRS)
for x in(gx0,gx1): tube('V','brass',[(x,gy0,1.5),(x,gy1,1.5)],.008,5,BRS)
for y in(gy0,gy1): tube('V','brass',[(gx0,y,1.5),(gx1,y,1.5)],.008,5,BRS)
quad('G','glass',[(gx1,gy0,1.03),(gx1,gy1,1.03),(gx1,gy1,1.5),(gx1,gy0,1.5)]);quad('G','glass',[(gx0,gy0,1.5),(gx1,gy0,1.5),(gx1,gy1,1.5),(gx0,gy1,1.5)]);quad('G','glass',[(gx0,gy0,1.03),(gx1,gy0,1.03),(gx1,gy0,1.5),(gx0,gy0,1.5)]);quad('G','glass',[(gx1,gy1,1.03),(gx0,gy1,1.03),(gx0,gy1,1.5),(gx1,gy1,1.5)])
def cake(x,y,z,r,h,c1,c2):
    lathe('V','gloss',[(.05,0),(.03,.02),(.03,.04),(r+.03,.05),(r+.03,.058),(0,.058)],20,WHT,T(x,y,z),cap=False)
    lathe('V','plain',[(r,.058),(r,.058+h*.45),(r,.058+h*.5)],20,c1,T(x,y,z),cap=False);lathe('V','plain',[(r,.058+h*.5),(r,.058+h*.95),(r*.96,.058+h),(0,.058+h)],20,c2,T(x,y,z),cap=False)
    for k in range(8): a=k*pi/4; lathe('V','gloss',[(0,-.008),(.012,0),(0,.013)],7,RUST,T(x+r*.78*math.cos(a),y+r*.78*math.sin(a),z+.066+h),cap=False)
cake(1.82,3.78,1.258,.1,.09,COF,CRM);cake(1.82,4.2,1.258,.1,.07,hexc('e2a24d'),hexc('f0cf8c'));cake(1.82,4.62,1.258,.095,.1,hexc('7a3b34'),BLSH)
for i in range(9): plate(1.68+.26*(i%2),3.68+i*.155,1.05,[2,1,0][i%3])
for i in range(3): plate(1.8,4.86,1.26+i*.012,2 if i==2 else 9) if i==2 else None
# espresso machine
M=T(1.78,6.1,1.03)
soft('V','brass',.46,.86,.32,.05,hexc('b98a45'),M@T(0,0,.26),3); box('V','plain',-.2,.2,-.4,.4,0,.08,tint=INK,M=M)
for y in(-.24,.04,.3): tube('V','brass',[(-.24,y,.2),(-.3,y,.14)],.028,8,hexc('d8d4cc'),M); tube('V','plain',[(-.29,y,.15),(-.43,y,.13)],.014,6,hexc('4a2c1a'),M)
for i in range(10): lathe('V','gloss',[(.026,0),(.038,.05),(.036,.05),(.022,.004)],12,[WHT,CRM,SAGE][i%3],M@T(-.1+.1*(i%3),-.34+.17*(i//2),.42),cap=False)
for y in(5.35,):
    M=T(1.75,y,1.03); box('V','plain',-.09,.09,-.09,.09,0,.3,tint=INK,M=M); lathe('V','gloss',[(.04,.3),(.1,.44),(.1,.47),(0,.475)],16,hexc('7a4a2a'),M,cap=False)
M=T(1.9,6.95,1.03,rz=-pi/2); box('V','plain',-.13,.13,-.01,.01,.03,.21,tint=INK,M=M@T(0,0,0,rx=-.35)); box('V','plain',-.05,.05,-.05,.05,0,.03,tint=INK,M=M)
for i in range(4): tumbler(1.98,7.2+.0*i,1.03) if i==0 else None
for i in range(6): lathe('V','brass',[(.03,0),(.037,.1),(.034,.1),(.027,.004)],14,BRS,T(1.62+.09*(i%2),7.12+.1*(i//2),1.03),cap=False)
snake(2.0,3.4,.05,.1,CRM,1.03)
# back bar
box('F','wood',.0,.5,3.3,7.5,0,.92,r=.006); box('F','terrazzo',0,.54,3.26,7.54,.92,.96,r=.01)
box('A','gtile',0,.012,3.3,7.5,.96,1.62,skip='-x')
for z in(1.62,2.02): box('F','wood',0,.27,3.3,7.5,z,z+.035)
for z in(1.655,2.055):
    y=3.42
    while y<7.4:
        k=R(0,1)
        if k<.45: lathe('V','gloss',[(.05,0),(.055,.02),(.055,.14),(.04,.16),(.04,.17),(0,.17)],14,[hexc('5a3018'),hexc('8a5a34'),hexc('c79a5a'),hexc('6f7d4e')][int(R(0,4))],T(.13,y,z),cap=False); lathe('V','brass',[(.044,.165),(.044,.19),(0,.195)],12,BRS,T(.13,y,z),cap=False); y+=.15
        elif k<.8:
            for q in range(int(R(1,4))): lathe('V','gloss',[(.026,0),(.04,.055),(.038,.055),(.024,.004)],12,[WHT,TERR,SAGE,CRM][int(R(0,4))],T(.13,y,z+q*.036),cap=False)
            y+=.12
        elif k<.9: trail(.13,y,z,6,.5,[TERR,CRM][int(R(0,2))],0); y+=.24
        else: y+=.15
quad('A','sign',[(.03,6.75,2.55),(.03,4.05,2.55),(.03,4.05,3.16),(.03,6.75,3.16)][::1],uv=((1,0),(0,0),(0,1),(1,1))) if 0 else None
def wsign(mat,y0,y1,z0,z1,x=.05):
    box('F','wood_dark',0,x-.004,min(y0,y1)-.03,max(y0,y1)+.03,z0-.03,z1+.03,skip='-x'); quad('A',mat,[(x,y0,z0),(x,y1,z0),(x,y1,z1),(x,y0,z1)],uv=((0,0),(1,0),(1,1),(0,1)))
wsign('sign',4.15,6.65,2.72,3.2825)
for y in(3.65,7.15): pass
# order board hung over counter end
M=None
wsign('board',1.05,2.25,1.7,2.527,.04)   # beside pickup, seen from door
# pickup and delivery shelf by the door
box('F','wood',0,.36,.55,2.75,.0,.05); 
for z in(.5,.95,1.4): box('F','wood',0,.34,.55,2.75,z,z+.03)
for y in(.55,1.64,2.72): box('F','wood_dark',0,.34,y,y+.03,0,1.43)
for i in range(9):
    y=.75+.33*(i%6); z=.53 if i<6 else .98; w=R(.11,.14); h=R(.2,.3); M=T(.18,y,z,R(-.15,.15)); box('V','plain',-.07,.07,-w,w,0,h,tint=hexc('c49a66'),M=M); box('V','plain',.0702,.071,-.04,.04,h*.4,h*.4+.07,tint=[GRN,RUST][i%2],M=M)
    for s in(-.0,): tube('V','plain',[(0,-.05,h),(0,-.045,h+.05),(0,.045,h+.05),(0,.05,h)],.005,4,hexc('9a7444'),M)
snake(.17,.9,.09,.15,TERR,1.43); trail(.17,1.9,1.43,9,.7,CRM,0); trail(.17,2.5,1.43,8,.8,TERR,0)
# ---------- community table
box('F','wood',3.95,7.05,4.72,5.68,.70,.755,r=.014)
for x in(4.3,6.7):
    box('F','wood_dark',x-.04,x+.04,4.9,5.5,0,.06); box('F','wood_dark',x-.035,x+.035,5.13,5.27,.06,.7,skip='-z +z'); box('F','wood_dark',x-.04,x+.04,4.85,5.55,.64,.7)
box('F','wood_dark',4.3,6.7,5.17,5.23,.2,.26)
for i in range(4): x=4.4+i*.73; chair(x,4.42,R(-.09,.09)); chair(x,5.98,pi+R(-.09,.09))
table('T1','The long table',8,5.5,5.2,.755,None,'One shared table seats eight singles or one gang. It keeps small tables free on busy evenings.',3.1,.96)
M=T(5.5,5.2,.755); lathe('V','gloss',[(.05,0),(.1,.05),(.105,.14),(.05,.22),(.055,.26),(.045,.26),(.04,.2)],20,TERR,M,cap=False)
for i in range(16): a=R(0,6.28); e=R(.9,1.45); l=R(.25,.5); p=(5.5+l*math.cos(e)*math.cos(a),5.2+l*math.cos(e)*math.sin(a),.98+l*math.sin(e)); tube('V','plain',[(5.5,5.2,.95),p],.003,4,hexc('6b7a44')); leafblade('V',p,a,R(-.3,.8),R(.09,.15),.03,[SAGE,hexc('5f8a5a'),hexc('d8b26a')][i%3],.8,3)
for x,y,k in((4.45,4.95,0),(4.5,5.5,2),(5.1,4.93,1),(6.6,5.45,0),(6.0,4.95,3),(6.75,4.95,2)):
    plate(x,y,.755,k) if k<3 else None; (cup if x<6 else tumbler)(x+.17,y+.05,.755)
for x in(4.85,6.25): 
    for k in range(3): box('V','plain',-.11,.11,-.075,.075,k*.028,k*.028+.026,tint=PAL[int(R(0,12))],M=T(x,5.24,.755,R(-.5,.5)))
# ---------- couples
for i,y in enumerate((3.75,5.45,7.15)):
    x=8.25; rtable(x,y,.34,mat='terrazzo'); chair(x-.05,y-.6,R(-.1,.1)); chair(x-.05,y+.6,pi+R(-.1,.1)); table(f'D{i+1}','Table for two',2,x,y,.74,.34,'Tucked beside the arches, away from the walkway, for quiet dates and catch-ups.')
    cup(x-.1,y-.12,.74,[WHT,SAGE,CRM][i]); cup(x+.1,y+.14,.74,[TERR,WHT,WHT][i]); plate(x+.13,y-.06,.74,i)
    lathe('V','gloss',[(.028,0),(.035,.03),(.02,.07),(.024,.09),(.016,.088)],12,GRN,T(x-.14,y+.1,.74),cap=False)
    for k in range(5): leafblade('V',(x-.14,y+.1,.82),k*1.3,R(.8,1.4),.13,.02,SAGE,.6,3)
# ---------- book wall
bx0,bx1=3.3,8.9; by=9.66; nb=7; bw=(bx1-bx0)/nb
box('F','wood_dark',bx0-.05,bx1+.05,9.985,9.999,0,3.42,skip='+y -z')
for i in range(nb+1): x=bx0+i*bw; box('F','wood',x-.02,x+.02,by,9.99,.0,3.4,skip='-z +y')
zs=[.08,.5,.9,1.3,1.7,2.1,2.5,2.9]
for z in zs: box('F','wood',bx0,bx1,by,9.99,z,z+.03,skip='+y -x +x')
box('F','wood',bx0-.06,bx1+.06,by-.03,9.99,3.36,3.44,skip='+y')
for i in range(nb):
    for j,z in enumerate(zs):
        a=bx0+i*bw+.025; b=a+bw-.05; k=(i*3+j*5)%11
        if k==0: books(a,a+.35,z+.03,9.97,.3); trail(b-.2,9.8,z+.03,7,.6,[TERR,CRM][j%2],-pi/2)
        elif k==1: 
            for q in range(5): box('V','plain',a+.05,a+.3,9.74,9.92,z+.03+q*.032,z+.06+q*.032,tint=PAL[int(R(0,12))])
            books(a+.38,b,z+.03,9.97,.3)
        elif k==2: books(a,b-.28,z+.03,9.97,.3); lathe('V','gloss',[(.05,0),(.09,.07),(.08,.16),(.03,.2),(.035,.24),(.025,.24)],16,[TERR,GRN,OCH][i%3],T(b-.12,9.82,z+.03),cap=False)
        else: books(a,b,z+.03,9.97,.3,dens=.985)
# ladder
for s in(0,.42): tube('V','plain',[(7.35+s,9.05,0),(7.35+s,9.62,3.1)],.02,6,hexc('5a3820'))
for k in range(9): t=(k+1)/10; tube('V','plain',[(7.35,9.05+.57*t,3.1*t),(7.77,9.05+.57*t,3.1*t)],.013,6,hexc('5a3820'))
tube('V','brass',[(bx0,9.6,3.08),(bx1,9.6,3.08)],.012,6,BRS)
# reading lounge
lx,ly=5.45,8.35
lathe('A','fabric',[(1.35,.0),(1.35,.012),(0,.0125)],48,hexc('c98d5e'),T(lx,ly,0),cap=False); lathe('A','fabric',[(1.2,.0126),(1.2,.0135),(0,.0136)],48,hexc('e8d3ab'),T(lx,ly,0),cap=False)
rtable(lx,ly,.42,.42)
for k,(a,c_) in enumerate(((.35,GRN),(pi-.35,GRN),(pi+.6,RUST),(-.6,RUST))): 
    x=lx+1.02*math.cos(a); y=ly+.93*math.sin(a); armchair(x,y,math.atan2(ly-y,lx-x)-pi/2,c_)
table('R1','Reading lounge',4,lx,ly,.42,.42,'Soft chairs beside the book wall. Regulars come back for comfort more than for photos.')
cup(5.3,8.3,.42);cup(5.62,8.45,.42,SAGE);plate(5.5,8.2,.42,1); box('V','plain',-.12,.12,-.085,.085,0,.03,tint=PAL[0],M=T(5.35,8.52,.42,.4))
# ---------- family booth NW
box('F','wood_dark',0.0,3.0,9.42,9.95,0,.1,skip='-z'); box('F','fabric',0.02,3.0,9.4,9.98,.1,.4,tint=GRN,r=.02); box('F','fabric',.02,.58,8.02,9.4,.1,.4,tint=GRN,r=.02)
for i in range(4): box('F','fabric',.6+i*.6,1.19+i*.6,9.38,9.86,.4,.5,tint=GRN,r=.035)
for i in range(2): box('F','fabric',.14,.62,8.04+i*.68,8.71+i*.68,.4,.5,tint=GRN,r=.035)
box('F','fabric',.14,.6,9.4,9.86,.4,.5,tint=GRN,r=.035)
for i in range(15): x=.1+i*.195; soft('V','fabric',.19,.13,.5,.05,GRN,T(x+.09,9.91,.76),4)
for i in range(9): y=8.1+i*.195; soft('V','fabric',.13,.19,.5,.05,GRN,T(.08,y+.05,.76),4)
box('F','wood',0,3.0,9.86,10,1.01,1.05,r=.006) ; box('F','wood',0,.14,8.02,9.86,1.01,1.05,r=.006)
box('F','wood',.95,2.65,8.42,9.22,.70,.745,r=.014); 
for x in(1.25,2.35): lathe('V','plain',[(.2,0),(.2,.012),(.05,.035),(.03,.08),(.03,.6),(.1,.69)],16,INK,T(x,8.82,0))
for i in range(3): chair(1.25+i*.55,8.12,R(-.1,.1))
table('G1','Family booth',7,1.8,8.82,.745,None,'A sofa corner for families and groups, near the counter so orders come fast.',1.7,.8)
for x,c_ in((.35,OCH),(1.0,CRM),(1.9,RUST),(2.7,OCH)): soft('V','fabric',.38,.13,.36,.055,c_,T(x,9.72,.68,rz=R(-.25,.25),rx=-.2),4)
plate(1.3,8.65,.745,0);plate(2.2,8.95,.745,2);cup(1.55,8.95,.745);cup(2.0,8.65,.745,SAGE);tumbler(1.8,8.85,.745);tumbler(2.42,8.7,.745)
# arches of art above booth
for i,(x,w,h,c1,c2) in enumerate(((.7,.5,.7,TERR,CRM),(1.4,.55,.8,GRN,OCH),(2.15,.5,.7,OCH,RUST))):
    box('V','wood_dark',x-w/2-.025,x+w/2+.025,9.965,10,1.55,1.55+h+.05); box('V','plain',x-w/2,x+w/2,9.96,9.966,1.575,1.575+h,tint=CRM)
    disc('V','plain',w*.3,0,2,20,c2,M=T(x,9.957,1.575+h*.62,rx=pi/2))
    for k in range(5): 
        V=[];n=6
        leaf_a=pi/2+(k-2)*.42; bx,bz=x,1.62
        V=[(bx+math.cos(leaf_a)*h*.55*t+s*math.sin(leaf_a)*.045*math.sin(pi*min(t*.95+.03,1)),9.955-.0005*k,bz+math.sin(leaf_a)*h*.55*t-s*math.cos(leaf_a)*.045*math.sin(pi*min(t*.95+.03,1))) for s in(-1,1) for t in np.linspace(0,1,n)]
        emit('V','plain',V,[(q,q+1,n+q+1,n+q) for q in range(n-1)],c1)
trail(.12,8.15,1.05,8,.5,TERR,0,True)
# ---------- party room NE
box('F','wood',10.15,12.35,8.5,9.25,.70,.745,r=.014)
for x in(10.5,12.0): box('F','wood_dark',x-.04,x+.04,8.6,9.15,0,.7,skip='-z +z')
for y0,y1 in((7.98,8.3),(9.5,9.84)): box('F','wood',10.15,12.35,y0,y1,.41,.45,r=.01); [box('F','wood_dark',x-.03,x+.03,y0+.03,y1-.03,0,.41,skip='-z +z') for x in(10.45,12.05)]; [box('F','fabric',10.2+k*.72,10.2+k*.72+.66,y0+.01,y1-.01,.45,.49,tint=[RUST,OCH,RUST][k],r=.018) for k in range(3)]
table('P1','Party corner',8,11.25,8.87,.745,None,'Half-hidden behind the brick screen. Birthdays and small events, booked as one table.',2.2,.75)
cake(11.25,8.87,.745,.14,.13,hexc('8a4a34'),hexc('f4dcc2'))
for i in range(6): x=10.5+.3*(i%3)+(.55 if i%3>1 else 0); plate(10.45+.72*(i%3)+(.0),8.66 if i<3 else 9.08,.745,[1,2,0][i%3]) if i not in(1,4) else tumbler(10.85+.0*i,8.66 if i<3 else 9.08,.745)
def bunting(p,q,n=13,sag=.25):
    p,q=np.array(p,float),np.array(q,float); L=[p+(q-p)*t-np.array([0,0,sag*4*t*(1-t)]) for t in np.linspace(0,1,n*2+1)]; tube('V','plain',L,.003,4,CRM)
    for i in range(n): a,b=L[2*i],L[2*i+2]; m=(a+b)/2-np.array([0,0,.17]); a=a+(b-a)*.1; b=b-(b-a)*.1; emit('V','fabric',[a,m,b],[(0,1,2)],[RUST,OCH,GRN,CRM,BLSH][i%5])
bunting((9.4,8.0,3.2),(12.95,9.9,3.2));bunting((9.4,9.9,3.2),(12.95,8.0,3.2))
for i,(a,z,r_,c1,c2) in enumerate(((10.3,2.0,.26,OCH,CRM),(10.95,2.25,.2,TERR,CRM),(11.55,1.95,.3,CRM,GRN),(12.2,2.25,.22,OCH,RUST))):
    for q in range(5): lathe('V','fabric',[(r_*(5-q)/5,-.012*(5-q)),(r_*(4-q)/5+.002,-.012*(4-q)+.01)],26,[c1,c2][q%2],T(a,9.93,z,rx=pi/2),cap=(q==4))
snake(12.7,9.7,.16,.34,TERR);banana(9.75,9.65,.2,.38,9,.9,CRM)
# ---------- courtyard
tx,ty=11.35,5.5
lathe('F','clay',[(.78,0),(.78,.42),(.72,.45),(.62,.45),(.6,.38),(0,.38)],40,M=T(tx,ty,0),cap=False)
def branch(p,d,L,r,dep):
    p=np.array(p,float); d=np.array(d,float); d/=np.linalg.norm(d); pts=[p]
    for i in range(4): d=d+np.array([R(-.16,.16),R(-.16,.16),R(-.02,.12)]); d/=np.linalg.norm(d); pts.append(pts[-1]+d*L/4)
    tube('V','plain',pts,r,8 if dep<2 else 5,hexc('8a7662'),r2=r*.62)
    if dep>=3:
        for i in range(17): a=R(0,6.28); leafblade('V',pts[-1]+np.array([R(-.06,.06),R(-.06,.06),R(-.08,.05)]),a,R(-.4,.9),R(.17,.3),R(.035,.055),[hexc('4e8a45'),hexc('7aa850'),hexc('35703f'),hexc('93b85e')][i%4],R(.4,1.2),4)
        for i in range(3): 
            c_=pts[-1]+np.array([R(-.1,.1),R(-.1,.1),R(.02,.12)])
            for k in range(5): leafblade('V',c_,k*1.257,.45,.05,.02,hexc('fbf1dc'),.3,2)
        return
    n=3 if dep<2 else 2; o=R(0,6.28)
    for k in range(n): a=o+k*2*pi/n; s=R(.55,.85); branch(pts[-1],d*.9+np.array([math.cos(a)*s,math.sin(a)*s,.25]),L*R(.62,.78),r*.6,dep+1)
branch((tx,ty,.36),(0.04,.02,1),1.35,.085,0)
for i in range(40): a=R(0,6.28); q=R(.1,.55); leafblade('V',(tx+q*math.cos(a),ty+q*math.sin(a),.38),a,R(.5,1.4),R(.2,.42),R(.02,.045),[SAGE,hexc('4f8a4a'),hexc('35683f')][i%3],1.2,4)
for i,(x,y) in enumerate(((10.15,6.75),(12.15,4.2))):
    rtable(x,y,.4,mat='stone' if 0 else 'terrazzo')
    for a in(.6,2.17,3.74,5.31) if i==0 else(.2,1.77,3.34,4.91): chair(x+.68*math.cos(a),y+.68*math.sin(a),a+pi/2,wood=hexc('2f5a49'))
    table(f'C{i+1}','Courtyard table',4,x,y,.74,.4,'Open sky and a tree. The spot people travel for, and pets are welcome out here.')
    cup(x-.12,y,.74);cup(x+.15,y+.1,.74,TERR);plate(x,y-.17,.74,i*2)
# dog bed + bowl
lathe('V','fabric',[(.0,.05),(.22,.05),(.26,.12),(.32,.13),(.35,.07),(.33,0)],24,OCH,T(9.75,4.75-.0,0)) if 0 else None
lathe('V','fabric',[(.33,0),(.35,.07),(.32,.13),(.26,.12),(.22,.05),(0,.05)],24,OCH,T(12.55,6.9,0),cap=False); lathe('V','brass',[(.1,0),(.085,.05),(.075,.05),(.06,.015),(0,.015)],18,BRS,T(12.0,7.3,0),cap=False)
# green wall east of court
for j,z in enumerate((1.25,1.85,2.45)):
    box('F','wood',12.82,13,3.6,7.4,z,z+.03)
    for i in range(7): y=3.85+i*.54; trail(12.9,y+(j%2)*.15,z+.03,8,R(.45,.75),[TERR,CRM,hexc('9c4f34')][(i+j)%3],pi)
banana(12.6,3.75,.2,.4,9,1.15,TERR);banana(9.7,7.25,.17,.34,8,.8,CRM);banana(12.62,7.32,.0001,.0001,0) if 0 else None
# ---------- photo corner
quad('A','mural',[(12.985,.42,.12),(12.985,2.62,.12),(12.985,2.62,2.82),(12.985,.42,2.82)][::-1],uv=((1,1),(0,1),(0,0),(1,0))[::1] ) if 0 else quad('A','mural',[(12.985,2.62,.12),(12.985,.42,.12),(12.985,.42,2.82),(12.985,2.62,2.82)],uv=((0,0),(1,0),(1,1),(0,1)))
tube('F','wood',[(12.98,.39,.1),(12.98,.39,2.85),(12.98,2.65,2.85),(12.98,2.65,.1)],.03,4)
sx_,sy_=12.25,1.52
box('F','wood',sx_-.22,sx_+.22,sy_-.62,sy_+.62,.46,.5,r=.015); soft('F','fabric',.4,1.15,.07,.03,CRM,T(sx_,sy_,.535),2)
for dx in(-.18,.18):
    for dy in(-.57,.57): tube('V','plain',[(sx_+dx,sy_+dy,.48),(sx_+dx*.4,sy_+dy,1.5),(sx_,sy_+dy,H)],.013,6,hexc('d9bf92'))
for dy in(-.57,.57):
    for k in range(16): a=k*2.4; z=1.0+k*.17; leafblade('V',(sx_,sy_+dy,z),a,R(-.2,.7),R(.09,.16),.03,[hexc('4f8a4a'),SAGE,hexc('35683f')][k%3],.8,3)
soft('V','fabric',.13,.36,.34,.055,RUST,T(sx_+.12,sy_-.35,.72,ry=-.2),4); soft('V','fabric',.13,.34,.32,.055,OCH,T(sx_+.12,sy_+.36,.71,ry=-.2),4)
banana(12.6,.32,.22,.42,10,1.3,TERR);banana(12.55,2.85,.2,.36,9,1.05,CRM);snake(11.75,.3,.14,.28,hexc('9c4f34'))
# entrance greens + lounge plant
banana(.42,.3,.2,.4,9,1.0,TERR);snake(3.05,.28,.17,.34,CRM);banana(3.0,7.35-.0,.19,.36,9,.95,TERR) if 0 else None;banana(8.75,8.65,.22,.42,10,1.25,CRM);snake(3.1,8.15,.15,.32,TERR)
trail(8.95,8.2,2.2,0) if 0 else None
# ---------- lights
LAMPS=[]
def lantern(x,y,z,r,sq=.85,ribs=9):
    n=27; prof=[]
    for q,t in enumerate(np.linspace(.16,pi-.16,n)): prof.append((r*math.sin(t)*(1 if q%3 else .955),-r*sq*math.cos(t)))
    m=26
    for q in range(n-1):
        t=(q+.5)/(n-1); g=.62+.38*math.sin(pi*t)**.8; c_=(1*g,.80*g**1.15,.52*g**1.4) if q%3 else (.8*g,.55*g,.28*g)
        r0,z0=prof[q];r1,z1=prof[q+1]; V=[];F=[]
        for (rr,zz) in((r0,z0),(r1,z1)):
            for j in range(m): a_=2*pi*j/m; V.append((rr*math.cos(a_),rr*math.sin(a_),zz))
        emit('L','lantern',V,[(j,(j+1)%m,m+(j+1)%m,m+j) for j in range(m)],c_,T(x,y,z))
    tube('V','plain',[(x,y,z+r*sq),(x,y,H)],.004,4,INK)
    lathe('V','brass',[(r*.13,0),(r*.13,.02),(0,.02)],10,BRS,T(x,y,z+r*sq-.012),cap=False); LAMPS.append((x,y,z,r,'lantern'))
for x,y,z,r in((4.35,5.05,2.55,.27),(5.0,5.5,2.95,.2),(5.45,4.95,2.38,.33),(6.1,5.45,2.75,.23),(6.65,5.05,2.5,.28),(4.75,4.55,3.1,.16),(6.1,4.6,3.1,.17)): lantern(x,y,z,r,.8)
for x,y,z,r in((5.45,8.35,2.75,.3),(4.9,8.0,3.05,.17),(6.0,8.65,3.05,.17),(1.8,8.8,2.45,.26),(11.25,8.87,2.5,.24),(10.6,8.87,2.75,.17),(11.9,8.87,2.75,.17)): lantern(x,y,z,r,.8)
def pend(x,y,z,col=BRS,s=1):
    lathe('V','brass' if col==BRS else 'gloss',[(.16*s,0),(.15*s,.05*s),(.09*s,.12*s),(.03*s,.16*s),(.02*s,.2*s),(0,.2*s)],20,col,T(x,y,z),cap=False); lathe('V','plain',[(.155*s,.002),(.145*s,.05*s),(.085*s,.118*s),(0,.13*s)],20,hexc('fff0d0'),T(x,y,z),cap=False)
    lathe('B','bulb',[(0,-.03),(.024,-.018),(.03,.0),(.022,.025),(0,.04)],10,hexc('ffd9a0'),T(x,y,z+.03),cap=False); tube('V','plain',[(x,y,z+.19*s),(x,y,H)],.004,4,INK); LAMPS.append((x,y,z+.0,.05,'pend'))
for y in(3.75,5.45,7.15): pend(8.25,y,1.95)
for y in(3.75,4.8,5.85,6.9): pend(1.95,y,2.02,GRN,1.1)
for x in(4.2,5.68,7.15): pend(x,.8,2.35,TERR,.8)
for x in(8.95,10.0): pend(x,.42,2.3,GRN,.8)
# fairy lights in court
def fairy(p,q,sag,n):
    p,q=np.array(p,float),np.array(q,float); L=[p+(q-p)*t-np.array([0,0,sag*4*t*(1-t)]) for t in np.linspace(0,1,n+1)]; tube('V','plain',L,.004,3,INK)
    for a in L[1:-1]: lathe('B','bulb',[(0,-.028),(.018,-.012),(.012,.012),(0,.02)],7,hexc('ffcf8a'),T(*(a-np.array([0,0,.02]))),cap=False)
for k,y in enumerate((3.7,4.6,5.5,6.4,7.3)): fairy((9.4,y,3.35),(12.95,y+(.5 if k%2 else -.1) if y<7 else y,3.35),.28,16)
for x,y,z in((9.7,3.9,0),(12.3,6.45,0),(10.6,4.55,0)): # floor lanterns
    for a,b in((-1,-1),(1,-1),(1,1),(-1,1)): tube('V','plain',[(x+a*.07,y+b*.07,z+.01),(x+a*.07,y+b*.07,z+.27)],.006,4,INK)
    box('V','plain',x-.085,x+.085,y-.085,y+.085,z,z+.015,tint=INK); lathe('V','plain',[(.12,.27),(.03,.35),(0,.36)],4,INK,T(x,y,z,pi/4),cap=False); lathe('V','plain',[(.035,.015),(.035,.13),(0,.13)],12,CRM,T(x,y,z),cap=False)
    lathe('B','bulb',[(0,0),(.011,.012),(.007,.03),(0,.05)],8,hexc('ffb95e'),T(x,y,z+.135),cap=False); LAMPS.append((x,y,.2,.03,'candle'))
json.dump(dict(tables=TABLES,lamps=LAMPS),open('scene.json','w'))
