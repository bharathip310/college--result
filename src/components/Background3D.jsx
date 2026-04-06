import { useEffect, useRef } from 'react';

const Background3D = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particles = [];
    const numParticles = 120; // Number of floating network nodes
    
    // Initialize 3D particles with random positions and velocities
    for (let i = 0; i < numParticles; i++) {
        particles.push({
            x: (Math.random() - 0.5) * 2000,
            y: (Math.random() - 0.5) * 2000,
            z: (Math.random() - 0.5) * 2000,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5,
            vz: (Math.random() - 0.5) * 1.5,
        });
    }

    let reqId;
    let angle = 0; // Camera rotation

    // Adjust perspective
    const focalLength = 800;

    const draw = () => {
      // Clear screen with deep space background color
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, width, height);

      // Slowly rotate the entire network uniformly
      angle += 0.0015;

      const centerX = width / 2;
      const centerY = height / 2;

      ctx.save();
      ctx.translate(centerX, centerY);

      // Perform movement and 3D to 2D projection
      const projected = particles.map(p => {
        // Move particle
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        // Bounce inside a generic 3D cube
        const boxSize = 1000;
        if (Math.abs(p.x) > boxSize) p.vx *= -1;
        if (Math.abs(p.y) > boxSize) p.vy *= -1;
        if (Math.abs(p.z) > boxSize) p.vz *= -1;

        // 1) Rotate camera globally around Y axis
        const rx = p.x * Math.cos(angle) - p.z * Math.sin(angle);
        const rz = p.z * Math.cos(angle) + p.x * Math.sin(angle);
        const ry = p.y;

        // 2) Push shape back so the camera sees it completely
        const zCamera = rz + 1400; 

        let scale = 0;
        let x2d = 0;
        let y2d = 0;
        
        if (zCamera > 0) {
           scale = focalLength / zCamera;
           x2d = rx * scale;
           y2d = ry * scale;
        }
        
        return {
            x: x2d,
            y: y2d,
            scale,
            zCamera,
            original: p // Keep reference for 3D distance calculation
        };
      });

      // 1) Render connections (Draw lines between close nodes)
      for (let i = 0; i < projected.length; i++) {
        const p1 = projected[i];
        if (p1.zCamera <= 0) continue;

        for (let j = i + 1; j < projected.length; j++) {
            const p2 = projected[j];
            if (p2.zCamera <= 0) continue;

            const dx = p1.original.x - p2.original.x;
            const dy = p1.original.y - p2.original.y;
            const dz = p1.original.z - p2.original.z;
            const distSq = dx*dx + dy*dy + dz*dz;
            
            const connectionRadius = 350; // Threshold to link nodes
            const connectionRadiusSq = connectionRadius * connectionRadius;

            if (distSq < connectionRadiusSq) {
              const alpha = 1 - Math.sqrt(distSq) / connectionRadius;
              const averageZ = (p1.zCamera + p2.zCamera) / 2;
              const depthAlpha = Math.max(0, 1 - (averageZ / 3000));
              
              const finalAlpha = alpha * depthAlpha; 
              
              if (finalAlpha > 0.02) {
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = `rgba(108, 99, 255, ${finalAlpha * 0.8})`; // #6c63ff violet/indigo
                ctx.lineWidth = Math.max(0.1, (p1.scale + p2.scale) * 0.4);
                ctx.stroke();
              }
            }
        }
      }

      // 2) Render nodes (dots)
      projected.forEach(p => {
        if (p.zCamera > 0) {
            const depthAlpha = Math.max(0.1, 1 - (p.zCamera / 3000));
            const pointSize = Math.max(0.5, 3 * p.scale);
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, pointSize, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(167, 139, 250, ${depthAlpha})`; // #a78bfa bright purple
            ctx.fill();
        }
      });

      ctx.restore();
      reqId = requestAnimationFrame(draw);
    };

    draw();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(reqId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none' // Ensures users can still click the UI!
      }}
    />
  );
};

export default Background3D;
