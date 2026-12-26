// A lily built from swept, folded surfaces. Local Y follows the stem.
// The entire flower shares one indexed mesh, with no textures or dependencies.
const {sin,cos,PI,pow,hypot}=Math;
const turn=2*PI;
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const unit=v=>{const length=hypot(...v)||1;return v.map(x=>x/length)};
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const radial=(a,r,y,w=0)=>[r*cos(a)-w*sin(a),y,r*sin(a)+w*cos(a)];
const curve=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3;

function lily(){
  const vertices=[],indices=[],coarse=[];
  let seed=347;
  const vary=()=>2*((seed=seed*16807%2147483647)/2147483647)-1;
  // Tangent normals come from the neighboring rows and columns of each patch.
  function patch(rows,cols,kind,hue,point,closed=false){
    const base=vertices.length/10;
    // Petal grids are 36 by 12. The tubes and anthers have even counts.
    const step=kind===0?3:2;
    const grid=Array.from({length:rows+1},(_,i)=>Array.from({length:cols+1},(_,j)=>point(i/rows,j/cols)));
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const row=grid[i];
      const du=sub(grid[Math.min(rows,i+1)][j],grid[Math.max(0,i-1)][j]);
      const dv=sub(row[j+1]||row[closed?1:j],row[j-1]||row[closed?cols-1:j]);
      vertices.push(...row[j],...unit(cross(du,dv)),i/rows,j/cols,kind,hue);
      const a=base+i*(cols+1)+j,b=a+cols+1;
      if(i<rows&&j<cols)indices.push(a,b,a+1,a+1,b,b+1);
      // The lighter mesh shares the normals of the detailed surface.
      if(i<rows&&j<cols&&i%step===0&&j%step===0){
        const c=a+step*(cols+1);
        coarse.push(a,c,a+step,a+step,c,c+step);
      }
    }
  }
  // Radius and height control points, blade half-width, and twist for each whorl.
  const layers=[
    [8,.42,1.05,.83, .19,.16,-.56, .158,.80],
    [8,.42,.94,1.03, .25,.49,-.04, .191,-.48],
    [7,.24,.63,.86, .27,.66,.40, .178,.67],
    [6,.18,.30,.58, .32,.76,.65, .154,-.58],
    [5,.09,.14,.34, .23,.54,.57, .104,.44]
  ];
  layers.forEach(([count,r1,r2,r3,y1,y2,y3,width,twist],layer)=>{
    for(let k=0;k<count;k++){
      const a=turn*k/count+layer*2.40+.045*vary();
      const length=1+.083*vary(),curl=.11*vary(),spin=twist+.33*vary();
      const bend=.14+.11*vary(),hue=.46+.34*vary()+.06*(layer-2);
      patch(36,12,0,hue,(t,v)=>{
        const s=2*v-1;
        const envelope=pow(Math.max(.001,sin(PI*t)),.72);
        const w=width*envelope*(.64+.63*t);
        const pleat=w*(.32*s*s-.09*cos(PI*s)+.07*sin(16*t+a)*s*s);
        const tilt=spin*t+.15*sin(5*t+a);
        const angle=a+bend*t*t+.04*sin(PI*t);
        const r=curve(.029,r1,r2,r3,t)*length;
        const h=curve(-.074+.023*layer,y1,y2,y3+curl,t)*length;
        return radial(angle,r,h+pleat*cos(tilt)+s*w*sin(tilt),s*w*cos(tilt)-pleat*sin(tilt));
      });
    }
  });
  // Sweep a round section along a curved filament, and cap it with an anther.
  function thread(path,radius,kind,hue,rows,sides){
    patch(rows,sides,kind,hue,(t,v)=>{
      const point=path(t),dir=unit(sub(path(t+.001),path(t-.001)));
      const east=unit(cross(dir,[.31,.16,1])),north=cross(east,dir);
      return point.map((x,i)=>x+radius(t)*(east[i]*cos(turn*v)+north[i]*sin(turn*v)));
    },true);
  }
  thread(t=>[.25*sin(5.1*t)*t,-.052-1.6*t,-.14*t*t],t=>.041-.021*t,3,0,44,12);
  patch(10,16,2,1,(t,v)=>radial(turn*v,.056*sin(PI*t),-.018+.052*cos(PI*t)),true);
  for(let i=0;i<38;i++){
    const a=i*2.39996,inner=i>=16;
    const r=inner?.13+.10*vary():1.16+.105*vary(),y=inner?.70+.12*vary():.12+.25*vary();
    const bend=.23*vary(),rise=inner?.40+.14*vary():.61+.17*vary();
    const path=t=>radial(a+bend*t,.028+r*t*(.67+.33*t),curve(-.02,rise,rise,y,t));
    const gold=inner?1:0;
    thread(path,t=>.007-.003*t,1,gold,22,6);
    const tip=path(1),dir=unit(sub(tip,path(.96)));
    const east=unit(cross(dir,[.21,.37,1])),north=cross(east,dir);
    patch(8,8,2,gold,(t,v)=>tip.map((x,j)=>x+dir[j]*cos(PI*t)*.032+
      (east[j]*cos(turn*v)+north[j]*sin(turn*v))*sin(PI*t)*.013),true);
  }
  return [new Float32Array(vertices),new Uint16Array(indices.concat(coarse)),indices.length];
}

