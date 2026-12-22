from PIL import Image,ImageDraw,ImageFont
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',n)
S=3.2;W=1420;H=760;im=Image.new('RGB',(W,H),'white');d=ImageDraw.Draw(im)
G=620;X0=230   # 地面 y、廚房工作檯前緣 x（以 cm 為單位往右）
X=lambda cm:X0+cm*S;Y=lambda cm:G-cm*S
def box(x0,x1,y0,y1,fill,ol=(80,80,80)):d.rectangle([X(x0),Y(y1),X(x1),Y(y0)],fill=fill,outline=ol,width=2)
def dim(x0,x1,y,t,col=(200,40,40)):
    d.line([X(x0),Y(y),X(x1),Y(y)],fill=col,width=2)
    for x in(x0,x1):d.line([X(x),Y(y)-8,X(x),Y(y)+8],fill=col,width=2)
    d.text(((X(x0)+X(x1))/2,Y(y)-14),t,font=F(18),fill=col,anchor='mm')
def vdim(x,y0,y1,t,col=(30,90,200)):
    d.line([X(x),Y(y0),X(x),Y(y1)],fill=col,width=2)
    for y in(y0,y1):d.line([X(x)-8,Y(y),X(x)+8,Y(y)],fill=col,width=2)
    d.text((X(x)+10,(Y(y0)+Y(y1))/2),t,font=F(18),fill=col,anchor='lm')
d.line([0,G,W,G],fill=(0,0,0),width=3)
# 廚房工作檯（窗邊）
box(-60,0,10,88,(235,235,235));box(-60,0,88,92,(90,90,95));d.text((X(-30),Y(50)),'窗邊\n工作檯',font=F(16),fill=(90,90,90),anchor='mm')
B0=113;B1=B0+90
box(B0,B1,92,97,(245,242,236));box(B0+30,B0+60,0,10,(60,60,60));box(B0+30,B0+60,10,92,(250,250,250))
d.text((X(B0+45),Y(50)),'薄櫃\n30 cm\n兩面開',font=F(15),fill=(90,90,90),anchor='mm')
def stool(cx,face):
    box(cx-19,cx+19,68,75,(205,190,160));d.line([X(cx),Y(68),X(cx),Y(1)],fill=(180,140,60),width=5);box(cx-20,cx+20,0,2,(180,140,60))
    d.line([X(cx-15),Y(25),X(cx+15),Y(25)],fill=(180,140,60),width=4)
    bx=cx-face*17;box(min(bx,bx-face*4),max(bx,bx-face*4),74,96,(205,190,160))
stool(B0-13,1);stool(B1+13,-1)
# 人（簡化）
for cx,fc in[(B0-13,1),(B1+13,-1)]:
    hx=cx-fc*8;d.ellipse([X(hx)-30,Y(150)-30,X(hx)+30,Y(150)+30],outline=(120,120,120),width=2)
    d.line([X(hx),Y(132),X(hx),Y(78)],fill=(120,120,120),width=3);d.line([X(hx),Y(78),X(cx+fc*40),Y(80)],fill=(120,120,120),width=3);d.line([X(cx+fc*40),Y(80),X(cx+fc*22),Y(27)],fill=(120,120,120),width=3)
# 尺寸
dim(B0,B0+30,104,'突出 30');dim(B0+60,B1,104,'突出 30');dim(B0,B1,118,'檯面總深 90 cm')
vdim(B1+45,0,97,'檯高 97');vdim(B0-50,0,71.5,'椅面 71.5');vdim(B1+60,0,25,'踏腳環 25')
d.text((X(B0+15),Y(82)),'膝蓋空間\n淨深 30\n下方淨空',font=F(14),fill=(200,40,40),anchor='mm');d.text((X(B0+75),Y(82)),'膝蓋空間\n淨深 30\n下方淨空',font=F(14),fill=(200,40,40),anchor='mm')
dim(0,B0,-14,'廚房走道 113（椅子推進去）',(30,120,60));d.text((X(-30),Y(-40)),'有人坐時，坐者背後到工作檯約 67 cm（側身可過）',font=F(16),fill=(30,120,60),anchor='lm')
box(B1+102,B1+160,0,45,(230,225,215));d.text((X(B1+131),Y(22)),'單椅',font=F(15),fill=(90,90,90),anchor='mm')
dim(B1,B1+102,-14,'到客廳單椅 102',(30,120,60))
d.text((20,20),'吧台兩側坐 4 人：側面剖面（24F A7，我家）',font=F(28),fill='black')
d.text((20,58),'單位 cm。檯長 120 cm、每側 2 張高腳椅＝每人 60 cm。尺寸由官方家配圖量測（1 px≈0.98 cm），為設計示意。',font=F(16),fill=(80,80,80))
im.save('/mnt/project-files/qiaolian-3d/bar/A7-bar4-section.png')
