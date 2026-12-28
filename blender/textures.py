import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
rng=np.random.default_rng(7)
N=1024
def noise(n=N,beta=2.0,ax=1,ay=1,lo=0,seed=0,hi=1e9):
    r=np.random.default_rng(seed); f=np.fft.fft2(r.standard_normal((n,n)))
    ky,kx=np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n,indexing='ij')
    k=np.sqrt((kx*ax)**2+(ky*ay)**2); k[0,0]=1
    a=k**(-beta/2); a[k<lo]=0; a[k>hi]=0; a[0,0]=0
    x=np.real(np.fft.ifft2(f*a)); return (x-x.mean())/x.std()
def c(h): return np.array([int(h[i:i+2],16) for i in (0,2,4)])/255.
def mix(a,b,t): t=np.clip(t,0,1)[...,None]; return a*(1-t)+b*t
def save(n,a,q=90): Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(f'tex/{n}.png')
yy,xx=np.mgrid[0:N,0:N]/N

# lime plaster 2m
def plaster(name,base,dark,amp=.35,seed=1):
    m=noise(beta=2.6,seed=seed)*.6+noise(beta=1.6,ax=1,ay=2.2,seed=seed+1)*.35
    fine=noise(beta=.6,seed=seed+2)
    a=mix(c(base),c(dark),.35+amp*m)+fine[...,None]*.007
    save(name,a)
plaster('plaster','f1e4d0','dcc6a8',.28,1)
plaster('clay','cf9a80','b87f63',.33,11)
# terracotta square tile 1.2m = 4 tiles
def tiles(name,n,cols,grout,g=.012,var=.35,seed=3,off=False,round_=.0):
    r=np.random.default_rng(seed)
    u=xx*n; v=yy*n
    if off: u=u+(np.floor(v)%2)*.5
    iu=np.floor(u).astype(int)%n; iv=np.floor(v).astype(int)%n
    fu=u%1; fv=v%1
    t=r.random((n,n)); k=r.integers(0,len(cols),(n,n))
    C=np.stack([c(h) for h in cols]); a=C[k[iv,iu]]
    m=noise(beta=2.2,seed=seed+1); f=noise(beta=1.,seed=seed+2)
    a=a*(1+(t[iv,iu]-.5)[...,None]*var)*(1+m[...,None]*.07+f[...,None]*.02)
    e=np.minimum(np.minimum(fu,1-fu),np.minimum(fv,1-fv))
    edge=np.clip(e/(g*2.2),0,1); a=a*(.82+.18*edge[...,None])
    gm=np.clip((g-e)/(g*.35)+.5,0,1); a=mix(a,c(grout)*(1+f[...,None]*.04),gm)
    save(name,a)
tiles('floor',4,['ad7258','b67c61','a2684f','bd876b'],'93796a',.014,.2,3)
tiles('stone',3,['a59a88','9b907f','b1a692','938a7c'],'6f675b',.018,.2,13,off=True)
# kit-kat green glazed tile: 24 x 4
u=xx*20; v=yy*4; iu=np.floor(u).astype(int); iv=np.floor(v).astype(int)
r=np.random.default_rng(5); t=r.random((4,20)); fu=u%1; fv=v%1
prof=np.sqrt(np.clip(1-((fu-.5)*2)**2,0,1))
a=mix(c('17382f'),c('2f6b57'),.25+.45*prof+.3*(t[iv,iu]-.5)+noise(beta=2,seed=9)*.05)
a+= (np.exp(-((fu-.36)/.07)**2)*.16)[...,None]
e=np.minimum(np.minimum(fu,1-fu)/1,np.minimum(fv,1-fv)*5)
a=mix(a,c('0d211c'),np.clip((.07-e)/.04,0,1)); save('gtile',a)
# wood: grain along u, 1.6m
def wood(name,l,d,seed):
    n1=noise(beta=2.4,ax=9,ay=1,seed=seed); n2=noise(beta=1.5,ax=26,ay=1,seed=seed+1); 
    n3=noise(beta=2.6,ax=2,ay=1,seed=seed+2)
    ring=.5+.5*np.sin((yy*2*np.pi*9)+n3*3.2+n1*1.1)
    a=mix(c(l),c(d),.18+.34*ring+n2*.13+n1*.10)
    pores=np.clip(noise(beta=.8,ax=30,ay=1,seed=seed+3)-1.6,0,1); a*= (1-.28*pores)[...,None]
    save(name,a)
wood('wood','b07a4a','70431f',21); wood('wood_dark','6d4527','3a2113',31)
# fabric
def fabric(name,base,seed):
    w=.5+.5*np.sin(xx*2*np.pi*128)*np.sin(yy*2*np.pi*128)
    m=noise(beta=1.6,seed=seed)
    save(name,c(base)*(0.86+.14*w+.045*m)[...,None])
