import React, { useEffect, useRef } from 'react';

interface MiceliumBackgroundProps {
  color?: string;
  liteMode?: boolean;
}

export const MiceliumBackground: React.FC<MiceliumBackgroundProps> = ({ color = '#7a9e6b', liteMode = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    if (liteMode) {
      // In mobile/lite mode, do not render resource-intensive animations
      ctx.clearRect(0, 0, width, height);
      return;
    }

    // Standard floating nodes
    const nodes: any[] = [];
    const maxNodes = 120;
    const connectionDistance = 140;

    for (let i = 0; i < maxNodes; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        baseVx: (Math.random() - 0.5) * 0.4,
        baseVy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2 + 1,
        active: 0 // nutrient energy
      });
    }

    // Temporary nutrient branch nodes spawned by mouse movement
    let tempNodes: any[] = [];
    const maxTempNodes = 300; // Increased to facilitate high density branching

    // Mouse state
    let mouseX = -1000;
    let mouseY = -1000;
    let lastMouseX = -1000;
    let lastMouseY = -1000;
    let mouseSpeed = 0;
    let isMoving = false;
    let stopTimeout: any = null;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      isMoving = true;

      // Spawn temporary mycelial hyphae nodes along the path
      if (lastMouseX !== -1000 && lastMouseY !== -1000) {
        const dist = Math.sqrt((mouseX - lastMouseX) ** 2 + (mouseY - lastMouseY) ** 2);
        mouseSpeed = Math.min(30, dist); // scale nutrient intensity with cursor speed

        if (dist > 6) {
          // Speed-dependent spawning: rapid swipes deposit richer nourishment nodes
          const spawnCount = Math.min(5, Math.ceil(dist / 12) + 1);
          for (let s = 0; s < spawnCount; s++) {
            if (tempNodes.length < maxTempNodes) {
              const angle = Math.random() * Math.PI * 2;
              const wanderAmt = 15 + mouseSpeed * 0.4;
              const speed = (Math.random() * 0.8 + 0.3) * (1.0 + mouseSpeed * 0.04);
              tempNodes.push({
                x: mouseX + (Math.random() - 0.5) * wanderAmt,
                y: mouseY + (Math.random() - 0.5) * wanderAmt,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1.0, // Decays from 1 to 0 (Entropy)
                // Dynamic radius scales with mouse sweep speed
                radius: (Math.random() * 2.5 + 1.2) * (1.0 + mouseSpeed * 0.015),
                driftPhase: Math.random() * Math.PI * 2
              });
            }
          }
        }
      }

      lastMouseX = mouseX;
      lastMouseY = mouseY;

      clearTimeout(stopTimeout);
      stopTimeout = setTimeout(() => {
        isMoving = false;
        mouseSpeed = 0;
      }, 250);
    };

    const handleMouseLeave = () => {
      mouseX = -1000;
      mouseY = -1000;
      lastMouseX = -1000;
      lastMouseY = -1000;
      mouseSpeed = 0;
      isMoving = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Ensure no leftover active shadow configurations leak out
      ctx.shadowBlur = 0;

      // 1. Draw glowing background field on active areas (nutrient glow)
      if (mouseX !== -1000 && mouseY !== -1000) {
        const fieldRadius = 260 + mouseSpeed * 3;
        const gradient = ctx.createRadialGradient(mouseX, mouseY, 5, mouseX, mouseY, fieldRadius);
        gradient.addColorStop(0, `${color}25`); // Slightly more vibrant core on motion
        gradient.addColorStop(0.35, `${color}0d`);
        gradient.addColorStop(0.8, `${color}03`);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(mouseX, mouseY, fieldRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Update and draw standard nodes
      ctx.fillStyle = color;
      ctx.strokeStyle = color;

      nodes.forEach((node, i) => {
        // Soft attraction towards the mouse if close (nutrient absorption)
        if (mouseX !== -1000 && mouseY !== -1000) {
          const dx = mouseX - node.x;
          const dy = mouseY - node.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          const attractionRange = 270 + mouseSpeed * 2;

          if (dist < attractionRange) {
            // Absorb nutrients -> speed up and glow
            node.active = Math.min(1.0, node.active + 0.08);

            // Pull towards cursor gently (hyphae magnetism)
            const force = (attractionRange - dist) / attractionRange * 0.24;
            node.vx += (dx / dist) * force;
            node.vy += (dy / dist) * force;
            
            // Limit speed to prevent chaotic vibration
            const maxVelocity = 1.3 + (node.active * 0.6);
            const speed = Math.sqrt(node.vx * node.vx + node.vy * node.vy);
            if (speed > maxVelocity) {
              node.vx = (node.vx / speed) * maxVelocity;
              node.vy = (node.vy / speed) * maxVelocity;
            }
          } else {
            // Entropy: decay active level and return to idle velocity
            node.active = Math.max(0, node.active - 0.007); // Slower dissipation for luxurious trailing persistence
            node.vx = node.vx * 0.94 + node.baseVx * 0.06;
            node.vy = node.vy * 0.94 + node.baseVy * 0.06;
          }
        } else {
          node.active = Math.max(0, node.active - 0.010);
          node.vx = node.vx * 0.96 + node.baseVx * 0.04;
          node.vy = node.vy * 0.96 + node.baseVy * 0.04;
        }

        // Apply velocities
        node.x += node.vx;
        node.y += node.vy;

        // Bounce boundaries
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;

        // Size expansion based on absorbed cursor nutrients
        const currentRadius = node.radius + (node.active * 2.8);

        // Render delicate bioglow for highly active synapses
        if (node.active > 0.4) {
          ctx.shadowColor = color;
          ctx.shadowBlur = node.active * 12;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, currentRadius, 0, Math.PI * 2);
        ctx.globalAlpha = 0.12 + (node.active * 0.50);
        ctx.fill();

        // Connect baseline network
        for (let j = i + 1; j < nodes.length; j++) {
          const other = nodes[j];
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          const combinedActive = Math.max(node.active, other.active);
          // High concentration of nutrients expands local conductivity grid: ranges grow significantly!
          const dynamicConnectDist = connectionDistance + (combinedActive * 75); // scales up to 215px

          if (dist < dynamicConnectDist) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            
            // Denser, thicker energetic wires near active clusters
            ctx.lineWidth = (1 - dist / dynamicConnectDist) * (0.9 + combinedActive * 2.5);
            
            if (combinedActive > 0.6) {
              ctx.shadowColor = color;
              ctx.shadowBlur = combinedActive * 6;
            } else {
              ctx.shadowBlur = 0;
            }

            ctx.globalAlpha = (0.13 - (dist / dynamicConnectDist) * 0.1) * (1.0 + combinedActive * 4.2);
            ctx.stroke();
          }
        }
      });

      // Reset shadows for secondary filament operations
      ctx.shadowBlur = 0;

      // 3. Update and draw temporary nutrient "hyphae" branches (Entropy decay)
      tempNodes = tempNodes.filter(node => node.life > 0.005);
      
      tempNodes.forEach((node, idx) => {
        // Slow speed and decay life (Smooth biological dissipation)
        node.life -= 0.005; // Spores stay visible for up to 3 seconds for beautiful trace visual patterns

        // Add subtle drifting microcurrents (harmonic wander oscillations)
        node.driftPhase += 0.02;
        const driftX = Math.sin(node.driftPhase) * 0.3;
        const driftY = Math.cos(node.driftPhase) * 0.15;

        node.x += (node.vx * node.life) + driftX;
        node.y += (node.vy * node.life) + driftY;

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * node.life, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = node.life * 0.8;
        ctx.fill();

        // Connect temporary nodes to nearby standard nodes
        nodes.forEach(stdNode => {
          const dx = node.x - stdNode.x;
          const dy = node.y - stdNode.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          const localBondDist = 115 + (stdNode.active * 35);

          if (dist < localBondDist) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(stdNode.x, stdNode.y);
            ctx.lineWidth = (1 - dist / localBondDist) * node.life * 2.0;
            ctx.strokeStyle = color;
            ctx.globalAlpha = (1 - dist / localBondDist) * node.life * 0.55;
            ctx.stroke();
          }
        });

        // Inter-connect temporary nodes together! This draws hyper-dense filaments near the cursor
        for (let nextIdx = idx + 1; nextIdx < tempNodes.length; nextIdx++) {
          const companion = tempNodes[nextIdx];
          const dx = node.x - companion.x;
          const dy = node.y - companion.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 85) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(companion.x, companion.y);
            // Dense vibrant wires right under mouse activity
            const combinedLife = Math.min(node.life, companion.life);
            ctx.lineWidth = (1 - dist / 85) * combinedLife * 2.4;
            ctx.strokeStyle = color;
            ctx.globalAlpha = (1 - dist / 85) * combinedLife * 0.60;
            ctx.stroke();
          }
        }
      });

      requestAnimationFrame(animate);
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', handleResize);
    const animationId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      clearTimeout(stopTimeout);
      cancelAnimationFrame(animationId);
    };
  }, [color]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 bg-[#0a0a0a] pointer-events-none"
    />
  );
};
