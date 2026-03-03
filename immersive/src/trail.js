export class TrailCanvas {
    constructor(width = 512, height = 512) {
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');

        this.ctx.fillStyle = 'black';
        this.ctx.fillRect(0, 0, width, height);

        this.circleRadius = width * 0.05;
        this.fadeAlpha = 0.02;

        this.time = 0;
    }

    update(mouse) {
        // THE FADE EFFECT:
        // Instead of clearing the screen, we draw a semi-transparent black rectangle
        // over the whole thing. This makes old white circles look dimmer every frame.
        this.ctx.fillStyle = `rgba(0,0,0,${this.fadeAlpha})`;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.time += 0.09;
        if (mouse && mouse.x !== undefined && mouse.y !== undefined) {

            const maxWobble = 45;
            const gradientRadius = this.circleRadius + maxWobble;
            const gradient = this.ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, gradientRadius);
            gradient.addColorStop(0, 'rgb(255, 187, 0)')
            gradient.addColorStop(0.1, 'rgba(255,187,0,0.95)');
            gradient.addColorStop(0.2, 'rgba(255,255,255,0.95)');
            gradient.addColorStop(0.4, 'rgba(255,255,255,0.8)');
            gradient.addColorStop(0.6, 'rgba(255,255,255,0.5)');
            gradient.addColorStop(0.8, 'rgba(255,255,255,0.2)');
            gradient.addColorStop(0.95, 'rgba(255,255,255,0.1)');
            gradient.addColorStop(1, 'rgba(255,255,255,0)');
            this.ctx.fillStyle = gradient;
            this.ctx.filter = 'blur(10px)';
            this.ctx.beginPath();

            const numPoints = 90;

            for (let i = 0; i <= numPoints; i++) {
                // Get the current angle around the circle (0 to 2*PI)
                const angle = (i / numPoints) * Math.PI * 2;

                // Add two waves together for a chaotic, organic offset
                // Play with the numbers (3, 10, 5) to change how spiky or fast it is
                const radiusOffset =
                    Math.sin(angle * 15 + this.time * 0.5) * 1 +
                    Math.cos(angle * 3 - this.time * 3) * 2;

                const r = this.circleRadius + radiusOffset;

                // Convert angle + radius back into X/Y coordinates
                const px = mouse.x + Math.cos(angle) * r;
                const py = mouse.y + Math.sin(angle) * r;

                // Move the pen to the first point, then draw lines to the rest
                if (i === 0) {
                    this.ctx.moveTo(px, py);
                } else {
                    this.ctx.lineTo(px, py);
                }
            }
            this.ctx.closePath()
            this.ctx.fill();
        }
    }

    getTexture() {
        return this.canvas;
    }
}