fabric('fabric','ffffff',41)
# cane weave w/ alpha, 6 cells
im=Image.new('RGBA',(512,512),(0,0,0,0)); d=ImageDraw.Draw(im); n=6; s=512/n
def ln(p,q,col,w): d.line([p,q],fill=col,width=w)
for i in range(-1,n+1):
    for k,o in enumerate((-.13,.13)):
        x=(i+.5+o)*s; ln((x,-5),(x,520),(214,172,112,255),9); 
        ln((-5,x),(520,x),(226,186,128,255),9)
for i in range(-n,2*n):
    ln((i*s,0),(i*s+512,512),(198,152,92,255),11); ln((i*s,512),(i*s+512,0),(206,162,102,255),11)
im.save('tex/cane.png')
# patterned cement tile (original motif), 2x2 tiles = .5m
S=1024; im=Image.new('RGB',(S,S),(232,217,188)); d=ImageDraw.Draw(im); T=S//2
G=(41,82,68);R=(178,92,62);O=(208,150,72);C=(234,220,192)
def tile(ox,oy):
    cx,cy=ox+T/2,oy+T/2
    d.rectangle([ox,oy,ox+T,oy+T],fill=C)
    for sx,sy in((0,0),(1,0),(0,1),(1,1)):
        X,Y=ox+sx*T,oy+sy*T
        for r_,col in((.40,G),(.33,C),(.29,R),(.17,C),(.12,O)):
            r=r_*T; b=[X-r,Y-r,X+r,Y+r]; st={(0,0):0,(1,0):90,(1,1):180,(0,1):270}[(sx,sy)]; d.pieslice(b,st,st+90,fill=col)
    for k in range(8):
        a=k*np.pi/4; L=.36*T if k%2==0 else .24*T; w=.075*T
        col=G if k%2==0 else R
        pts=[]
        for t in np.linspace(0,1,24): pts.append((t*L, w*np.sin(np.pi*t)**1.2))
        for t in np.linspace(1,0,24): pts.append((t*L,-w*np.sin(np.pi*t)**1.2))
        d.polygon([(cx+p*np.cos(a)-q*np.sin(a),cy+p*np.sin(a)+q*np.cos(a)) for p,q in pts],fill=col)
    r=.07*T; d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=O)
for i in range(2):
    for j in range(2): tile(i*T,j*T)
a=np.asarray(im.filter(ImageFilter.GaussianBlur(1)))/255.
a=a*(1+noise(beta=2,seed=51)*.04)[...,None]
fu=(xx*2)%1;fv=(yy*2)%1;e=np.minimum(np.minimum(fu,1-fu),np.minimum(fv,1-fv)); a=mix(a,c('8d7b66'),np.clip((.006-e)/.003,0,1))
save('patt',a)
# terrazzo
im=Image.new('RGB',(1024,1024),(236,226,208)); d=ImageDraw.Draw(im); r=np.random.default_rng(8)
for _ in range(1500):
    x,y=r.random(2)*1024; s=r.uniform(4,17); k=r.integers(4,7); an=np.sort(r.random(k)*6.28)
    col=[(187,98,68),(52,92,78),(212,160,84),(150,132,112),(120,72,52),(250,244,232)][r.integers(0,6)]
    for ox in(-1024,0,1024):
        for oy in(-1024,0,1024):
            if -20<x+ox<1044 and -20<y+oy<1044: d.polygon([(x+ox+s*np.cos(q)*r.uniform(.98,1),y+oy+s*np.sin(q)) for q in an],fill=col)
im.save('tex/terrazzo.png')
# mural: hand painted banana leaves + moon (original art) 2.2 x 2.7 m
W,H=880,1080; im=Image.new('RGB',(W,H),(196,113,77)); d=ImageDraw.Draw(im,'RGBA')
d.ellipse([W*.5-290,150,W*.5+290,730],fill=(238,205,150,255)); d.ellipse([W*.5-262,178,W*.5+262,702],fill=(244,217,168,255))
def leaf(bx,by,ang,L,wd,col,vein,bend=.5):
    P=[];Lft=[];Rt=[]
    x,y,a=bx,by,ang; n=40
    for i in range(n+1):
        t=i/n; w=wd*np.sin(np.pi*min(1,t*.94+.05))**.7
        P.append((x,y)); Lft.append((x-np.sin(a)*w,y+np.cos(a)*w)); Rt.append((x+np.sin(a)*w,y-np.cos(a)*w))
        x+=np.cos(a)*L/n; y+=np.sin(a)*L/n; a+=bend/n
    d.polygon(Lft+Rt[::-1],fill=col); 
    d.polygon(P+Rt[::-1],fill=tuple(int(v*.88) for v in col[:3])+(255,))
    for i in range(3,n-1,2):
        d.line([P[i],((Lft[min(n,i+3)][0]*.96+P[i][0]*.04),(Lft[min(n,i+3)][1]*.96+P[i][1]*.04))],fill=vein,width=2)
        d.line([P[i],((Rt[min(n,i+3)][0]*.96+P[i][0]*.04),(Rt[min(n,i+3)][1]*.96+P[i][1]*.04))],fill=vein,width=2)
    d.line(P,fill=vein[:3]+(255,),width=6)
