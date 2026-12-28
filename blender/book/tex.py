# leather cover textures (colour, height, gilt mask), painted with numpy. 1 unit = 1000px, cover 1.05 x 1.66
import numpy as np, scipy.ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw, ImageFont
W,H=1050,1660; g=np.random.default_rng(7)
yy,xx=np.mgrid[0:H,0:W].astype('f')
def nz(s,k=1): a=nd.gaussian_filter(g.normal(size=(H,W)).astype('f'),s); return a/a.std()*k
# grain: cells with soft valleys
n=int(W*H/52); P=np.c_[g.uniform(-9,W+9,n),g.uniform(-9,H+9,n)]
warp=np.dstack([xx+nz(9)*2.2,yy+nz(9)*2.2]).reshape(-1,2); d,i=cKDTree(P).query(warp,k=2,workers=2)
e=(d[:,1]-d[:,0]).reshape(H,W); grain=np.clip(e/3.4,0,1)**.6; cell=g.random(n)[i[:,0]].reshape(H,W)
# mark, drawn big then reduced
S=4; M=Image.new('L',(W*S,H*S),0); D=ImageDraw.Draw(M); cx=W*S/2+16*S; cy=700*S
def poly(p,f=255): D.polygon([(cx+x*S,cy+y*S) for x,y in p],fill=f)
def ell(x,y,a,b,f=255): D.ellipse([cx+(x-a)*S,cy+(y-b)*S,cx+(x+a)*S,cy+(y+b)*S],fill=f)
u=1.05
# saucer
ell(0,104*u,138*u,30*u); ell(0,99*u,126*u,23*u,0)
poly([(-112*u,118*u),(112*u,118*u),(84*u,150*u),(70*u,157*u),(-70*u,157*u),(-84*u,150*u)])
# keep a clear gap round the tumbler, then the tumbler
poly([(-88*u,-112*u),(88*u,-112*u),(64*u,122*u),(-64*u,122*u)],0)
poly([(-74*u,-92*u),(74*u,-92*u),(55*u,112*u),(-55*u,112*u)]); ell(0,112*u,55*u,9*u)
ell(0,-104*u,98*u,17*u); ell(0,-105*u,84*u,10.5*u,0)
for y,h in((-70,3.2),(70,3.2),(80,3.2)):
    y*=u; D.rectangle([cx-90*S,cy+(y-h/2)*S,cx+90*S,cy+(y+h/2)*S],fill=0)
f=ImageFont.truetype('../fonts/ys.ttf',66*S); t='Tale & Tumbler'; b=D.textbbox((0,0),t,font=f); D.text((cx-(b[2]+b[0])/2,cy+300*S),t,font=f,fill=255)
M=np.asarray(M.resize((W,H),Image.LANCZOS),'f')/255
# blind border line
bx=np.minimum(np.minimum(xx-86,W-46-xx),np.minimum(yy-46,H-46-yy)); line=np.exp(-((bx)/2.6)**2)
joint=np.exp(-((xx-44)/9)**2)
press=nd.gaussian_filter(np.maximum(M,0),2.2)
cre=np.clip(1-np.abs(nz(26)+.35*nz(7))/.035,0,1)*np.clip(nz(60)-.6,0,1); cre=nd.gaussian_filter(cre,1)
Hh=.45*grain*(1-.85*press)-.9*press-1.1*line-1.8*joint-.5*cre+.25*nz(40)*.4
edge=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy)); wear=np.exp(-edge/9)*(.7+.3*np.clip(nz(16),-1,1.4))+.35*np.exp(-edge/40)*np.clip(nz(5)-.9,0,1); wear=np.clip(wear,0,1)
rub=np.clip(nz(170)+.25*nz(40)+.2,0,2)/2
hx=lambda h:np.array([(((int(h[i:i+2],16)/255)+.055)/1.055)**2.4 for i in(0,2,4)],'f')
A,B,C=hx('381b10'),hx('4a2617'),hx('9a6540')
col=A*(1-rub[...,None])+B*rub[...,None]; col*=(.62+.42*grain+.12*(cell-.5))[...,None]*(1-.35*press-.55*line-.6*joint)[...,None]
wk=(wear*.62*grain)[...,None]; col=col*(1-wk)+C*wk
gold=M*(1-.35*np.clip(nz(2.2)-1.35,0,1))*(.93+.07*grain)
np.savez_compressed('tex.npz',col=col.astype('f'),h=Hh.astype('f'),gold=np.clip(gold,0,1).astype('f'),wear=wear)
v=np.clip(col,0,1)**(1/2.2)*255; Image.fromarray(v.astype('u1')).resize((525,830)).save('col.png'); 