const vertex=`
attribute vec3 position, normal;
attribute vec4 material;
uniform vec3 angles, magnet;
uniform float time, bloom, stem;
varying vec3 N, P;
varying vec4 M;
varying float gleam;
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  vec3 p=position, n=normal;
  M=material;
  if(M.z>2.5){
    p.y*=stem;
    p.xz*=sqrt(stem);
  }else{
    // Flex around the base, preserving each petal's length and its tapered tip.
    float radius=length(p.xz);
    vec2 ray=p.xz/max(.001,radius);
    float t=M.z>1.5?step(.12,length(p)):M.x;
    float wave=.045*sin(time*1.14+4.*ray.x+2.*ray.y-2.8*t)+.027*sin(time*.84+t);
    float flex=t*(wave+bloom);
    mat2 curl=spin(flex);
    vec2 bent=curl*vec2(radius,p.y);
    p=vec3(ray.x*bent.x,bent.y,ray.y*bent.x);
    float nr=dot(n.xz,ray);
    vec2 nn=curl*vec2(nr,n.y);
    n.xz+=ray*(nn.x-nr);
    n.y=nn.y;
  }
  mat2 yaw=spin(angles.x), tilt=spin(angles.y), roll=spin(angles.z);
  p.xz=yaw*p.xz; n.xz=yaw*n.xz;
  p.yz=tilt*p.yz; n.yz=tilt*n.yz;
  p.xy=roll*p.xy; n.xy=roll*n.xy;
  // Draw the nearest petal tips toward the cursor. Apply the same field
  // to the filaments so each tip stays with its stalk.
  vec2 delta=magnet.xy-p.xy/(1.45*(1.-p.z*.13));
  gleam=magnet.z*exp(-5.5*dot(delta,delta))*smoothstep(.04,.63,length(p));
  p.xy+=delta*(.38*gleam)+magnet.xy*(.046*magnet.z);
  p.z+=.12*gleam;
  P=p; N=n;
  float w=1.-p.z*.13;
  gl_Position=vec4(p.xy/1.45,-.24*p.z,w);
}
`;
const fragment=`
precision highp float;
varying vec3 N,P;
varying vec4 M;
varying float gleam;
uniform float stem;
float highlight(float x,float sharp){return pow(max(x,0.),sharp);}
void main(){
  vec3 view=normalize(vec3(0.,0.,7.69)-P);
  vec3 n=normalize(N);
  if(dot(n,view)<0.) n=-n;
  vec3 r=reflect(-view,n);
  vec3 key=normalize(vec3(-.65,.76,.45));
  vec3 fill=normalize(vec3(.83,.42,.18));
  float light=dot(n,key)*.5+.5;
  float rim=highlight(1.-abs(dot(n,view)),2.5);
  float spec=highlight(dot(r,key),16.)*.7+highlight(dot(r,key),100.)*.82;
  float strip=highlight(1.-abs(r.y-.36*r.x+.23*r.z),17.);
  float glint=highlight(dot(r,fill),23.);
  float u=M.x, side=abs(M.y*2.-1.);
  vec3 ice=vec3(.64,.88,1.);
  vec3 color;
  float alpha=1.;
  if(M.z<.5){
    float high=smoothstep(.12,1.,u);
    float edge=smoothstep(.86,1.,side);
    float ridge=exp(-48.*side);
    float thread=sin(110.*side+3.*sin(6.*u+8.*side)+M.w*6.);
    vec3 deep=mix(vec3(.008,.041,.21),vec3(.112,.014,.34),M.w);
    vec3 silk=mix(vec3(.035,.59,1.11),vec3(.54,.29,1.1),M.w);
    float sheen=clamp(.12+.60*light+.32*high+.26*r.y-.26*side,0.,1.);
    color=mix(deep,silk,sheen*sheen*sheen);
    color+=ice*(.041*thread*thread+.18*ridge+.085*edge+.155*high*high);
    color+=ice*(spec+.39*strip+.37*rim)+vec3(.81,.62,1.)*glint*.79;
    color*=.26+.74*smoothstep(.08,.60,u);
    color+=ice*(.42*smoothstep(.975,1.,side)+.14*rim);
    color+=vec3(.44,.49,.84)*pow(1.-u,7.);
  }else if(M.z>2.5){
    color=mix(vec3(.03,.122,.48),ice,pow(light,2.))+.45*rim+spec;
    alpha=(1.-smoothstep(.39,.94,u))*smoothstep(.12,.84,stem);
  }else{
    vec3 tint=mix(vec3(.42,.72,1.),vec3(1.,.67,.28),M.w);
    color=tint*(.67+.52*light)+ice*(spec+.33*strip+rim*.5);
    if(M.z>1.5)color+=mix(vec3(.56,.39,.3),vec3(.28,.22,.14),M.w);
  }
  gl_FragColor=vec4(color+gleam*vec3(.06,.14,.20),alpha);
}
`;

export function createFlower(canvas){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl)return null;
  const program=gl.createProgram();
  function compile(type,source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  compile(gl.VERTEX_SHADER,vertex);
  compile(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
  gl.useProgram(program);
  const [vertices,indices,fullCount]=lily();
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  for(const [name,size,offset] of [['position',3,0],['normal',3,3],['material',4,6]]){
    const id=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(id);
    gl.vertexAttribPointer(id,size,gl.FLOAT,false,40,offset*4);
  }
  const [angles,clock,open,length,field]=['angles','time','bloom','stem','magnet'].map(name=>gl.getUniformLocation(program,name));
  gl.enable(gl.DEPTH_TEST);
  return (time,spin,tilt,roll,bloom,stem,lite=false,magnet)=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(angles,spin,tilt,roll);
    if(magnet)gl.uniform3fv(field,magnet);
    gl.uniform1f(clock,time);
    gl.uniform1f(open,bloom);
    gl.uniform1f(length,stem);
    gl.drawElements(gl.TRIANGLES,lite?indices.length-fullCount:fullCount,
      gl.UNSIGNED_SHORT,lite?fullCount*indices.BYTES_PER_ELEMENT:0);
  };
}
