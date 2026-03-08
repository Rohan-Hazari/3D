varying vec3 vPosition;
varying vec3 vNormal;
varying vec2 vUv;
varying float vDisplacement;
uniform sampler2D uTexture;
uniform float uTime;

#define PI 3.14159265359

// float drawCircle (vec2 position, vec2 center, float radius){
//     return step(radius,distance(center, position));
// }

// https://iquilezles.org/articles/distfunctions/
// float sdBox( vec2 p, vec2 b )
// {
//   vec2 q = abs(p) - b;
//   return length(max(q,0.0)) + min(max(q.x,q.y),0.0);
// }

void main() {
    // vec3 color = vec3(0,0,0);
    // color.b = 0.0;
    // color.gr = vec2(1,1);
    // color.grb = vec3(0.2,1,0.2);
    // bvec3 isEqual = equal(vec3(1,0,1),vec3(1,1,1));

    // when you want to know direction of a vector you normalise it
    // vec3 viewDirection = normalize(cameraPosition - vPosition);
    // float fresnel =1.0 - dot(viewDirection, vNormal); fresnel effect

    // linw
    // vec3(step(0.99,1.0- abs(vUv.x-0.5)))

    // circle
    // vec3(step(0.5,length(vUv - 0.5)))

    // deciding our center and distance to it, no need to subtract
    // const vec2 center = vec2(0.5);
    // vec3(distance(vUv,center))
    // vec3(drawCircle(center,vUv,0.5))

    // vec3(step(0.3, sdBox(vUv - 0.5,vec2(0.15))))

    // const vec3 DESATURATE = vec3(0.2126,0.7152,0.0722);
    // vec3 color = texture2D(uTexture,vUv).xyz;

    // float finalColor = dot(DESATURATE,color);
    gl_FragColor = vec4(0.53, 0.99, 1.00, 1.0);
}