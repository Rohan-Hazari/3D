# immersive
The Big Picture (Logic Flow)
Canvas: "Where is the mouse? Draw white there, fade everything else to black."

Vertex: "If the canvas is black, flatten the Z-axis. If it's white, restore the 3D shape."

Fragment: "If the canvas is black, show the base texture color. If it's white, cycle through the hidden texture layers."

1. Positioning & Space (The "Where")
These variables tell the GPU where things are in the 3D world.

positionLocal: This is the coordinate of a point (vertex) relative only to the center of the model itself. If you move the model across the screen, the positionLocal of its nose stays the same.

positionWorld: This is the coordinate of that same point in the entire 3D "room." If you move the model, this value changes. We use this to calculate how far the model is from the uMouse.

modelViewMatrix: A math formula (matrix) that converts coordinates from "Model Space" to "Camera Space." It basically answers: "Where is this point relative to the person looking at the screen?"

cameraProjectionMatrix: The final math formula that turns 3D coordinates into 2D flat pixels so they can be displayed on your monitor.

2. Texture & UVs (The "Surface")
These tools handle how images are "wrapped" around 3D shapes.

uv(): Short for "UV Coordinates." This is a 2D coordinate (0 to 1) that acts like a map. It tells the GPU: "This part of the 3D skin corresponds to this part of the 2D image."

screenUV: This is a special coordinate based on your monitor. It doesn't care about the model's skin; it only cares about where the pixel is on your physical screen.

texture(map, coordinates): This is a "Sampler." It looks at an image (map) at a specific spot (coordinates) and returns the color it finds there.

varying: This is a "delivery service." It takes data calculated in the Vertex stage (the shape) and passes it to the Fragment stage (the color).

3. Math Functions (The "Logic")
These are the building blocks used to change values dynamically.

mix(a, b, amount): This is Linear Interpolation (lerp). It blends two values based on a third value.

If amount is 0, you get a.

If amount is 1, you get b.

If amount is 0.5, you get a 50/50 blend.

smoothstep(min, max, value): This creates a smooth transition. If the value is between min and max, it returns a number between 0 and 1 with a nice "S-curve" fade. This prevents the colors from looking like harsh, jagged lines.

distance(point1, point2): Calculates the straight-line distance between two coordinates.

Fn: This is a TSL "Function." It allows you to wrap a bunch of GPU math into a reusable block, like a recipe.

vec2, vec3, vec4: These are "Vectors." They are just groups of 2, 3, or 4 numbers. In shaders, we use them for (X, Y, Z) positions or (Red, Green, Blue, Alpha) colors.

4. Color Correction
sRGBTransferOETF: Computers naturally see colors differently than human eyes. This function adjusts the "Gamma" (brightness/contrast) so that the textures look "correct" and not too dark or washed out.

The General Flow (Summary)
Preparation: JavaScript creates a TrailCanvas that tracks your mouse.

The Shape (Vertex): The code uses positionLocal and mix. It looks at the mouse trail: if there is no trail, it uses mix to push the model's Z-axis toward 0.03 (flattening it). If there is a trail, it uses mix to return the Z-axis to 1 (full 3D).

The Color (Fragment): The GPU calculates the distance between the model and the mouse. It uses texture() to grab colors from your images and mix to cycle through them based on how bright the mouse trail is.

The Output: The cameraProjectionMatrix flattens the whole 3D scene into the 2D pixels you see on your screen.


To understand these, we have to look at the "Coordinate Pipeline." This is the process of taking a 3D point in a game world and figuring out which pixel on your flat glass monitor it belongs to

1. NDC (Normalized Device Coordinates)In 3D math, every camera sees the world differently. NDC is the "Universal Language" of your GPU.Imagine your screen is a graph. No matter how big your monitor is, the GPU treats the center as $(0, 0)$.The top-right corner is $(1, 1)$.The bottom-left corner is $(-1, -1)$.NDC is the coordinate of a 3D point after it has been "flattened" by the camera but before it has been turned into actual pixels.
2. uvscreenThis is a variable you created to bridge the gap between your 3D model and your 2D mouse trail.Your TrailCanvas (the mouse trail) doesn't know about 3D space; it only knows 2D coordinates from $0$ to $1$.The Problem: Your model is in 3D.The Solution: You take the NDC (which is $-1$ to $1$) and do some math to convert it to $0$ to $1$:ndc.xy.div(ndc.w).add(1).div(2)If NDC is $-1$, it becomes $0$.If NDC is $1$, it becomes $1$.uvscreen is essentially saying: "If I were to squash this 3D model flat against the glass of my monitor, what 2D coordinate would this specific vertex be touching?" ---
3. extrudeThis is the result of your search. It is a single number (a float) that tells the shader "How much mouse trail is at this exact spot?"In your code:const extrude = texture(trailTexture, uvscreen).r;The shader looks at your trailTexture (the 2D canvas).It looks at the uvscreen location.It pulls the value of the Red channel (.r).Since your trail is white on black:White = 1.0Black = 0.0extrude is the "intensity" of the mouse trail. It is the variable that tells the vertex shader "Pop up now!" and tells the fragment shader "Change color now!"