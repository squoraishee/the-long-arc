// A changing Thames waterfront behind the museum. Each canopy shares the two
// inner capitals of the terrace. Its centre is left open to silhouette the exhibit.
export function london(b) {
  const {i, add, rod, base, gold, blue, simple, lit, mat, cube, ball, cyl, cone} = b
  if (i < 3 || i > 5) return
  const {PI, sin, cos, abs} = Math
  const sides = [-1, 1], Z = -7.6
  const dark = 0x243048, warm = 0xffbe72, flame = 0xffecaa
  // Distant buildings use the existing unshadowed skyline batches.
  const block = (c,x,y,z,w,h,d,rot=0) => add(cube,c,x,y,z,w,h,d,rot,simple,false)
  const beam = (c,x,y,z,w,h,d,rot=0) => add(cube,c,x,y,z,w,h,d,rot,mat)
  const pane = (c,x,y,z,w,h,d,rot=0) => add(cube,c,x,y,z,w,h,d,rot,lit,false)
  const brace = (c,x,y,u,v,z,d,front=true) =>
    rod(c,[x,y,z],[u,v,z],d,cube,front?mat:simple,front)
  const orb = (c,x,y,z,r,h=r) => add(ball,c,x,y,z,r,h,r,0,lit,false)
  const barrel = (c,x,y,z,r,h,rot=0) => add(cyl,c,x,y,z,r,h,r,rot,simple,false)
  const finial = (c,x,y,z,r,h) => add(cone,c,x,y,z,r,h,r,0,simple,false)
  function arc(c,x,y,z,r,a0,a1,n,d) {
    for (let j=0;j<n;j++) {
      const a=a0+(a1-a0)*j/n, t=a0+(a1-a0)*(j+1)/n
      brace(c,x+r*cos(a),y+r*sin(a),x+r*cos(t),y+r*sin(t),z,d)
    }
  }
  if (i===3) {
    const oak = 0x723425, umber = 0x432836, russet = 0x9f4331, slate = 0x363955
    // Projecting timber bays, steep tiled gables and a pair of chimney pots.
    function house(x,z,y,w) {
      block(0x9e5e44,x,-2,z-1.8,w+1,7,5)
      for(let floor=0;floor<3;floor++) {
        const t=y-1-floor*2, a=z-.21*floor
        block(floor===1?0xe5b884:0xffedc3,x,t,a-1.7,w,2,3.4)
        block(umber,x,t-.98,a,w+.18,.22,.41)
        for(const s of sides) {
          const u=x+s*w*.26
          block(umber,x+s*(w/2-.11),t,a,.18,1.95,.18)
          block(oak,u,t,a+.03,w*.32,1.43,.12)
          for(const k of sides) for(const m of sides)
            pane((k*m===1&&floor===1)?warm:0x4c596a,u+k*w*.072,t+m*.288,a+.109,w*.111,.46,.058)
          brace(umber,x+s*w*.48,t+.07,u+s*w*.058,t+.91,a+.01,.12,false)
        }
        block(umber,x,t,a,.18,2,.18)
      }
      for (let k=0;k<13;k++) {
        const dx=(k-6)/13, h=w*(.601-abs(dx)*1.2)
        block(base,x+dx*w,y+h/2,z-1.64,w/13+.015,h,3.24)
      }
      block(umber,x,y,z,w+.2,.27,.42)
      block(umber,x,y+w*.29,z,.18,w*.59,.22)
      for (const s of sides) {
        const a=x+s*w*.27
        block(slate,a,y+w*.26,z-1.56,.877*w,.22,4.19,[0,0,-s*.876])
        brace(oak,x,y+w*.583,x+s*w*.551,y-w*.06,z+.515,.215,false)
        brace(oak,x,y,x+s*w*.255,y+w*.303,z+.12,.139,false)
        block(russet,x+s*.26,y+.77,z-2.7,.421,w*.984,.62)
        block(umber,x+s*.26,y+.83+w*.492,z-2.7,.493,.239,.71)
      }
    }
    house(-6.35,-20,6.24,4.4)
    house(6.58,-22,5.56,4.8)

    // Paired hammerbeam roofs. Their openwork roses echo the cork chambers.
    for (const s of sides) {
      const x=s*3.95, m=s*3.294
      beam(umber,x,7.14,Z,1.11,.66,1.58)
      beam(oak,x,7.5,Z,1.33,.16,1.69)
      beam(umber,x,8.16,Z,.38,1.18,.8)
      beam(oak,x,8.03,Z+.4,.14,.93,.13)
      beam(gold,x,8.33,Z,.47,.124,.93)
      beam(umber,m,8.47,Z,4.133,.266,1.623)
      beam(gold,m,8.47,Z+.817,4.133,.056,.023)
      brace(oak,x,7.22,s*1.891,8.43,Z+.11,.254)
      brace(umber,x,7.55,s*2.175,8.43,Z-.21,.196)
      brace(umber,x,7.44,s*5.17,8.43,Z+.16,.196)
      for(const k of sides){
        const pitch=.879
        beam(slate,m+k*1.19,9.683,Z,3.764,.303,2.56,[0,0,-k*pitch])
        for(const dz of [-1.25,0,1.27]){
          brace(umber,m+k*2.418,8.147,m,11.136,Z+dz,.313)
          brace(gold,m+k*2.418,8.147,m,11.136,Z+dz+.155,.055)
        }
        for(let j=0;j<6;j++) {
          const u=.213+j*.41
          beam(oak,m+k*u,11.34-1.205*u,Z,.141,.146,2.49,[0,0,-k*pitch])
        }
        brace(oak,m+k*1.497,8.52,m+k*.573,9.272,Z,.135)
      }
      beam(umber,m,11.105,Z,.302,.388,2.84)
      finial(gold,m,11.675,Z,.156,.863)
      beam(umber,m,10.587,Z,.134,.943,.36)
      for(let k=-1;k<6;k++) {
        const a=k*PI/3,x=m+(k<0?0:cos(a)*.504),y=k<0?9.442:9.442+sin(a)*.504
        arc(k<0?gold:oak,x,y,Z,.291,PI/6,PI*2+PI/6,6,.054)
      }
      arc(umber,m,9.442,Z,.855,0,PI*2,24,.124)
      arc(gold,m,9.442,Z+.064,.847,0,PI*2,24,.049)
      orb(flame,m,9.442,Z,.118)
      const v=s*2.248
      beam(umber,v,8.063,Z,.06,.599,.063)
      orb(flame,v,7.493,Z,.194,.282)
      for(const k of sides) beam(oak,v,7.493+.255*k,Z,.335,.085,.335,PI/4)
      finial(gold,v,7.898,Z,.259,.244)
    }
  }

  if (i===4) {
    const iron=0x183945, steel=0x297279, copper=0xca6136, clinker=0x85362b
    // Warehouses and banded brick flues on the opposite bank.
    for (const s of sides) {
      const x=6.811*s, z=s===1?-21:-26, y=s===1?5.124:4.21
      block(clinker,x,y/2-3,z-1.95,4.322,y+6,4)
      for(const j of [-1,0,1]) {
        const u=x+j*1.32
        block(0xb25b3c,u+.609,y/2-1,z,.17,y+1.9,.37)
        for(const k of [0,1,2]) {
          const v=y-1.32-2.03*k
          block(0x3a3544,u,v,z,.927,1.79,.256)
          for(const w of sides) for(const p of sides) {
            pane((j+k+3)%3===0?warm:0x61888d,u+.194*w,v+.361*p,z+.176,.347,.61,.083)
          }
        }
        for(const p of sides)
          brace(iron,u+.658*p,y+.05,u,y+.755,z+.231,.15,false)
      }
      for(let n=0;n<2;n++){
        const u=x-(n?.794:-.533)*s, h=(s<0?10.9:13.92)-n*3.3
        barrel(clinker,u,h/2,z-2.5,.475,h)
        for (const v of [h-.97,h-.61,h]) barrel(v===h?iron:base,u,v,z-2.5,.581,.19)
        barrel(0x463948,u,h+.19,z-2.5,.428,.349)
      }
      block(copper,x,y,z,4.411,.246,.561)
    }
    // Riveted cantilevers, one supporting a dial and one carrying the gear.
    for(const s of sides){
      const y=6.87, a0=s>0?0:PI, a1=a0+s*1.013
      for(const dz of [-.331,.331]) {
        for(const r of [3.71,4.414]) arc(iron,0,y,Z+dz,r,a0,a1,13,.178)
        arc(copper,0,y,Z+dz+.071,3.692,a0,a1,13,.08)
        arc(steel,0,y,Z+dz+.085,4.435,a0,a1,13,.094)
      }
      for(let j=0;j<12;j++) {
        const a=a0+(a1-a0)*j/12, p=a0+(a1-a0)*(j+1)/12
        const r=j%2?3.74:4.38, t=j%2?4.38:3.74
        brace(steel,r*cos(a),y+r*sin(a),t*cos(p),y+t*sin(p),Z+.29,.119)
        beam(iron,r*cos(a),y+r*sin(a),Z,.155,.193,.87,[0,0,a])
        orb(warm,r*cos(a),y+r*sin(a),Z+.466,.082)
      }
      const x=3.958*s
      beam(iron,x,7.16,Z,1.31,.511,1.42)
      beam(copper,x,7.37,Z,1.48,.138,1.59)
      for(const dx of [-.305,.305]){
        barrel(steel,x+dx,8.581,Z,.112,2.41)
        for (const v of [7.841,9.44,9.88]) barrel(copper,x+dx,v,Z,.171,.203)
        orb(flame,x+dx,10.176,Z,.103,.268)
      }
      for(const r of [1.492,1.672]){
        arc(copper,s*5.678,9.247,Z,r,s>0?PI:-PI/2,s>0?1.5*PI:0,15,.107)
        brace(copper,s*5.678,9.247-r,s*6.501,9.247-r,Z,.106)
      }
      if(s>0){
        beam(iron,6.466,7.678,Z,.142,.456,.224)
        beam(iron,6.466,7.391,Z,.49,.153,.49,PI/4)
        orb(flame,6.466,7.023,Z,.191,.308)
        beam(copper,6.466,6.71,Z,.315,.114,.315,PI/4)
      }
      brace(steel,x,7.354,s*2.469,9.19,Z,.271)
      const h=9.496, u=s*2.32
      const rim=s>0?iron:copper
      if(s>0) {
        barrel(iron,u,h,Z+.487,1.171,.433,[PI/2,0,0])
        barrel(0xffe3b0,u,h,Z+.751,.966,.123,[PI/2,0,0])
        brace(dark,u,h,u-.484,h+.257,Z+.854,.093)
        brace(dark,u,h,u+.18,h+.711,Z+.862,.059)
      } else {
        arc(iron,u,h,Z+.565,1.012,0,PI*2,27,.322)
        for (let j=0;j<8;j++) {
          const a=j*PI/4
          brace(iron,u,h,u+cos(a),h+sin(a),Z+.798,.184)
        }
        barrel(copper,u,h,Z+.687,.412,.39,[PI/2,0,0])
        barrel(iron,u,h,Z+.841,.269,.148,[PI/2,0,0])
      }
      arc(copper,u,h,Z+.808,1.031,0,PI*2,32,.087)
      for(let k=0;k<24;k++){
        const a=k*PI/12
        beam(rim,u+1.173*cos(a),h+1.173*sin(a),Z+.562,.224,.183,.421,[0,0,a])
        if(s>0 && k%2===0)beam(k%6?iron:copper,u+.806*cos(a),h+.806*sin(a),Z+.823,k%6?.146:.257,.059,.072,[0,0,a])
      }
      orb(gold,u,h,Z+.93,.104)
    }
  }

  if (i===5) {
    const steel = 0x487190, silver=0xc3dbea, neon=0x69e0ff, rose=0xfa7bb7
    // A stepped pair of glazed laboratory buildings frames the night skyline.
    for(const s of sides) {
      const x=s*6.71,z=s<0?-21:-27,h=s<0?8.4:10.8
      block(blue,x,h*.5-3,z-2,4.01,h+6,4)
      block(silver,x+s*.342,h+.479,z-2,3.14,.984,2.711)
      block(steel,x+s*.91,h+1.486,z-2,1.06,1.117,1.267)
      for(let n=0;n<7;n++) {
        const y=h-.689-n*1.314
        block(silver,x,y-.551,z,4.314,.175,.512)
        for (let k=0;k<6;k++) {
          const glow=(n*7+k*13+s*11)%5
          pane(glow===0?flame:glow===2?0x8bdfff:0x48587e,x+(k-2.5)*.644,y,z+.063,.542,.716,.101)
        }
      }
      for(const t of sides)block(steel,x+1.97*t,h*.5,z,.22,h+.244,.502)
      const u=x+s*.906
      block(silver,u,h+3.14,z-2,.055,2.64,.055)
      for (let j=0;j<4;j++) block(silver,u,h+3.91-j*.286,z-2,1.25-j*.24,.06,.077)
      orb(rose,u,h+4.52,z-2,.116)
    }
    // A folded luminous shell inspired by mid-century exhibition pavilions.
    // Its two twisted rails trace opposite paths around a shared span.
    const point=(j,s) => {
      const a=PI*j/40, t=a*4
      const r=3.99+s*.627*sin(t)
      return [r*cos(a),7.41+.684*r*sin(a),Z+s*.497*cos(t)]
    }
    for(const s of sides) {
      const x=3.95*s
      for(let k=0;k<4;k++) barrel(k%2?silver:blue,x,6.95+k*.153,Z,.86-.117*k,.162)
      for(let j=0;j<40;j++) {
        const a=point(j,s), t=point(j+1,s)
        rod(s>0?silver:steel,a,t,.184,cube)
        rod(s>0?neon:rose,[a[0],a[1],a[2]+.124],[t[0],t[1],t[2]+.124],.077,cube,lit,false)
        if(j%2===0) {
          const p=point(j,-s)
          if(s===1)rod(silver,a,p,.072,cube)
          orb(s<0?rose:neon,...a,.137)
        }
      }
      // Freestanding illuminated ribs flare out beyond the central shell.
      for(let k=0;k<7;k++) {
        const a=(.1+k*.038)*PI,x1=x+s*5.1*sin(a),y=7.26+5.1*cos(a)
        brace(k%2?steel:silver,x,7.331,x1,y,Z-.404,.111)
        orb(k%2?rose:neon,x1,y,Z-.404,.125)
        if(k%2===0) {
          const drop=.333+(k%3)*.301
          beam(silver,x1,y-drop/2,Z-.404,.022,drop,.022)
          orb(flame,x1,y-drop,Z-.404,.087,.188)
        }
      }
    }
  }
}
