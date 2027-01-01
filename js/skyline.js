/* ---------- 遠景：台北 101、台北雙星、台北市天際線、遠山（依實際經緯度換算） ---------- */
const DAY101=[0x9b5cff,0xff3a3a,0xff8c1a,0xffd422,0x3ee06a,0x2f8bff,0x4b5bff][new Date(Date.now()+8*3600e3).getUTCDay()];   // 101 依星期換色
window.T101=TPELM.t101(DAY101);   // 台北 101 模型在 js/tpelm.js
{/* 台北雙星（Sean 2026/12/23 指正：不是細圓柱、兩棟之間有連接）。依 SOM 官方模擬圖重畫，平面與位置用 OpenStreetMap 輪廓：
   圓角長方形平面（D1 約 75×48 m、C1 約 67×45 m）、中段略鼓往上收、菱格玻璃、頂部透空冠；12 層裙樓層層退縮種樹，兩棟以空中平台和南側長廊平台相連（層高、退縮量為示意） */
 const Q={"D1":[[3555.0,-1616.9,3554.9,-1620.8,3554.9,-1624.7,3554.8,-1628.6,3555.2,-1632.5,3555.6,-1636.4,3556.7,-1640.1,3558.7,-1643.4,3561.9,-1645.5,3565.6,-1646.6,3569.5,-1646.7,3573.4,-1646.7,3577.3,-1646.8,3581.2,-1646.9,3585.1,-1646.9,3589.0,-1647.0,3592.9,-1647.1,3596.8,-1647.1,3600.7,-1647.2,3604.6,-1647.3,3608.5,-1647.3,3612.4,-1647.4,3616.3,-1647.1,3619.8,-1645.6,3623.2,-1643.7,3626.2,-1641.2,3627.9,-1637.7,3629.2,-1634.0,3629.9,-1630.2,3630.2,-1626.3,3630.5,-1622.4,3630.8,-1618.5,3631.1,-1614.6,3630.8,-1610.8,3629.0,-1607.3,3626.4,-1604.5,3623.3,-1602.2,3619.7,-1600.6,3616.1,-1599.2,3612.2,-1598.8,3608.3,-1598.8,3604.4,-1598.9,3600.5,-1599.0,3596.6,-1599.0,3592.7,-1599.2,3588.9,-1599.5,3585.0,-1599.8,3581.1,-1600.2,3577.2,-1600.5,3573.3,-1600.8,3569.4,-1601.1,3565.6,-1601.8,3562.2,-1603.6,3559.4,-1606.3,3557.1,-1609.4,3556.0,-1613.2],[[3544.0,-1605.2,3546.1,-1614.4,3548.2,-1623.6,3550.3,-1632.7,3552.6,-1641.8,3555.7,-1650.7,3558.8,-1659.6,3561.8,-1668.4,3564.9,-1677.3,3568.9,-1685.7,3577.1,-1689.6,3586.3,-1687.9,3595.4,-1685.5,3604.5,-1683.2,3613.6,-1680.9,3622.7,-1678.6,3631.8,-1676.3,3640.9,-1674.0,3650.0,-1671.7,3659.1,-1669.4,3668.2,-1667.1,3677.3,-1664.7,3686.4,-1662.4,3694.3,-1657.7,3696.9,-1648.9,3697.7,-1639.5,3698.4,-1630.1,3699.2,-1620.8,3699.9,-1611.4,3700.7,-1602.1,3700.0,-1592.8,3693.4,-1586.5,3684.1,-1585.6,3674.7,-1585.3,3665.3,-1585.1,3655.9,-1584.9,3646.5,-1584.6,3637.1,-1584.4,3627.8,-1584.2,3618.4,-1584.2,3609.0,-1585.1,3599.7,-1586.1,3590.3,-1587.0,3581.0,-1587.9,3571.7,-1588.9,3562.3,-1589.8,3553.0,-1590.9,3545.6,-1596.2],[3548.9,-1604.3,3550.9,-1612.8,3552.8,-1621.3,3554.8,-1629.8,3556.8,-1638.3,3559.6,-1646.6,3562.4,-1654.8,3565.3,-1663.1,3568.1,-1671.3,3571.0,-1679.6,3577.4,-1684.6,3586.0,-1682.8,3594.4,-1680.6,3602.9,-1678.5,3611.4,-1676.3,3619.8,-1674.2,3628.3,-1672.0,3636.8,-1669.9,3645.2,-1667.7,3653.7,-1665.6,3662.2,-1663.4,3670.6,-1661.3,3679.1,-1659.1,3687.5,-1656.9,3691.8,-1649.9,3692.5,-1641.2,3693.2,-1632.4,3693.9,-1623.7,3694.6,-1615.0,3695.3,-1606.3,3696.0,-1597.6,3691.2,-1591.0,3682.5,-1590.5,3673.7,-1590.3,3665.0,-1590.1,3656.3,-1589.9,3647.5,-1589.7,3638.8,-1589.5,3630.1,-1589.2,3621.3,-1589.0,3612.6,-1589.8,3603.9,-1590.7,3595.3,-1591.5,3586.6,-1592.4,3577.9,-1593.3,3569.2,-1594.2,3560.5,-1595.1,3552.0,-1596.7],[3554.8,-1603.1,3556.6,-1610.8,3558.4,-1618.6,3560.1,-1626.3,3561.9,-1634.1,3564.2,-1641.7,3566.8,-1649.2,3569.4,-1656.7,3572.0,-1664.2,3574.6,-1671.7,3577.8,-1678.6,3585.5,-1676.7,3593.2,-1674.8,3600.9,-1672.8,3608.6,-1670.8,3616.3,-1668.9,3624.0,-1666.9,3631.8,-1665.0,3639.5,-1663.0,3647.2,-1661.1,3654.9,-1659.1,3662.6,-1657.1,3670.3,-1655.2,3678.0,-1653.2,3685.6,-1651.0,3686.3,-1643.1,3687.0,-1635.2,3687.6,-1627.3,3688.3,-1619.4,3688.9,-1611.4,3689.5,-1603.5,3688.5,-1596.7,3680.5,-1596.5,3672.6,-1596.3,3664.6,-1596.1,3656.7,-1595.9,3648.7,-1595.7,3640.8,-1595.5,3632.8,-1595.3,3624.9,-1595.1,3617.0,-1595.4,3609.1,-1596.2,3601.1,-1597.0,3593.2,-1597.8,3585.3,-1598.6,3577.4,-1599.4,3569.5,-1600.2,3561.6,-1601.0],[3563.1,-1607.9,3564.6,-1614.5,3566.2,-1621.2,3567.7,-1627.8,3569.2,-1634.5,3571.4,-1641.0,3573.6,-1647.4,3575.9,-1653.9,3578.1,-1660.4,3580.3,-1666.8,3584.5,-1669.8,3591.1,-1668.1,3597.7,-1666.4,3604.3,-1664.7,3611.0,-1663.0,3617.6,-1661.3,3624.2,-1659.7,3630.8,-1658.0,3637.4,-1656.3,3644.1,-1654.6,3650.7,-1652.9,3657.3,-1651.3,3663.9,-1649.6,3670.6,-1647.9,3677.2,-1646.2,3679.5,-1640.9,3680.0,-1634.1,3680.6,-1627.2,3681.1,-1620.4,3681.7,-1613.6,3682.3,-1606.8,3679.0,-1603.4,3672.1,-1603.3,3665.3,-1603.1,3658.5,-1602.9,3651.6,-1602.8,3644.8,-1602.6,3638.0,-1602.4,3631.1,-1602.3,3624.3,-1602.1,3617.5,-1602.3,3610.7,-1603.0,3603.9,-1603.7,3597.1,-1604.4,3590.3,-1605.1,3583.5,-1605.8,3576.7,-1606.5,3569.9,-1607.2]]],"C1":[[3744.4,-1615.9,3746.4,-1618.6,3749.1,-1620.5,3752.1,-1621.9,3755.4,-1622.6,3758.6,-1623.4,3761.9,-1624.1,3765.2,-1624.3,3768.5,-1623.6,3771.7,-1622.9,3775.0,-1622.2,3778.3,-1621.5,3781.5,-1620.8,3784.8,-1620.1,3788.1,-1619.4,3791.3,-1618.6,3794.4,-1617.3,3797.4,-1616.0,3800.5,-1614.6,3803.5,-1613.2,3805.5,-1610.6,3806.1,-1607.3,3806.6,-1604.0,3807.0,-1600.7,3807.2,-1597.4,3806.8,-1594.1,3806.4,-1590.7,3805.0,-1587.7,3803.3,-1584.9,3801.5,-1582.0,3799.3,-1579.6,3796.2,-1578.5,3792.9,-1578.2,3789.6,-1577.9,3786.2,-1577.6,3782.9,-1577.8,3779.6,-1578.4,3776.3,-1579.0,3773.1,-1579.5,3769.8,-1580.1,3766.5,-1580.7,3763.2,-1581.3,3759.9,-1581.9,3756.8,-1583.1,3753.8,-1584.5,3750.7,-1585.9,3747.7,-1587.3,3744.7,-1588.7,3741.8,-1590.3,3740.0,-1593.1,3740.0,-1596.4,3740.7,-1599.7,3741.3,-1603.0,3742.0,-1606.2,3742.6,-1609.5,3743.3,-1612.8],[[3739.6,-1650.8,3747.6,-1648.6,3755.7,-1646.4,3763.8,-1644.3,3771.9,-1642.1,3779.9,-1639.9,3788.0,-1637.7,3796.1,-1635.6,3804.2,-1633.4,3812.3,-1631.2,3820.3,-1629.0,3828.4,-1626.8,3836.5,-1624.7,3844.6,-1622.5,3852.6,-1620.3,3860.7,-1618.1,3868.7,-1615.5,3873.9,-1609.2,3874.1,-1601.0,3873.0,-1592.7,3871.8,-1584.4,3869.6,-1576.4,3863.1,-1571.4,3854.8,-1570.3,3846.5,-1569.3,3838.2,-1568.4,3829.8,-1567.4,3821.5,-1566.5,3813.2,-1565.5,3804.9,-1564.6,3796.6,-1564.7,3788.4,-1566.5,3780.3,-1568.3,3772.1,-1570.0,3763.9,-1571.8,3755.7,-1573.6,3747.5,-1575.3,3739.4,-1577.1,3731.4,-1579.6,3726.3,-1586.0,3725.6,-1594.3,3725.4,-1602.7,3725.2,-1611.0,3724.9,-1619.4,3724.7,-1627.8,3724.5,-1636.1,3725.6,-1644.3,3731.4,-1650.1],[3738.4,-1645.9,3745.8,-1643.9,3753.3,-1641.9,3760.7,-1639.9,3768.2,-1637.9,3775.6,-1635.9,3783.0,-1633.9,3790.5,-1631.9,3797.9,-1629.9,3805.4,-1627.9,3812.8,-1625.9,3820.3,-1623.9,3827.7,-1621.8,3835.2,-1619.8,3842.6,-1617.8,3850.1,-1615.8,3857.5,-1613.8,3864.9,-1611.8,3869.5,-1606.1,3868.7,-1598.4,3867.6,-1590.8,3866.5,-1583.2,3862.8,-1576.8,3855.3,-1575.4,3847.7,-1574.5,3840.0,-1573.6,3832.3,-1572.7,3824.7,-1571.9,3817.0,-1571.0,3809.3,-1570.1,3801.7,-1569.2,3794.1,-1570.4,3786.6,-1572.0,3779.0,-1573.7,3771.5,-1575.3,3763.9,-1576.9,3756.4,-1578.5,3748.9,-1580.2,3741.3,-1581.8,3733.9,-1583.9,3730.7,-1590.5,3730.5,-1598.2,3730.3,-1605.9,3730.1,-1613.6,3729.9,-1621.3,3729.7,-1629.0,3729.5,-1636.7,3731.3,-1644.0],[3736.9,-1640.1,3743.6,-1638.3,3750.3,-1636.5,3757.0,-1634.7,3763.7,-1632.9,3770.4,-1631.1,3777.1,-1629.3,3783.8,-1627.5,3790.4,-1625.7,3797.1,-1623.9,3803.8,-1622.1,3810.5,-1620.3,3817.2,-1618.5,3823.9,-1616.7,3830.6,-1614.9,3837.3,-1613.1,3843.9,-1611.3,3850.6,-1609.5,3857.3,-1607.6,3863.6,-1605.3,3862.7,-1598.4,3861.7,-1591.6,3860.7,-1584.7,3856.0,-1581.5,3849.1,-1580.7,3842.2,-1579.9,3835.3,-1579.1,3828.4,-1578.3,3821.6,-1577.5,3814.7,-1576.7,3807.8,-1576.0,3800.9,-1575.2,3794.1,-1576.5,3787.4,-1578.0,3780.6,-1579.5,3773.8,-1580.9,3767.0,-1582.4,3760.3,-1583.8,3753.5,-1585.3,3746.7,-1586.8,3740.0,-1588.2,3736.7,-1592.8,3736.5,-1599.8,3736.3,-1606.7,3736.1,-1613.6,3735.9,-1620.5,3735.7,-1627.5,3735.6,-1634.4],[3742.6,-1631.3,3748.2,-1629.8,3753.9,-1628.3,3759.5,-1626.8,3765.1,-1625.3,3770.7,-1623.8,3776.3,-1622.3,3781.9,-1620.7,3787.5,-1619.2,3793.1,-1617.7,3798.7,-1616.2,3804.3,-1614.7,3809.9,-1613.2,3815.6,-1611.7,3821.2,-1610.1,3826.8,-1608.6,3832.4,-1607.1,3838.0,-1605.6,3843.6,-1604.1,3849.2,-1602.6,3854.8,-1601.1,3855.3,-1596.2,3854.4,-1590.4,3850.5,-1587.9,3844.7,-1587.2,3838.9,-1586.6,3833.2,-1585.9,3827.4,-1585.2,3821.6,-1584.6,3815.8,-1583.9,3810.1,-1583.3,3804.3,-1582.6,3798.6,-1582.7,3792.9,-1584.0,3787.2,-1585.2,3781.5,-1586.4,3775.9,-1587.6,3770.2,-1588.9,3764.5,-1590.1,3758.8,-1591.3,3753.1,-1592.5,3747.5,-1593.8,3743.6,-1596.5,3743.4,-1602.3,3743.3,-1608.1,3743.1,-1613.9,3742.9,-1619.7,3742.8,-1625.5]]],"deck":[3529.8,-1583.4,3536.6,-1590.7,3544.9,-1594.7,3554.9,-1593.9,3564.9,-1593.2,3574.9,-1592.4,3584.9,-1591.7,3594.9,-1590.9,3604.9,-1590.1,3614.9,-1589.4,3624.9,-1589.1,3634.9,-1589.4,3644.9,-1589.6,3655.0,-1589.9,3665.0,-1590.1,3675.0,-1590.3,3685.0,-1590.6,3695.0,-1590.8,3704.9,-1589.9,3714.2,-1586.2,3723.6,-1582.7,3733.4,-1581.0,3743.3,-1579.2,3753.2,-1577.4,3763.0,-1575.7,3772.9,-1573.9,3782.8,-1572.1,3792.6,-1570.3,3802.5,-1569.3,3812.5,-1570.5,3822.4,-1571.6,3832.4,-1572.8,3842.3,-1574.0,3852.3,-1575.2,3862.2,-1576.3,3867.7,-1582.8,3868.7,-1592.7,3869.7,-1602.7,3870.7,-1612.7,3878.2,-1615.0,3884.3,-1609.0,3882.1,-1599.3,3879.8,-1589.5,3877.6,-1579.7,3875.3,-1570.0,3872.9,-1560.2,3863.4,-1558.0,3853.5,-1556.9,3843.5,-1555.8,3833.5,-1554.7,3823.6,-1553.6,3813.6,-1552.5,3803.7,-1551.4,3793.7,-1552.0,3783.8,-1553.6,3773.9,-1555.1,3764.0,-1556.7,3754.1,-1558.3,3744.2,-1559.9,3734.3,-1561.4,3724.4,-1563.0,3714.5,-1564.6,3704.6,-1565.6,3694.6,-1566.4,3684.6,-1567.3,3674.6,-1568.1,3664.6,-1568.9,3654.6,-1569.8,3644.7,-1570.6,3634.6,-1571.1,3624.6,-1571.4,3614.6,-1571.6,3604.6,-1571.9,3594.6,-1572.1,3584.6,-1572.4,3574.5,-1572.6,3564.5,-1572.9,3554.6,-1574.0,3544.7,-1575.8,3534.9,-1577.7],"br":[3689.2,-1647.8,3695.1,-1643.6,3701.0,-1639.5,3707.1,-1636.0,3714.3,-1636.0,3721.4,-1636.0,3727.9,-1639.0,3734.4,-1642.2,3740.0,-1641.7,3740.0,-1634.5,3740.0,-1627.3,3740.0,-1620.1,3740.0,-1613.0,3740.0,-1605.8,3736.5,-1602.0,3730.2,-1605.5,3723.9,-1609.0,3717.0,-1610.0,3709.8,-1610.0,3702.8,-1608.7,3696.1,-1606.1,3689.5,-1603.4,3686.0,-1607.5,3686.0,-1614.6,3686.0,-1621.8,3686.0,-1629.0,3686.0,-1636.2,3686.0,-1643.4]};
 const mt=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.7},o));
 const cv=document.createElement('canvas');cv.width=64;cv.height=128;{const g=cv.getContext('2d');const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#7d9dbd');gr.addColorStop(.5,'#5f82a8');gr.addColorStop(1,'#7d9dbd');g.fillStyle=gr;g.fillRect(0,0,64,128);
   g.fillStyle='rgba(30,52,80,.35)';for(let y=0;y<128;y+=32)g.fillRect(0,y,64,5);g.strokeStyle='#d5e2ec';g.lineWidth=6;g.beginPath();g.moveTo(0,0);g.lineTo(32,64);g.lineTo(0,128);g.moveTo(64,0);g.lineTo(32,64);g.lineTo(64,128);g.stroke()}   /* 菱格＝鱗片狀斜撐外框 */
 const tx=new T.CanvasTexture(cv);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.encoding=T.sRGBEncoding;tx.anisotropy=8;
 /* 夜間：逐層隨機亮的辦公室窗燈，菱格外框淡淡發亮（完工前的示意） */
 const nx=document.createElement('canvas');nx.width=256;nx.height=512;{const g=nx.getContext('2d');g.fillStyle='#02060a';g.fillRect(0,0,256,512);let q=7;const rn=()=>(q=q*16807%2147483647)/2147483647;for(let y=0;y<16;y++){const on=.12+rn()*.45;for(let x=0;x<16;x++)if(rn()<on){g.fillStyle=['#ffe6b8','#fff3da','#dfeaff'][rn()*3|0];g.globalAlpha=.3+rn()*.6;g.fillRect(x*16+1,y*32+10,14,15)}}g.globalAlpha=.5;g.strokeStyle='#9fd0ff';g.lineWidth=2.5;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=i*64,Y=j*128;g.beginPath();g.moveTo(X,Y);g.lineTo(X+32,Y+64);g.lineTo(X,Y+128);g.moveTo(X+64,Y);g.lineTo(X+32,Y+64);g.lineTo(X+64,Y+128);g.stroke()}}
 const nt=new T.CanvasTexture(nx);nt.wrapS=nt.wrapT=T.RepeatWrapping;nt.encoding=T.sRGBEncoding;nt.anisotropy=8;
 const gl=fresnelGlass(new T.MeshStandardMaterial({map:tx,roughness:.25,metalness:.1,emissive:0xffffff,emissiveIntensity:0}),{refl:.8,edge:.2});
 /* r128 的貼圖共用一組縮放，窗燈要放大 4 倍，所以在著色器裡另外取樣 */
 {const u={value:0},o=gl.onBeforeCompile;gl.onBeforeCompile=(sh,rr)=>{if(o)o.call(gl,sh,rr);sh.uniforms.uNt={value:nt};sh.uniforms.uNk=u;sh.fragmentShader='uniform sampler2D uNt;uniform float uNk;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n if(uNk>0.)totalEmissiveRadiance+=pow(texture2D(uNt,vUv*.25).rgb,vec3(2.2))*uNk;')};const k0=gl.customProgramCacheKey;gl.customProgramCacheKey=()=>'twin'+(k0?k0.call(gl).length:'');let e=0;const en={get emissiveIntensity(){return e},set emissiveIntensity(v){e=v;u.value=v*1.1}};nightMats.push(en);NP.dim(en,[1,.35,.1])}
 const crn=new T.MeshStandardMaterial({color:0xdfeaf2,roughness:.3,transparent:true,opacity:.6,side:T.DoubleSide}),
  band=mt('#ece6dc'),pg=mt('#a9b9bd',{roughness:.3}),cop=mt('#a88a70',{roughness:.45}),grn=mt('#7da04f'),cap=mt('#c5cbd0');
 [band,pg,cop,grn,cap].forEach(m=>dimN(m,.5));
 const cen=r=>{let x=0,z=0;const n=r.length/2;for(let i=0;i<n;i++){x+=r[2*i];z+=r[2*i+1]}return[x/n,z/n]};
 /* 輪廓放樣：lv=[[高, 縮放]…]，uv 依周長 6.5 m、高 12 m 一格 */
 const loft=(r,lv,m,top)=>{const n=r.length/2,[X,Z]=cen(r),P=[],U=[],I=[];let per=0;const ac=[0];for(let i=0;i<n;i++){const j=(i+1)%n;per+=Math.hypot(r[2*j]-r[2*i],r[2*j+1]-r[2*i+1]);ac.push(per)}const rep=Math.round(per/6.5)/per;
   lv.forEach(([y,k])=>{for(let i=0;i<=n;i++){const j=i%n;P.push(X+(r[2*j]-X)*k,y,Z+(r[2*j+1]-Z)*k);U.push(ac[i]*rep,y/12)}});
   for(let a=0;a<lv.length-1;a++)for(let i=0;i<n;i++){const p=a*(n+1)+i,q=p+n+1;I.push(p,p+1,q,p+1,q+1,q)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
   /* 面朝外：依第一圈方向決定 */
   let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=r[2*i]*r[2*j+1]-r[2*j]*r[2*i+1]}if(A>0)for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}
   g.setIndex(I);g.computeVertexNormals();add(g,m,0,0,0);
   if(top){const[y,k]=lv[lv.length-1],s=new T.Shape();for(let i=0;i<n;i++){const x=X+(r[2*i]-X)*k,z=Z+(r[2*i+1]-Z)*k;i?s.lineTo(x,-z):s.moveTo(x,-z)}const t=add(new T.ShapeGeometry(s),top,0,y,0);t.rotation.x=-Math.PI/2}};
 const slab=(r,y,h,m,top)=>loft(r,[[y,1],[y+h,1]],m,top);
 const tw=(q,H)=>{const[r,pd]=q,pr=[];for(let i=0;i<=16;i++){const t=i/16,y=14+(H-26)*t;pr.push([y,t<.3?.96+.04*Math.sin(t/.3*Math.PI/2):1-.2*Math.pow((t-.3)/.7,1.7)])}
   loft(r,pr,gl,cap);const k=pr[16][1];loft(r,[[H-12,k],[H-3,k*.985],[H,k*.98]],crn);
   const hs=[0,16,30,44,58];pd.forEach((p,i)=>{slab(p,hs[i]+.2,hs[i+1]-hs[i]-2.2,i===1?cop:pg);slab(p,hs[i+1]-2,2,band,grn)});
   return{c:cen(r),r,k:y=>{const t=Math.max(0,Math.min(1,(y-14)/(H-26)));return t<.3?.96+.04*Math.sin(t/.3*Math.PI/2):1-.2*Math.pow((t-.3)/.7,1.7)}}};
 const d=tw(Q.D1,360),c=tw(Q.C1,280);
 slab(Q.deck,9,2.4,band,grn);slab(Q.br,24,1.6,band);slab(Q.br,25.6,7,pg);slab(Q.br,32.6,1.8,band,grn);                 // 南側長廊平台、兩棟之間的空中平台（跨重慶北路）
 {const n=Q.deck.length/2;for(let i=0;i<n;i+=4)add(new T.CylinderGeometry(.7,.7,9,6),band,Q.deck[2*i]*.985+cen(Q.deck)[0]*.015,4.5,Q.deck[2*i+1]*.985+cen(Q.deck)[1]*.015)}
 {const pt=[];for(const[,pd]of[Q.D1,Q.C1])pd.forEach((p,l)=>{const[X,Z]=cen(p),y=[16,30,44,58][l];for(let i=0;i<48;i+=2)pt.push([X+(p[2*i]-X)*.95,y,Z+(p[2*i+1]-Z)*.95])});
  for(let i=0;i<Q.br.length/2;i+=2)pt.push([Q.br[2*i],34.4,Q.br[2*i+1]]);const g=new T.InstancedMesh(crownGeo('far'),LEAFV,pt.length),o=new T.Object3D(),cl=new T.Color();
  pt.forEach((p,i)=>{o.position.set(p[0],p[1]+2.2,p[2]);o.scale.set(3,2.8,3);o.updateMatrix();g.setMatrixAt(i,o.matrix);cl.setHSL(.27,.36,.27+(i%5)*.015).convertSRGBToLinear();g.setColorAt(i,cl)});g.frustumCulled=false;S.add(g);window.TWGRN=g /* 裙樓還沒蓋時不畫，見 js/years.js */}
 window.TW_D1=d.c;window.TW_C1=c.c;window.TWX=[d,c];
}
/* ---------- 周邊地標建築（高度依維基百科新北市／臺北市高樓列表；位置依地址與地圖概略換算） ---------- */
const LMK=[];
{const mat=(c,m=.6,r=.25)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:0xffd9a0,emissiveIntensity:0}),G={blue:mat(0x5f87a6),teal:mat(0x6f9aa0),dark:mat(0x3d4652,.5,.35),light:mat(0xd9d6cf,.2,.6),gold:mat(0x9b8358,.7,.3),white:mat(0xf2f0ea,.1,.6),red:mat(0xa8423a,.1,.7),green:mat(0x3f7a5a,.2,.5),blueR:mat(0x2f5fa0,.3,.4),yellow:mat(0xd9a23c,.25,.45),redC:mat(0xb3352c,.1,.7),cream:mat(0xeadfc6,.1,.7),blueT:mat(0x1d4d9c,.15,.55),goldT:mat(0xd6b04a,.8,.3)};
 /* 夜景：一格一格的窗燈（原本整面發亮，晚上像一塊白板） */
 const wl=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,128);for(let i=0;i<8;i++)for(let j=0;j<16;j++)if((i*5+j*3+(i^j)*7)%11<4){g.fillStyle=(i+j)%3?'#c9a878':'#8d7a60';g.fillRect(i*8+2,j*8+2,4,4)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,5);return t})();
 Object.values(G).forEach(m=>{m.emissiveMap=wl;nightMats.push(m);NP.win(m,8,16,'office')});
 const B=(x,z,w,d,h,m,y=0,ry=0)=>{const o=add(new T.BoxGeometry(w,h,d),m,x,y+h/2,z);o.rotation.y=ry;return o};
 // 截頭方錐（屋頂、斜牆）：底 w0×d0、頂 w1×d1
 const FR=(x,y,z,w0,d0,w1,d1,h,m)=>{const g=new T.BoxGeometry(1,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)>0;p.setXYZ(i,p.getX(i)*(t?w1:w0),(p.getY(i)+.5)*h,p.getZ(i)*(t?d1:d0))}g.computeVertexNormals();return add(g,m,x,y,z)};
 /* LX：直接給世界座標與方位（位置、大小取自 OSM 輪廓，2026/12/23 核對後改正） */
 const LX=(name,x,z,deg,f)=>{const top=f(x,z,-deg*Math.PI/180);LMK.push({name,x,z,top})};
 const L=(name,lat,lon,f)=>{const[x,z]=GEO(lat,lon);const top=f(x,z);LMK.push({name,x,z,top})};
 // 板橋
 LX('百揚大樓（220.6 m）',-958,2357,-31,(x,z,a)=>{B(x,z,66,58,14,G.light,0,a);B(x,z,40,40,190,G.blue,0,a);B(x,z,30,30,23,G.blue,190,a);add(new T.CylinderGeometry(.6,2,20,8),G.light,x,223,z);return 222});
 LMK.push({name:'新巨蛋（B棟 189 m）',x:-740,z:1207,top:191});   /* 量體在 js/southwest.js */
 LX('板信雙子星（183 m）',-1346,2456,-51,(x,z,a)=>{B(x,z,99,38,14,G.light,0,a);B(-1329,2434,36,34,168,G.dark,0,a);B(-1329,2434,24,20,8,G.gold,168,a);add(new T.CylinderGeometry(.5,1.8,14,8),G.light,-1329,183,2434);B(-1364,2479,30,29,123,G.light,0,a);return 186});
 LX('新北市政府（140.5 m）',-1127,2426,141,(x,z,a)=>{B(x,z,150,70,18,G.light,0,a);const c=Math.cos(a),q=Math.sin(a);for(const k of[-1,1])B(x+c*k*16,z-q*k*16,20,46,130,G.light,0,a);B(x,z,52,46,10,G.light,130,a);B(x,z,12,46,22,G.white,118,a);return 143});
 LX('板橋凱撒大飯店（141 m）',-1410,2531,-51,(x,z,a)=>{B(x,z,74,23,141,G.teal,0,a);return 143});
 LX('板橋車站（117 m）',-1287,2223,128,(x,z,a)=>{B(x,z,190,116,26,G.light,0,a);B(x,z,60,40,91,G.blueR,26,a);return 119});
 /* 以下幾棟 2026/12/23 用 OSM 輪廓與門牌重新對過位置（原本是概略座標）；旅館棟、裙樓高度為推估 */
 LX('馥華艾美（172 m）',-547,2297,-27,(x,z,a)=>{B(x,z,50,24,172,G.gold,0,a);B(x,z,30,16,5,G.white,172,a);B(-610,2298,38,72,24,G.light,0,a);B(-606,2304,32,40,94,G.gold,24,a);return 178});
 // 三重
 LX('群光電子總部（181.6 m）',-381,-2482,0,(x,z,a)=>{B(x,z,60,63,24,G.light,0,a);B(x,z,48,46,146,G.blue,24,a);B(x,z,32,30,12,G.light,170,a);return 182});
 LX('捷運三重站聯開（145 m）',703,-2323,-13,(x,z,a)=>{B(736,-2332,116,40,16,G.light,0,a);B(x,z,28,26,145,G.teal,0,a);B(737,-2336,28,26,134,G.teal,0,a);B(771,-2341,28,26,127,G.light,0,a);return 147});
 LX('麗寶之星 T1（140 m）',1730,-2144,-12,(x,z,a)=>{for(const[p,q,h]of[[0,0,140],[20,-4,137],[-19,4,137]])B(x+p,z-q,18,26,h,G.light,0,a);return 142});
 // 新莊
 L('遠雄九五（184 m）',25.060054,121.452093,(x,z)=>{B(x,z,34,34,176,G.light);B(x,z,22,22,8,G.gold,176);return 186});
 LX('宏匯 i-Tower（180.6 m）',-1745,-2676,0,(x,z,a)=>{B(-1760,-2617,71,71,40,G.dark,0,a);B(x,z,43,47,180,G.blue,0,a);return 182});
 L('中悅天匯（123.5 m）',25.0588,121.4505,(x,z)=>{B(x,z,30,26,123.5,G.light);return 125});
 // 臺北市
 LX('新光摩天大樓（244 m）',3898,-1300,0,(x,z)=>{   // 郭茂林（KMG）1993：粉米色花崗石垂直肋柱、深古銅灰凹窗、13F裙樓、16F空中大廳、46F觀景層、階梯收束金字塔冠
  const mkSk=(isNight)=>{
    const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');
    let sd=1993;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
    if(isNight){
      g.fillStyle='#060709';g.fillRect(0,0,256,256);
      for(let r=0;r<16;r++){const lit=.18+rn()*.35;for(let k=0;k<16;k++)if(rn()<lit){g.fillStyle=['#ffd9a0','#ffebb8','#e4ecff'][(rn()*3)|0];g.globalAlpha=.35+rn()*.55;g.fillRect(k*16+3,r*16+4,10,8)}}
      g.globalAlpha=1;
    }else{
      const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#c6ab96');gr.addColorStop(1,'#ab8e7a');
      g.fillStyle=gr;g.fillRect(0,0,256,256);
      // 細緻花崗石橫向樓層帶與深古銅灰凹窗格
      for(let r=0;r<16;r++){
        const y=r*16;
        g.fillStyle='rgba(92,70,58,.24)';g.fillRect(0,y,256,1.5);
        for(let k=0;k<16;k++){
          const cx=k*16;
          g.fillStyle='#3c3a3e';g.fillRect(cx+2.5,y+3.5,11,9);
          g.fillStyle='rgba(128,154,174,.32)';g.fillRect(cx+3.5,y+4.5,9,3.5);
          g.fillStyle='rgba(255,244,232,.18)';g.fillRect(cx,y,2,16);
        }
      }
      g.fillStyle='rgba(98,74,60,.28)';for(let k=0;k<4;k++)g.fillRect(k*64-1,0,3,256);
    }
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t;
  };
  const dT=mkSk(0),nT=mkSk(1);dT.repeat.set(1,2);nT.repeat.set(1,2);
  const S1=new T.MeshStandardMaterial({map:dT,roughness:.62,metalness:.06,emissive:0xffffff,emissiveIntensity:0,emissiveMap:nT});
  const ST=new T.MeshStandardMaterial({color:0xb89b86,roughness:.68,metalness:.05});
  const S2=new T.MeshStandardMaterial({color:0x856a5b,roughness:.72,metalness:.08});
  const GL=fresnelGlass(new T.MeshStandardMaterial({color:0x32404a,roughness:.22,metalness:.35,emissive:0xffdca0,emissiveIntensity:0,emissiveMap:wl}),{refl:.65,edge:.25});
  nightMats.push(S1,GL);NP.win(S1,12,16,'office');NP.win(GL,8,16,'office');dimN(ST,.48);dimN(S2,.45);
  /* 夜間上半部漸層暖金投光 */
  {const u={value:0};for(const m of[S1,ST,S2]){const a=m.onBeforeCompile,q=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey():'';m.onBeforeCompile=(s,r)=>{if(a)a.call(m,s,r);s.uniforms.uFl=u;s.vertexShader='varying float vWy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWy=(modelMatrix*vec4(position,1.)).y;');s.fragmentShader='uniform float uFl;varying float vWy;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.,.58,.22)*uFl*(.18*smoothstep(115.,202.,vWy)+.42*smoothstep(202.,234.,vWy));')};m.customProgramCacheKey=()=>q+'skfl'}
   let e=0;const en={get emissiveIntensity(){return e},set emissiveIntensity(v){e=v;u.value=v/.75}};nightMats.push(en);NP.dim(en,[1,.8,0])}
  // 1–13F 新光三越站前店裙樓：花崗岩站前廣場大階梯、挑高圓柱門廊、暖光精品櫥窗、「新光三越」經典紅底招牌、13F 退縮露台
  const mkSign=(isNight)=>{
    const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');
    g.fillStyle=isNight?'#9e1717':'#b72020';g.fillRect(0,0,256,64);
    g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=3;g.strokeRect(3,3,250,58);
    g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';
    g.font='bold 31px "Noto Sans TC","PingFang TC",sans-serif';g.fillText('新光三越',128,26);
    g.font='bold 10.5px sans-serif';g.fillText('SHIN KONG MITSUKOSHI',128,50);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t;
  };
  const mkShop=(isNight)=>{
    const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');
    g.fillStyle=isNight?'#111013':'#2a3036';g.fillRect(0,0,256,64);
    for(let i=0;i<4;i++){
      const x=i*64+6;
      const gr=g.createLinearGradient(0,10,0,58);
      if(isNight){gr.addColorStop(0,'#fff0cc');gr.addColorStop(1,'#c98c44')}
      else{gr.addColorStop(0,'#7c8d9c');gr.addColorStop(.55,'#455159');gr.addColorStop(1,'#8c7a62')}
      g.fillStyle=gr;g.fillRect(x,10,52,46);
      g.fillStyle=isNight?'rgba(255,255,255,.45)':'rgba(255,255,255,.22)';g.fillRect(x+4,12,8,42);
      g.fillStyle='#9e826e';g.fillRect(x-6,0,6,64);
    }
    const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t;
  };
  const signM=new T.MeshStandardMaterial({map:mkSign(0),roughness:.4,emissive:0xffffff,emissiveMap:mkSign(1),emissiveIntensity:0});
  const shopM=new T.MeshStandardMaterial({map:mkShop(0),roughness:.25,metalness:.2,emissive:0xffffff,emissiveMap:mkShop(1),emissiveIntensity:0});
  const GOLD=new T.MeshStandardMaterial({color:0xc9a86a,roughness:.35,metalness:.65});
  const PLZ=new T.MeshStandardMaterial({color:0xc9c1b4,roughness:.92});
  const GRN=new T.MeshStandardMaterial({color:0x5f7f48,roughness:.9});
  nightMats.push(signM,shopM);NP.dim(signM,[1,.88,.35]);NP.dim(shopM,[1,.9,.2]);dimN(PLZ,.5);dimN(GRN,.45);dimN(GOLD,.6);
  // 站前廣場花崗岩鋪面、三階大台階與東西景觀花台
  B(x,z-36,80,18,.42,PLZ,0);
  B(x,z-31.2,40,3.2,.55,ST,0);B(x,z-29.8,38,2.2,1.1,ST,0);B(x,z-28.8,36,1.4,1.65,ST,0);
  for(const sx of[-1,1]){
    B(x+sx*29,z-37,14,6,1.0,ST,0.3);B(x+sx*29,z-37,12.4,4.4,.3,GRN,1.25);
    add(new T.CylinderGeometry(.25,.35,2.8,6),S2,x+sx*29,2.8,z-37);
    add(new T.DodecahedronGeometry(2.3),GRN,x+sx*29,5.0,z-37);
  }
  // 裙樓本體＋1–2F 四周暖光精品櫥窗
  B(x,z,70,56,42,S1,0);B(x,z,72,58,3,ST,0);B(x,z,71.4,57.4,1.2,S2,41.6);
  for(const sx of[-1,1])for(const sz of[-1,1])B(x+sx*33.5,z+sz*26.5,5,5,42.5,ST,0);
  B(x,z-28.25,64,.4,7.6,shopM,1.6);B(x,z+28.25,64,.4,7.6,shopM,1.6);
  B(x-35.25,z,.4,50,7.6,shopM,1.6);B(x+35.25,z,.4,50,7.6,shopM,1.6);
  // 忠孝西路北側正門挑高玻璃門廳、粉米石材圓柱與雙層金屬雨遮
  B(x,z-28.6,26,1.4,12.8,GL,1.6);
  for(const cx of[-10.5,-3.8,3.8,10.5])add(new T.CylinderGeometry(.72,.82,11.6,12),ST,x+cx,7.4,z-30.2);
  B(x,z-31.2,30,6.2,.95,S2,9.2);B(x,z-31.4,30.6,6.6,.38,GOLD,9.7);
  // 「新光三越」經典紅底白字看板（北面正門上方＋西面側牆）
  B(x,z-28.55,23.5,.55,5.8,signM,18.2);
  const wSign=add(new T.BoxGeometry(.55,5.2,20),signM,x-35.55,20.8,z-12);wSign.name='sk-sign-w';
  // 13F 退縮空中露台與矮綠化帶
  B(x,z,62,48,8,S1,42);B(x,z,63.2,49.2,1.2,ST,49.5);
  for(const sz of[-1,1])B(x,z+sz*27.4,67,1.4,1.1,GRN,42.7);
  // 14–45F 主塔身（46×38 m）＋四隅雙階切角花崗石柱肋＋16F 空中大廳深玻璃帶
  B(x,z,46,38,162,S1,50);
  B(x,z,46.6,38.6,7,GL,63);B(x,z,47.2,39.2,1.1,ST,62.4);B(x,z,47.2,39.2,1.1,ST,69.8);
  for(const sx of[-1,1])for(const sz of[-1,1]){
    B(x+sx*21.8,z+sz*17.8,6.2,6.2,163,ST,50);
    B(x+sx*23.4,z+sz*18.8,3.2,4.4,162,S2,50);
  }
  for(const s of[-1,1]){
    // 四面中央內凹垂直窗帶與雙側花崗石主柱
    B(x+s*23.1,z,.55,14.5,160,GL,50);
    B(x+s*23.45,z-7.8,1.1,1.8,162,ST,50);B(x+s*23.45,z+7.8,1.1,1.8,162,ST,50);
    B(x,z+s*19.1,18.5,.55,160,GL,50);
    B(x-9.8,z+s*19.45,1.8,1.1,162,ST,50);B(x+9.8,z+s*19.45,1.8,1.1,162,ST,50);
  }
  // 46F 觀景層連續深色玻璃帶＋金屬框柱＋挑出簷口
  B(x,z,47.6,39.6,1.6,ST,211.2);
  B(x,z,45.6,37.6,7.2,GL,212.8);
  for(let i=-3;i<=3;i++)for(const s of[-1,1]){B(x+i*6.5,z+s*18.95,.7,.5,7.2,GOLD,212.8);B(x+s*22.95,z+i*5.2,.5,.7,7.2,GOLD,212.8)}
  B(x,z,48.2,40.2,1.6,ST,219.6);
  // 頂部兩層階梯退縮機房＋金色飾帶＋斜頂四坡冠＋頂針（全實心封頂）
  B(x,z,40,32,9,ST,221);B(x,z,40.8,32.8,1.1,GOLD,229.4);
  B(x,z,31,24,6.5,S2,230);B(x,z,31.8,24.8,.9,ST,236);
  FR(x,236.5,z,27,20,10,7,6.5,ST);
  FR(x,243,z,10,7,3,2,1.8,GOLD);
  add(new T.CylinderGeometry(.32,1.1,4.8,8),S2,x,247,z);
  return 249});
 /* 總統府、中正紀念堂、兩廳院：細緻模型在 js/tpelm.js，位置與尺寸照 OSM 輪廓 */
 {const o=TPELM.office();LMK.push({name:'總統府',x:o.x,z:o.z,top:o.top});const c=TPELM.cks();LMK.push({name:'中正紀念堂（70 m）',x:c.x,z:c.z,top:c.top});TPELM.gate();TPELM.park();
  const a=TPELM.hall(25.03528,121.51820,28.4,false),b=TPELM.hall(25.03703,121.51924,208.4,true);LMK.push({name:'國家戲劇院',x:a.x,z:a.z,top:a.top},{name:'國家音樂廳',x:b.x,z:b.z,top:b.top});
  /* 台北城的四座城門、鐵道部、臺北郵局、西區門戶與城門周邊地標：模型在 js/fc-core.js、js/fc-north.js，靠近才載入 */
  for(const [n,x,z,t,al,ex] of [
    ['北門（承恩門）',3488,-1496,14,'台北城 城門 臺北府城北門 北門廣場 忠孝橋引道 西區門戶',{y0:.01,r:34,vd:115,va:-2.55,ch:56}],
    ['東門（景福門）',4138,-527,16,'台北城 城門 臺北府城東門 東門圓環',{y0:.01,r:32,vd:105,va:-2.3,ch:48}],
    ['南門（麗正門）',3871,-93,16,'台北城 城門 臺北府城南門 南門圓環',{y0:.01,r:32,vd:105,va:-2.8,ch:48}],
    ['小南門（重熙門）',3171,-292,14,'台北城 城門 臺北府城小南門',{y0:.01,r:28,vd:95,va:-2.5,ch:45}],
    ['臺北車站',4071,-1504,48,'北車 台北車站 台北火車站 站前廣場',{y0:.01,r:95,vd:240,va:-2.4,ch:95}],
    ['鐵道部',3490,-1612,16,'臺灣總督府鐵道部 鐵道部園區 臺灣博物館'],
    ['臺北郵局',3520,-1440,25,'北門郵局 台北郵局'],
    ['國家攝影文化中心',3813,-1371,22,'大阪商船 忠孝西路 古蹟 西區門戶',{y0:.01,r:26,vd:88,va:-2.7,ch:42}],
    ['交八廣場・三井倉庫',3612,-1499,14,'台北記憶倉庫 三井物產 北門 西區門戶',{y0:.01,r:32,vd:92,va:-2.2,ch:44}],
    ['臺北工場',3441,-1718,18,'鐵道部 機器局 鄭州路 西區門戶 古蹟',{y0:.01,r:26,vd:85,va:-2.1,ch:40}],
    ['張榮發基金會',4254,-490,46,'東門 景福門 中山南路 國民黨舊址',{y0:.01,r:38,vd:140,va:-1.55,ch:62}],
    ['國家圖書館',4028,-369,25,'國圖 中山南路 東門',{y0:.01,r:56,vd:165,va:1.5,ch:68}],
    ['外交部',4040,-648,21,'凱達格蘭大道 東門',{y0:.01,r:40,vd:135,va:0.25,ch:58}],
    ['臺灣菸酒公賣局',4027,121,31,'專賣局 南門 麗正門 南昌路 古蹟',{y0:.01,r:48,vd:150,va:-2.5,ch:60}],
    ['司法大廈',3560,-410,32,'司法院 重慶南路 小南門 古蹟',{y0:.01,r:52,vd:165,va:1.4,ch:65}],
    ['行政院',4373,-1393,22,'臺北市役所 忠孝東路 中山南路',{y0:.01,r:44,vd:145,va:-2.4,ch:58}],
    ['監察院',4414,-1276,27,'臺北州廳 忠孝東路 中山南路 古蹟',{y0:.01,r:44,vd:145,va:-2.2,ch:62}],
    ['臺大醫院舊館',4172,-747,26,'台大醫院 西址 常德街 中山南路 古蹟',{y0:.01,r:46,vd:148,va:-2.5,ch:58}],
    ['臺大醫院東址（新院區）',4415,-742,70,'台大醫院 新院區 醫療大樓 中山南路',{y0:.01,r:56,vd:185,va:-2.35,ch:95}],
    ['臺大兒童醫院',4327,-880,100,'台大醫院 兒童醫療大樓 國家兒童醫學中心 中山南路',{y0:.01,r:42,vd:165,va:-2.25,ch:122}]
  ])LMK.push(Object.assign({name:n,x,z,top:t,a:al,mx:2600},ex))}
 NANHAI.build();   /* 歷史博物館、舊科學館、南海劇場 */
 PIER.build();   /* 三重忠孝碼頭 */
 L('圓山大飯店（87 m）',25.0789,121.5262,(x,z)=>{const y=40;   // 山坡上的宮殿式建築：紅柱紅牆、黃色琉璃重簷歇山頂，正面朝南
  FR(x,0,z+6,200,110,140,48,y+.2,G.green);B(x,z,128,32,8,G.redC,y);B(x,z,116,24,46,G.redC,y+8);
  for(let i=1;i<12;i++)B(x,z,117,25,.7,G.cream,y+8+i*3.8);                                // 各層白色欄杆
  for(let c=-5;c<=5;c++)B(x+c*10.6,z+12.6,1.6,1.4,46,G.redC,y+8);                          // 正面紅柱
  for(const s of[-1,1])B(x+s*48,z+12,18,6,46,G.redC,y+8);                                   // 兩翼凸出
  FR(x,y+54,z,130,38,114,26,5,G.yellow);B(x,z,106,20,6,G.redC,y+59);B(x,z,107,21,.8,G.cream,y+64.2);
  FR(x,y+65,z,120,32,82,3,15,G.yellow);B(x,z,84,2.4,1.8,G.yellow,y+80);for(const s of[-1,1])add(new T.ConeGeometry(1.2,4,6),G.goldT,x+s*42,y+83,z);
  return y+86});
 LX('臺北大巨蛋',8366,-900,4,(x,z,a)=>{const d=add(new T.SphereGeometry(1,40,12,0,Math.PI*2,0,Math.PI/2),G.white,x,18,z);d.scale.set(103,46,80);d.rotation.y=a;const w=add(new T.CylinderGeometry(1,1,18,40,1,true),G.light,x,9,z);w.scale.set(105,1,82);w.rotation.y=a;return 66});
 L('美麗華摩天輪（100 m）',25.0834,121.5575,(x,z)=>{B(x,z,60,40,30,G.light);const w=add(new T.TorusGeometry(35,1.4,8,40),G.red,x,65,z);for(let i=0;i<12;i++){const s=add(new T.BoxGeometry(.6,70,.6),G.light,x,65,z);s.rotation.z=i*Math.PI/12}return 102});
 LX('南山廣場（272 m）',9129,-12,91,(x,z,a)=>{   // 兩片往上收、像合掌的塔身，東側三層樓高的商場
  for(const[X,k]of[[9111,-1],[9148,1]]){const g=new T.BoxGeometry(1,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)>0,o=p.getX(i)*k>0,hz=p.getZ(i);p.setXYZ(i,(o?(t?6:19):-18)*k,(p.getY(i)+.5)*(k>0?272:262),hz*(t?34:56))}g.computeVertexNormals();add(g,G.teal,X,0,z)}
  B(9129,z,8,30,236,G.dark);B(9200,-12,54,32,24,G.light);return 274});
 LX('國泰置地廣場（212 m）',9100,-677,1,(x,z,a)=>{B(9098,-684,112,60,24,G.light,0,a);B(x,z,52,34,190,G.dark,22,a);return 214});
 /* 舊市區到信義區中段廊帶指標建築（華山1914、宏盛帝寶、SOGO復興BR4、臺北小巨蛋） */
 LX('華山 1914 文創園區',5312,-1092,13,(x,z,a)=>{
  const cs=Math.cos(a),sn=Math.sin(a),at=(u,v)=>[x+u*cs-v*sn,z+u*sn+v*cs];
  for(const[u,v,w,d,h]of[[-24,-18,32,16,8.5],[14,-22,36,16,9.5],[-18,16,28,15,8],[22,12,32,16,10]]){
   const[px,pz]=at(u,v);B(px,pz,w,d,h,G.red,0,a);
   const r=FR(px,h,pz,w+1.2,d+1.2,w+1.2,1.6,4.2,G.dark);r.rotation.y=a;
  }
  const[sx,sz]=at(-4,-32);add(new T.CylinderGeometry(1.1,2.0,26,12),G.red,sx,13,sz);add(new T.CylinderGeometry(1.3,1.2,1.4,12),G.dark,sx,26.2,sz);
  return 28});
 LX('宏盛帝寶（仁愛帝寶）',6260,-391,1,(x,z,a)=>{
  B(x,z,94,74,5.5,G.green,0,a);
  for(const[u,v,h]of[[-32,-18,86],[-11,-18,92],[11,-18,92],[32,-18,86]]){
   const px=x+u,pz=z+v;B(px,pz,17,22,h-9,G.cream,5.5,a);
   const r=FR(px,h-3.5,pz,18.2,23.2,13,17,7.5,G.dark);r.rotation.y=a;
   B(px,pz,10,12,3,G.dark,h+4,a);
  }
  return 98});
 LX('SOGO 忠孝復興館（BR4）',6715,-755,1,(x,z,a)=>{
  B(x,z,54,68,62,G.teal,0,a);
  for(let y=12;y<=56;y+=8)B(x,z,54.8,68.8,1.1,G.light,y,a);
  B(x,z,48,60,4,G.dark,62,a);
  return 66});
 LX('臺北小巨蛋',7413,-1827,8,(x,z,a)=>{
  const bw=add(new T.CylinderGeometry(1,1,24,40),G.blue,x,12,z);bw.scale.set(62,1,52);bw.rotation.y=a;
  const dm=add(new T.SphereGeometry(1,40,12,0,Math.PI*2,0,Math.PI/2),G.white,x,24,z);dm.scale.set(64,14,54);dm.rotation.y=a;
  const led=add(new T.BoxGeometry(36,11,1.6),G.blueR,x,14,z-51.5);led.rotation.y=a;
  return 38});
 /* 國父紀念館：翹起的黃瓦大屋頂 */
 LX('國父紀念館',8437,-638,0,(x,z)=>{const Y=G.yellow;B(x,z,92,92,16,G.cream);FR(x,16,z,104,104,60,60,8,Y);FR(x,24,z,60,60,34,8,7,Y);return 33});
}
{const city=[];for(let i=0;i<900;i++){const a=-1.1+rnd()*2.1,r=1800+rnd()*8200,x=Math.cos(a)*r,z=Math.sin(a)*r*.9;if(x<5300&&z>-7700||x<1500||x<14000&&z>-6100&&z<5400)continue;   // 101 周邊用 data/cityxy.js 的實際輪廓
   
   if(Math.hypot(x-T101[0],z-T101[1])<120||Math.hypot(x-TW_D1[0],z-TW_D1[1])<130||Math.hypot(x-TW_C1[0],z-TW_C1[1])<130||LMK.some(l=>Math.hypot(x-l.x,z-l.z)<170)||FUTW.some(l=>Math.hypot(x-l.x,z-l.z)<130))continue;city.push([x,z])}
 const lp=[],lc=[];let ls=17;const lr=()=>(ls=(ls*16807)%2147483647)/2147483647;
 const cg=new T.BoxGeometry(1,1,1),im=new T.InstancedMesh(cg,new T.MeshStandardMaterial({color:0xd8d6d0,roughness:.9}),city.length),o=new T.Object3D();
 city.forEach(([x,z],i)=>{const w=25+rnd()*35,h=20+rnd()*rnd()*110;o.position.set(x,h/2,z);o.scale.set(w,h,w*.8);o.updateMatrix();im.setMatrixAt(i,o.matrix);
   for(let n=Math.min(9,Math.ceil(h/9));n--;){const q=lr()*4|0,u=lr()-.5;lp.push(x+(q<2?u:(q===2?.51:-.51))*w,3+lr()*(h-4),z+(q<2?(q?.51:-.51):u)*w*.8);const b=.35+lr()*.5;lc.push(b,b*.84,b*.6)}});S.add(im);dimN(im.material,.42);
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lp,3));g.setAttribute('color',new T.Float32BufferAttribute(lc,3));const m=new T.PointsMaterial({size:1.6,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false}),q=new T.Points(g,m);q.visible=false;NP.pts(q);S.add(q);let e=0;nightMats.push({get emissiveIntensity(){return e},set emissiveIntensity(v){e=v;q.visible=v>.03;m.opacity=Math.min(1,v*1.3)}})}   /* 台北市側遠處燈點 */
 const mt=new T.MeshStandardMaterial({color:0x6f8a78,roughness:1,flatShading:true});
 }
