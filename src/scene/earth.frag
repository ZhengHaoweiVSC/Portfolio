#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 sun;
uniform float unit;
uniform float blast;
uniform float heat;
uniform vec3 focus;
uniform vec3 highlight;
uniform sampler2D moonMap;
uniform vec3 planets[3];
uniform vec3 lights[3];
uniform mat3 orientation[3];
uniform vec2 wind;
uniform sampler2D surfaceMap;
uniform sampler2D nightMap;
uniform sampler2D cloudMap;
uniform sampler2D skyMap;
out vec4 pixel;

const float PI = 3.14159265;
const vec3 fire = vec3(1.0,.395,.105);
const vec3 skyBlue = vec3(.19,.54,1.0);

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx)*.1031);
  p3 += dot(p3, p3.yzx+33.33);
  return fract((p3.x + p3.y)*p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float smoke(vec2 p) {
  return .55*noise(p)+.26*noise(p*2.4)+.13*noise(p*5.2)+.06*noise(p*12.);
}

// Two nearest cells of the crust. Their distance difference vanishes on a fault.
vec2 fracture(vec2 p) {
  vec2 cell = floor(p);
  float a = 4., b = 4., id = 0.;
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
    vec2 g = vec2(i,j);
    vec2 seed = vec2(hash(cell+g),hash(cell+g+71.));
    float d = length(g+seed-fract(p));
    if (d<a) { b=a; a=d; id=seed.x; }
    else b=min(b,d);
  }
  return vec2(b-a,id);
}

