import { useEffect, useRef } from "react";

export default function LiquidGridBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let width, height, rows, cols;
    const spacing = 35;
    const points = [];
    const mouse = { x: -1000, y: -1000 };
    let animationId;

    class Point {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.baseX = x;
        this.baseY = y;
        this.vx = 0;
        this.vy = 0;
      }

      update() {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const force = (120 - dist) / 120;

        if (dist < 120) {
          const angle = Math.atan2(dy, dx);
          this.vx -= Math.cos(angle) * force * 6;
          this.vy -= Math.sin(angle) * force * 6;
        }

        this.vx += (this.baseX - this.x) * 0.06;
        this.vy += (this.baseY - this.y) * 0.06;
        this.vx *= 0.88;
        this.vy *= 0.88;

        this.x += this.vx;
        this.y += this.vy;
      }

      draw() {
        const speed = Math.sqrt(this.vx ** 2 + this.vy ** 2);
        const opacity = 0.05 + speed * 0.2;
        const blueIntensity = Math.min(255, 120 + speed * 50);

        ctx.fillStyle = `rgba(255, ${blueIntensity}, 246, ${opacity})`;
        ctx.beginPath();
        ctx.roundRect(this.x - 2, this.y - 2, 4, 4, 1);
        ctx.fill();

        ctx.strokeStyle = `rgba(255,130,246,${opacity * 0.2})`;
        ctx.strokeRect(
          this.x - spacing / 2,
          this.y - spacing / 2,
          spacing,
          spacing
        );
      }
    }

    function init() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      cols = Math.ceil(width / spacing) + 1;
      rows = Math.ceil(height / spacing) + 1;
      points.length = 0;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          points.push(new Point(x * spacing, y * spacing));
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);

      ctx.beginPath();
      ctx.strokeStyle = "rgba(59,130,246,0.04)";
      for (let i = 0; i < width; i += spacing) {
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
      }
      for (let i = 0; i < height; i += spacing) {
        ctx.moveTo(0, i);
        ctx.lineTo(width, i);
      }
      ctx.stroke();

      points.forEach((p) => {
        p.update();
        p.draw();
      });

      animationId = requestAnimationFrame(animate);
    }

    const onMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const onResize = () => init();

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("resize", onResize);

    init();
    animate();

    // 🔴 Cleanup (important for React)
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 pointer-events-none"
    />
  );
}
