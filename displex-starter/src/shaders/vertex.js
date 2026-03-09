export default /*glsl*/`

varying vec3 vPosition;
varying vec3 vNormal;
varying vec2 vUv;
varying vec3 vPattern;

uniform float uTime;
uniform vec3 uMouse;

#define PI 3.14159265358979
#define MOD3 vec3(.1031,.11369,.13787)

vec3 hash33(vec3 p3) {
	p3 = fract(p3 * MOD3);
    p3 += dot(p3, p3.yxz+19.19);
    return -1.0 + 2.0 * fract(vec3((p3.x + p3.y)*p3.z, (p3.x+p3.z)*p3.y, (p3.y+p3.z)*p3.x));
}

// ? Perlin noise
float pnoise(vec3 p) {
    vec3 pi = floor(p);
    vec3 pf = p - pi;
    vec3 w = pf * pf * (3. - 2.0 * pf);
    return 	mix(
        		mix(
                	mix(dot(pf - vec3(0, 0, 0), hash33(pi + vec3(0, 0, 0))),
                        dot(pf - vec3(1, 0, 0), hash33(pi + vec3(1, 0, 0))),
                       	w.x),
                	mix(dot(pf - vec3(0, 0, 1), hash33(pi + vec3(0, 0, 1))),
                        dot(pf - vec3(1, 0, 1), hash33(pi + vec3(1, 0, 1))),
                       	w.x),
                	w.z),
        		mix(
                    mix(dot(pf - vec3(0, 1, 0), hash33(pi + vec3(0, 1, 0))),
                        dot(pf - vec3(1, 1, 0), hash33(pi + vec3(1, 1, 0))),
                       	w.x),
                   	mix(dot(pf - vec3(0, 1, 1), hash33(pi + vec3(0, 1, 1))),
                        dot(pf - vec3(1, 1, 1), hash33(pi + vec3(1, 1, 1))),
                       	w.x),
                	w.z),
    			w.y);
}

void main() {
    vUv = uv;
    vPosition = position;
    vNormal = normal;


    // Calculate distance between the vertex position and the 3D mouse hit point
    float dist = distance(vPosition, uMouse);

    // Adjust the multiplier (e.g., 3.0) to control the radius/size of the distortion brush
    float noiseMultiplier = clamp(1.0 - dist * 2.0, 0.0, 1.0);

    // float peakMultiplier = 25.0 * sin(uTime) * 0.4; // * 15 to create more extreme noise ( more peaks and downs) * uTime to animate and * 0.5 for slowing the animation
    float peakMultiplier = 12.0 ; // for mouse based animation , constant
    // The * 2.0 controls the speed of the ripples. Increase it for faster waves!
    vec3 animatedPosition = (vPosition * peakMultiplier) + (uTime * 0.9);
    float noise = pnoise(animatedPosition);
    float displacement = noise * noiseMultiplier;

    vPattern = vec3(noiseMultiplier);
    vec3 newPosition = vPosition + vNormal * displacement; 

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
}
`;