vec3 earth(vec3 background, vec2 p, int index, float dist) {
  vec3 sphere = planets[index];
  vec2 pos = (p-sphere.xy)/sphere.z;
  float r = length(pos);
  if (r>1.85) return background;
  vec3 light = lights[index];
  vec2 inward = normalize(light.xy);
  float rimLight = max(0.,dot(pos/max(.0001,r),light.xy));
  float bright = pow(rimLight,1.7);
  float edge = abs(1.-r);
  vec3 air = skyBlue * (.22+.85*bright) + vec3(.35,.28,.16)*pow(bright,3.);
  // Reinforce the existing limb and surface, preserving the terminator.
  air *= 1. + .52*highlight[index];
  // Thin bright atmospheric limb and a much fainter outer scattering lobe.
  vec3 halo = air*(.43*exp(-edge*110.)+.19*exp(-edge*27.)+.065*exp(-edge*5.));
  vec3 color = background+halo;
  if(r<1.) {
    vec3 n = vec3(pos,sqrt(1.-r*r));
    vec3 local = orientation[index]*n;
    float latitude = asin(clamp(local.y,-1.,1.));
    float longitude = atan(local.x,local.z);
    vec2 uv = vec2(longitude*.5,latitude)/PI + .5;
    vec2 weather = uv + vec2(wind[index],0.);
    // Explicit gradients keep the antimeridian sharp during rotation.
    vec2 gu = dFdx(uv), gv = dFdy(uv);
    gu.x -= round(gu.x); gv.x -= round(gv.x);
    vec3 albedo = textureGrad(surfaceMap,uv,gu,gv).rgb;
    vec3 night = textureGrad(nightMap,uv,gu,gv).rgb;
    float clouds = textureGrad(cloudMap,weather,gu,gv).r;
    // Sample the cloud deck slightly sunward of the ground receiving its shadow.
    vec2 towardSun = (inward.x*gu + inward.y*gv)*sphere.z;
    float shadow = textureGrad(cloudMap,weather + towardSun*.004,gu,gv).r;
    float water = smoothstep(.012,.12,albedo.b-albedo.r);
    float incidence = dot(n,light);
    float daylight = smoothstep(-.13,.46,incidence);
    float diffuse = pow(max(0.,incidence),.46);
    float grazing = pow(1.-n.z,2.5);
    float reflection = max(0.,dot(n,normalize(light+vec3(0,0,1))));
    vec3 ocean = vec3(.004,.039,.115)+albedo*vec3(.09,.43,.72);
    vec3 land = mix(albedo,vec3(dot(albedo,vec3(.3,.59,.11))),.29)*vec3(.71,.81,.93);
    vec3 ground = mix(land,ocean,water)*(.94-.62*shadow);
    ground += vec3(.95,.925,.84)*water*(.43*pow(reflection,32.)+.26*pow(reflection,160.));
    float cloud = smoothstep(.017,.79,clouds);
    vec3 vapour = vec3(.91,.96,1.0)*(.86+.46*clouds-.22*shadow);
    vec3 atmosphere = mix(ground,vapour,cloud)*(.16*daylight+.94*diffuse);
    atmosphere += vec3(.055,.16,.37)*(daylight*.42+bright*.44)*(.45+grazing);
    vec3 darkness = vec3(.002,.008,.022)+vec3(.014,.026,.048)*(clouds+albedo);
    float cities = max(0.,night.r-.064);
    darkness += vec3(1.,.62,.253)*(pow(cities,.76)*2.4)*(1.-.64*cloud);
    darkness += vec3(.26,.32,.18)*pow(cities,2.);
    atmosphere += darkness*(1.-daylight);
    atmosphere *= 1. + .12*highlight[index];
    atmosphere += air*grazing*(.84+.66*bright)+halo;
    float facing = max(0.,dot(inward,n.xy));
    float hot = pow(facing,8.)*(.38+1.65*heat);
    atmosphere += vec3(1.,.35,.075)*hot*(.48+grazing*2.+clouds*.86);
    color = mix(color,atmosphere,smoothstep(0.,1.25,(1.-r)*sphere.z));
  }
  if(blast<0.)return color;
  if(blast>=8.)return mix(background,color,smoothstep(8.,11.8,blast));
  // A heat front crosses both spheres before individual plates break away.
  float front = blast - dist*3.6;
  if(front<0.)return color;
  vec2 fault = fracture(pos*7.5+smoke(pos*26.)*.56);
  color += fire*(1.+1.2*heat)*exp(-fault.x*23.)*smoothstep(0.,.32,front)
           * (1.-smoothstep(1.,1.02,r));
  color += fire*.52*max(0.,front-.18)*(1.-smoothstep(.95,1.03,r));
  return mix(color,background,smoothstep(.48+fault.y,.68+fault.y,front));
}

vec3 moon(vec3 background, vec2 p) {
  vec3 body = planets[2];
  vec2 pos = (p-body.xy)/body.z;
  float r = length(pos);
  if (r>=1.) return background;
  vec3 n = vec3(pos,sqrt(1.-r*r));
  vec3 local = orientation[2]*n;
  vec2 uv = vec2(atan(local.x,local.z)*.5,asin(clamp(local.y,-1.,1.)))/PI+.5;
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  dx.x -= round(dx.x); dy.x -= round(dy.x);
  float rock = textureGrad(moonMap,uv,dx,dy).r;
  // The last rows of the equirectangular map stretch into rays over a pole.
  // Blend in a locally projected patch of the same cratered highlands there.
  float pole = smoothstep(.946,.992,abs(local.y));
  vec2 polarUV = vec2(.11,.6)+local.xz*vec2(.16,.32);
  rock = mix(rock,texture(moonMap,polarUV).r,pole);
  vec2 towardSun = (lights[2].x*dx + lights[2].y*dy)*body.z;
  float detail = textureGrad(moonMap,uv+towardSun*.005,dx,dy).r;
  float lambert = dot(n,lights[2]) + (rock-detail)*.45*(1.-pole);
  vec3 silver = mix(vec3(.98,.99,1.),vec3(1.,.94,.85),max(0.,lambert));
  float albedo = pow(rock,1.55)*1.22;
  vec3 color = albedo*(vec3(.064,.094,.15)+silver*pow(max(0.,lambert),.51));
  color += vec3(.08,.13,.23)*pow(1.-n.z,3.)*.42;
  color *= 1. + .18*highlight.z;
  return mix(background,color,smoothstep(0.,1.35,(1.-r)*body.z));
}

