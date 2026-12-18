// Draws the sky pictures in public/sky: `node scripts/generate-sky.mjs` (from apps/web).
// Procedural clouds, rain and snow from a WebGL shader, rendered in Playwright's Chromium.
// Only needed after changing a palette or a size: the pictures are committed.
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const OUT = new URL('../public/sky/', import.meta.url);

/** Pixel size and parameters per crop: `wide` is the desktop card, `tall` the phone background. */
const CROPS = {
  wide: { width: 1164, height: 423, params: {} },
  tall: {
    width: 640,
    height: 800,
    params: { scale: 1.6, left: 0.12, scrim: 0.58, ramp: 1, boltX: 0.84 }
  }
};

// Colors: top of the sky, horizon on the right, horizon on the left, lit and shaded side of clouds.
const PALETTES = {
  clear: {
    morning: ['#3C6DB5', '#F6BE94', '#46669F', '#FFE3CC', '#8E8FB8'],
    day: ['#1557C2', '#5FA3EA', '#1E5FBE', '#FFFFFF', '#A9CBF0'],
    evening: ['#1C2C68', '#F08A55', '#3A3468', '#F0A58C', '#4A3D72'],
    night: ['#040A20', '#1B2F66', '#14244F', '#3A4C80', '#141F45']
  },
  partly: {
    morning: ['#3C6DB5', '#F0BC98', '#46669F', '#FFE6D4', '#8490BC'],
    day: ['#1D5DB4', '#6AA5DD', '#24599F', '#FFFFFF', '#7FA3CB'],
    evening: ['#1B2B64', '#E08E62', '#33336A', '#C898A0', '#33386C'],
    night: ['#050C24', '#1B2F66', '#14244F', '#4A5C90', '#16224A']
  },
  clouds: {
    morning: ['#5A6E96', '#D9B3A0', '#5B6788', '#DCC7C4', '#6A7696'],
    day: ['#54779F', '#93B2CE', '#4C6D94', '#D5E0EA', '#6E8CAA'],
    evening: ['#15275C', '#D9926C', '#26396F', '#9A8DB2', '#22336A'],
    night: ['#070C1E', '#1A2544', '#121B35', '#33405F', '#0E1630']
  },
  fog: {
    morning: ['#6B7484', '#B9A9A0', '#656F80', '#D0C4BC', '#727C8C'],
    day: ['#56626F', '#8D979F', '#56626F', '#B3BBC1', '#5C6771'],
    evening: ['#2F3650', '#8A6E74', '#363C55', '#85798A', '#333A55'],
    night: ['#0B101E', '#232C40', '#141B2C', '#363F54', '#121828']
  },
  rain: {
    morning: ['#47566E', '#98918F', '#4A566A', '#A09CA0', '#48566E'],
    day: ['#3D4F68', '#75879B', '#425267', '#93A2B3', '#43546B'],
    evening: ['#232A47', '#7B5E66', '#2B3048', '#6F6478', '#262C49'],
    night: ['#070B17', '#18213A', '#0F1628', '#2A344C', '#0B1122']
  },
  snow: {
    morning: ['#62779A', '#D8BFB9', '#5D6E8E', '#DCD3D6', '#6E809E'],
    day: ['#5B7698', '#A3B8CF', '#526C8C', '#CBD7E4', '#647F9F'],
    evening: ['#2C3763', '#A98590', '#343E66', '#92879F', '#333E69'],
    night: ['#0B1226', '#26344F', '#172138', '#43506B', '#141D34']
  },
  storm: {
    morning: ['#3A3B5A', '#857886', '#3E405C', '#8F8599', '#393B5A'],
    day: ['#2B3350', '#5A5F7E', '#333A56', '#7E84A0', '#2C3350'],
    evening: ['#15132B', '#40395F', '#272340', '#6C648C', '#1A1733'],
    night: ['#08081A', '#1E1B38', '#100F26', '#322F52', '#0D0C20']
  }
};

