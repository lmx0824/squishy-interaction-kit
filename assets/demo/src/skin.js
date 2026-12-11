import { floor } from './settings.js';

export const deformation = /* glsl */`
uniform vec3 contact;
uniform vec3 pressNormal;
uniform float depth;
uniform float sidePinch;
uniform vec3 bodyScale;

const float floorY=${floor};

vec3 flatten(vec3 p) {
  float spread=smoothstep(floorY,.56,p.y);
  p.xz*=1.+(bodyScale.xz-1.)*spread;
  p.y=floorY+(p.y-floorY)*bodyScale.y;
  return p;
}

vec3 displace(vec3 p) {
  vec3 delta=p-contact;
  float along=dot(delta,pressNormal);
  vec3 tangent=delta-pressNormal*along;
  float distance=dot(tangent,tangent);
  float well=exp(-5.4*distance-4.0*along*along);
  float rim=exp(-2.7*distance-4.0*along*along);
  float ease=smoothstep(floorY,.32,p.y);
  p-=pressNormal*depth*(1.18*well-.18*rim)*ease*(1.-.17*sidePinch);
  p+=tangent*depth*.24*rim*ease;
  p.y=max(floorY,p.y);
  return p;
}
`;

export const vertex = /* glsl */`
${deformation}
varying vec3 shaped;
varying vec3 surfaceNormal;

vec3 shape(vec3 p) {return flatten(displace(p));}

void main() {
  shaped=shape(position);
  vec3 n=normalize(normal);
  vec3 axis=abs(n.y)>.92 ? vec3(1,0,0) : vec3(0,1,0);
  vec3 t=normalize(cross(axis,n));
  vec3 b=cross(n,t);
  const float eps=.004;
  vec3 du=shape(position+t*eps)-shape(position-t*eps);
  vec3 dv=shape(position+b*eps)-shape(position-b*eps);
  vec3 crossNormal=cross(du,dv);
  surfaceNormal=dot(crossNormal,crossNormal)>1e-13?normalize(crossNormal):n;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(shaped,1.);
}
`;

export const fragment = /* glsl */`
varying vec3 shaped;
varying vec3 surfaceNormal;

void main() {
  vec3 N = normalize(surfaceNormal);
  vec3 V = normalize(cameraPosition - shaped);
  vec3 key = normalize(vec3(-.55, .8, .45));
  vec3 rim = normalize(vec3(.65, .45, -.65));
  vec3 base = vec3(.12, .39, .36);
  float diffuse = max(0., dot(N, key));
  float edge = max(0., dot(N, rim));
  float highlight = pow(max(0., dot(N, normalize(key + V))), 24.);
  gl_FragColor = vec4(base * (.42 + .63 * diffuse + .23 * edge) + .24 * highlight, 1.);
  #include <colorspace_fragment>
}
`;