vec3 flare(vec2 v, float d) {
  float after = max(0.,blast);
  float power = 1.10+heat*.83+smoothstep(0.,1.85,after)*(1.-smoothstep(5.,9.,after))*4.;
  float visible = 1.-smoothstep(2.,6.5,after)+smoothstep(8.,12.,after);
  float radius = d/power;
  float angle = atan(v.y,v.x);
  float rays = noise(vec2(angle*47.,4.))*.4+noise(vec2(angle*103.,8.))*.25;
  float streak = exp(-abs(v.y)*620.)*exp(-abs(v.x)*9.);
  vec3 glow = fire*(.19*exp(-radius*5.)+.89*exp(-radius*22.)+.18*streak);
  glow += vec3(1.,.69,.36)*(.028/max(.002,radius))*exp(-radius*13.)*(.78+rays);
  glow += vec3(1.,.94,.77)*(1.6*exp(-radius*95.)+.42*streak);
  glow += vec3(.94,.34,.115)*exp(-abs(v.y)*90.)*.19*exp(-abs(v.x)*6.);
  vec2 seam = normalize(planets[1].xy-planets[0].xy);
  float tangent = dot(v,vec2(-seam.y,seam.x));
  glow += heat*vec3(1.,.50,.23)*exp(-abs(dot(v,seam))*36.-abs(tangent)*8.)
    *(.9+.3*noise(v*47.));
  return glow*visible;
}

vec3 explosion(vec2 v, float d) {
  float t = blast;
  float energy = smoothstep(0.,1.7,t)*(1.-smoothstep(3.,8.,t));
  float a = atan(v.y,v.x);
  vec2 uv = v*38./(t+.4);
  vec2 flow = vec2(smoke(uv*.6+t*.1),smoke(uv*.74-t*.13+13.));
  float f = smoke(uv*1.7+flow*5.-t*.28)*.67+smoke(uv*6.8+flow*3.)*.33;
  float gas = (1.-smoothstep(.03*t,.19*t,d+.14*(f-.5)))*energy;
  float shock = abs(d-.18*t-.022*f);
  float ray = pow(noise(vec2(392.*a,5.)),9.)*energy*.42;
  vec3 plasma = mix(vec3(.095,.012,.008),vec3(1.8,.75,.3),smoothstep(.29,.76,f));
  return plasma*gas+fire*energy*(exp(-shock*94.)+.4*exp(-shock*24.))
    +fire*ray*(1.-smoothstep(0.,t*.23,d))*2.;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y);
  vec2 v = (p-sun)/unit;
  float d = length(v);
  vec2 uv = (p-.5*resolution)/max(resolution.y,resolution.x*.5625)*vec2(.5625,1.)+.5;
  vec3 color = texture(skyMap,uv).rgb * vec3(.53,.65,.78);
  if (focus.y+focus.z < 1.) color = mix(earth(color,p,0,d),color,focus.y+focus.z);
  if (focus.x+focus.z < 1.) color = mix(earth(color,p,1,d),color,focus.x+focus.z);
  if (focus.x+focus.y < 1.) color = mix(moon(color,p),color,focus.x+focus.y);
  float wide = 1.-focus.x-focus.y-focus.z;
  if(wide>0.) color += flare(v,d)*wide;
  if(blast>=0. && blast<8.)color+=explosion(v,d);
  // Shoulder compression retains structure in the sunlit cloud banks.
  vec3 shoulder = max(color-.74,vec3(0.));
  color = min(color,vec3(.74))+.26*(1.-exp(-3.85*shoulder));
  pixel = vec4(color,1.);
}