const DEFAULTS = {
  sun: [0.66, 0.78],
  sunC: [1, 0.86, 0.6],
  cov: 0.5,
  soft: 0.22,
  scale: 1.5,
  glow: 0,
  disc: 0,
  stars: 0,
  rain: 0,
  snow: 0,
  fog: 0,
  bolt: 0,
  seed: 1,
  moon: 0,
  // Darker on the left, where the text is; the app adds its own scrim on top.
  scrim: 0.74,
  // Where that darkening ends, from left to right.
  ramp: 0.72,
  boltX: 0.62,
  left: 0
};

// cov: how much of the sky stays free of clouds; soft: how soft their edges are.
const WEATHER = {
  clear: { cov: 0.63, soft: 0.3, seed: 4, left: 0.12 },
  partly: { cov: 0.5, soft: 0.2, seed: 11, left: 0.2 },
  clouds: { cov: 0.34, soft: 0.36, seed: 18, left: 0.08 },
  fog: { cov: 0.34, soft: 0.5, fog: 0.8, seed: 6, left: 0.06 },
  rain: { cov: 0.3, soft: 0.34, seed: 15, rain: 1 },
  snow: { cov: 0.32, soft: 0.4, seed: 9, snow: 1, left: 0.1 },
  storm: { cov: 0.28, soft: 0.34, rain: 0.75, bolt: 1, seed: 21 }
};

const TIME = {
  morning: { sun: [0.8, 0.2], sunC: [1, 0.74, 0.5], glow: 0.8 },
  day: { sun: [0.66, 0.78], glow: 1.05 },
  evening: { sun: [0.9, 0.08], sunC: [1, 0.5, 0.25], glow: 0.75 },
  night: { sun: [0.66, 0.74], sunC: [0.6, 0.7, 1], glow: 0.2 }
};

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

function parameters(weather, time, crop) {
  const [top, bot, botL, lit, shade] = PALETTES[weather][time].map(rgb);
  const result = { ...DEFAULTS, ...WEATHER[weather], ...TIME[time], top, bot, botL, lit, shade };
  if (weather === 'clear' || weather === 'partly') {
    if (time === 'day') result.disc = 0.075;
    if (time === 'morning') result.disc = 0.06;
    if (time === 'night')
      Object.assign(result, { moon: 0.1, stars: weather === 'clear' ? 1 : 0.6 });
  } else {
    // Clouds hide most of the sun.
    result.glow *= time === 'day' ? 0.12 : 0.4;
  }
  if (weather === 'clouds' && time === 'evening') Object.assign(result, { cov: 0.4, seed: 7 });
  Object.assign(result, CROPS[crop].params);
  if (crop === 'tall') {
    if (weather === 'partly') result.seed = 5;
    // Away from the text on the left and the favorite button on the right.
    result.sun = {
      morning: [0.9, 0.12],
      day: [0.95, 0.42],
      evening: [0.95, 0.04],
      night: [0.87, 0.46]
    }[time];
    result.disc *= 0.65;
    result.moon *= 0.6;
    result.glow *= 0.6;
  }
  return result;
}

