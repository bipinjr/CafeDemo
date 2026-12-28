# the last film frame again, same camera, wider field and finer, so the froth can fill any screen
import sys,math,os
src=open('../brew.py').read().split("if sys.argv[1]=='film'")[0]; exec(src)
catcher(); tumbler().location.z=.055; davara()
surface(.055+.06+.30+.88,foam,1,3)
el=math.radians(88); az=-.5+.9+.5; look(az,el,6.6-3.55,.74+.62)
F=1.25; cam.data.sensor_height=36*float(sys.argv[3]) # field, times the film frame's height
cam.data.lens=70; res=(int(720*float(sys.argv[3])*float(sys.argv[2])*.96),int(720*float(sys.argv[3])*float(sys.argv[2]))); go(sys.argv[1],res,int(sys.argv[4]))