gs=[(34,74,62,255),(52,98,78,255),(84,124,86,255),(26,58,50,255),(118,146,98,255)]
for i,(bx,ang,L,wd,b) in enumerate([(40,-1.2,820,95,.5),(840,-1.95,840,95,-.5),(150,-1.6,640,80,-.7),(720,-1.5,660,80,.7),(-20,-.8,560,85,.6),(900,-2.35,560,85,-.6),(300,-1.9,420,62,-.8),(590,-1.2,420,62,.8),(60,-.45,420,70,.5),(820,-2.7,420,70,-.5)]):
    leaf(bx,1120,ang,L,wd,gs[i%5],(222,196,140,110),b)
a=np.asarray(im)/255.; nn=noise(1080,beta=2.2,seed=61)[:H,:W]; nf=noise(1080,beta=.8,seed=62)[:H,:W]
save('mural',a*(1+nn*.05+nf*.02)[...,None])
# sign and board
F=lambda s,f='ys':ImageFont.truetype(f'fonts/{f}.ttf',s)
im=Image.new('RGB',(1600,360),(36,70,58)); d=ImageDraw.Draw(im); d.rounded_rectangle([18,18,1582,342],26,outline=(226,186,112),width=6)
d.text((800,176),'Tale & Tumbler',font=F(170),fill=(244,226,190),anchor='mm'); im.save('tex/sign.png')
im=Image.new('RGB',(900,620),(38,34,30)); d=ImageDraw.Draw(im)
d.text((450,70),'Today at the counter',font=F(58),fill=(240,222,188),anchor='mm')
for i,(t,p) in enumerate([('Tumbler filter coffee','70'),('Iced coconut coffee','160'),('Banana leaf French toast','240'),('Mushroom ghee roast sandwich','260'),('Coconut tres leches','220'),('Curry leaf fries','150')]):
    y=165+i*68; d.text((60,y),t,font=F(38,'fig'),fill=(236,224,204),anchor='lm'); d.text((840,y),'₹'+p,font=F(38,'fig'),fill=(226,178,100),anchor='rm')
im.save('tex/board.png')
# street backdrops
def backdrop(name,night):
    W,H=1600,500; r=np.random.default_rng(4)
    g=np.linspace(0,1,H)[:,None,None]
    top,bot=(c('c9dfe6'),c('f2ead2')) if not night else (c('0b1330'),c('2b2750'))
    im=Image.fromarray(((top*(1-g)+bot*g)*np.ones((H,W,3))*255).astype('uint8')); d=ImageDraw.Draw(im,'RGBA')
    for i in range(9):
        x=i*180+r.integers(-20,20); h=r.integers(190,330); col=[(214,188,158),(196,150,122),(224,210,186),(168,178,170)][i%4]
        if night: col=tuple(int(v*.17) for v in col)
        d.rectangle([x,H-h,x+175,H],fill=col+(255,))
        for a_ in range(4):
            for b_ in range(int(h/62)):
                on=r.random()<.5
                cc=(255,200,120,255) if (night and on) else ((92,104,108,255) if not night else (16,18,34,255))
                d.rectangle([x+16+a_*40,H-h+18+b_*58,x+38+a_*40,H-h+50+b_*58],fill=cc)
    for layer in range(5):
        for i in range(260):
            x=r.integers(0,W); y=int(H-250+layer*52-r.gamma(3,14)+ 26*np.sin(x/90+layer*2)); s=r.integers(9,34); k=r.random()*.5+layer*.05
            lum=.62+.38*(4-layer)/4; col=(int((92+58*k)*lum),int((116+52*k)*lum),int((76+34*k)*lum)) if not night else (int(8+10*k),int(16+14*k),int(22+12*k))
            d.ellipse([x-s,y-s,x+s,y+s],fill=col+(255,)); d.ellipse([x-s*.8,y-s*.95,x+s*.5,y+s*.2],fill=tuple(int(min(255,v*1.17+6)) for v in col)+(170,))
    im=im.filter(ImageFilter.GaussianBlur(7)); d=ImageDraw.Draw(im,'RGBA')
    if night:
        for i in range(60):
            x=r.integers(0,W);y=r.integers(230,480);s=r.integers(4,11); d.ellipse([x-s,y-s,x+s,y+s],fill=[(255,196,110,200),(255,150,80,170),(255,232,190,200)][i%3])
    im.save(f'tex/{name}.png')
backdrop('street_day',0); backdrop('street_night',1)