const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAGMENT = `precision highp float;uniform vec2 R;uniform vec3 top,bot,botL,lit,shade;uniform float left;uniform vec2 sun;uniform vec3 sunC;
uniform float cov,soft,scale,glow,disc,stars,rain,snow,fog,bolt,seed,moon,scrim,ramp,boltX;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<8;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float dens(vec2 p){vec2 q=vec2(fbm(p*.9+seed),fbm(p*.9+seed+7.7));return fbm(p*vec2(1.,1.55)+seed+q*.75);}
void main(){vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 p=vec2(uv.x*asp,uv.y);vec2 sp=vec2(sun.x*asp,sun.y);
vec3 c=mix(mix(botL,bot,smoothstep(.25,.95,uv.x)),top,smoothstep(0.,1.,uv.y));float d=distance(p,sp);
c+=sunC*glow*(exp(-d*2.2)*.55+exp(-d*7.)*.6);
if(stars>0.){vec2 g=floor(gl_FragCoord.xy/9.);float r=h(g+3.);vec2 o=(vec2(h(g+1.),h(g+2.))*.6+.2)*9.;float dd=length(mod(gl_FragCoord.xy,9.)-o);c+=step(.986,r)*smoothstep(2.1,.3,dd)*(.35+.65*h(g+9.))*stars;}
if(disc>0.)c=mix(c,vec3(1.,.985,.93),smoothstep(disc,disc-.03,d));
if(moon>0.){float m=smoothstep(moon,moon-.008,d);float cut=smoothstep(moon*1.02,moon*.86,distance(p,sp+vec2(moon*.62,moon*.28)));float t=.88+.12*fbm(p*16.);c=mix(c,vec3(.93,.95,1.)*t,m*(1.-cut));}
vec2 cp=p*scale;float D=dens(cp);float cv=cov+left*smoothstep(.75,.1,uv.x);float a=smoothstep(cv,cv+soft,D);vec2 L=vec2(.42,.9);
float D2=dens(cp+L*.16),D3=dens(cp+L*.4);float light=clamp(.5+(D-D2)*2.4+(D-D3)*1.1,0.,1.);
vec3 cc=mix(shade,lit,light);cc+=sunC*glow*exp(-d*2.6)*.35*(1.-a*.5);c=mix(c,cc,a*.96);
if(fog>0.){float f=fbm(vec2(p.x*.8,p.y*3.)+seed*2.);c=mix(c,mix(shade,lit,.45+.5*f),fog*(.45+.55*smoothstep(.9,.0,uv.y))*(.55+.6*f));}
if(bolt>0.){float x=boltX*asp+(fbm(vec2(uv.y*5.,2.))-.5)*.34+(n(vec2(uv.y*34.,5.))-.5)*.035;float b=abs(p.x-x);float m=smoothstep(.36,.46,uv.y);c+=vec3(.75,.7,1.)*(exp(-b*5.)*.34+exp(-b*30.)*.4)*m*bolt;c=mix(c,vec3(1.),smoothstep(.0065,.001,b)*m);}
if(rain>0.)for(int i=0;i<4;i++){float k=float(i);float z=1.+k*.55;vec2 q=gl_FragCoord.xy/R.y;q.x+=q.y*.17;q*=vec2(46.,3.6)*z;q.y+=h(vec2(floor(q.x),k))*9.;vec2 g=floor(q);float r=h(g+k*17.);float x=abs(fract(q.x)-.5);float y=fract(q.y);c+=vec3(.75,.84,1.)*step(.72,r)*smoothstep(.09,.0,x)*smoothstep(.1,.5,y)*smoothstep(.62,.5,y)*rain*(.42-.07*k);}
if(snow>0.)for(int i=0;i<5;i++){float k=float(i);float z=9.+k*6.;vec2 q=gl_FragCoord.xy/R.y*z+k*3.7;vec2 g=floor(q);vec2 o=vec2(h(g+k),h(g+k+5.))*.6+.2;float r=h(g+k*9.);float dd=length(fract(q)-o);c=mix(c,vec3(1.),step(.68,r)*smoothstep(.13+.05*r,.02,dd)*snow*(.9-.1*k)*smoothstep(.22,.62,uv.x));}
c*=mix(scrim,1.,smoothstep(.0,ramp,uv.x));
c+=(h(gl_FragCoord.xy*.7)-.5)/110.;gl_FragColor=vec4(c,1.);}`;

/** Runs in the page: draws one frame and returns it as a WebP data URL. */
function draw([vertex, fragment, params, width, height]) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true });
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment]
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(gl.getUniformLocation(program, 'R'), width, height);
  for (const [name, value] of Object.entries(params)) {
    const location = gl.getUniformLocation(program, name);
    if (Array.isArray(value)) gl[`uniform${value.length}fv`](location, value);
    else gl.uniform1f(location, value);
  }
  gl.viewport(0, 0, width, height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return canvas.toDataURL('image/webp', 0.72);
}

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
const page = await browser.newPage();
for (const weather of Object.keys(PALETTES)) {
  for (const time of Object.keys(TIME)) {
    for (const [crop, { width, height }] of Object.entries(CROPS)) {
      const params = parameters(weather, time, crop);
      const url = await page.evaluate(draw, [VERTEX, FRAGMENT, params, width, height]);
      const data = Buffer.from(url.split(',')[1], 'base64');
      writeFileSync(new URL(`${weather}-${time}-${crop}.webp`, OUT), data);
    }
  }
}
await browser.close();
