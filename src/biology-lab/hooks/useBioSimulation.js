import { useEffect, useRef } from 'react';
import { useBioStore } from '../store';
import { SpatialHash } from '../utils/spatialHash';
import { syncSynthesisUtil } from '../../hooks/useResourceSync';
import { useProgressionStore } from '../../store/progressionStore';
import { useInventory } from '../../store/inventory';

const FOOD_VALUE = 20; 
const BASE_PHOTOSYNTHESIS = 0.8;

export const useBioSimulation = () => {
  const isRunning = useBioStore((s) => s.isRunning);
  const agents = useBioStore((s) => s.agents);
  const soup = useBioStore((s) => s.soup);
  const foodItems = useBioStore((s) => s.foodItems);
  const toxins = useBioStore((s) => s.toxins);
  const worldSize = useBioStore((s) => s.worldSize);
  const colonyNonce = useBioStore((s) => s.colonyNonce || 0);
  const setAgents = useBioStore((s) => s.setAgents);
  const setFoodItems = useBioStore((s) => s.setFoodItems);
  const updateSoup = useBioStore((s) => s.updateSoup);

  const lastFrameTime = useRef(0);
  const lastStoreUpdate = useRef(0);
  const foodSpawnTimer = useRef(0);
  const pendingSoupConsumedRef = useRef(0);
  const soupRef = useRef(soup);
  const toxinsRef = useRef(toxins);
  const worldSizeRef = useRef(worldSize);
  soupRef.current = soup;
  toxinsRef.current = toxins;
  worldSizeRef.current = worldSize;
  
  const agentsRef = useRef([]);
  const foodRef = useRef([]);
  const hasInitialized = useRef(false);
  const syncedNonceRef = useRef(-1);

  // Spatial Hashes for O(N) collision detection
  const agentHash = useRef(new SpatialHash(40)); // Cell size 40
  const foodHash = useRef(new SpatialHash(40));

  useEffect(() => {
    if (!isRunning || !hasInitialized.current || colonyNonce !== syncedNonceRef.current) {
      agentsRef.current = (agents || []).map(a => ({...a}));
      foodRef.current = (foodItems || []).map(f => ({...f, eaten: false}));
      hasInitialized.current = true;
      syncedNonceRef.current = colonyNonce;
    }
  }, [agents, foodItems, isRunning, colonyNonce]);

  useEffect(() => {
    let animationFrameId;

    const tick = (timestamp) => {
      // Throttle to ~30 FPS (33ms)
      if (timestamp - lastFrameTime.current < 33) {
        animationFrameId = requestAnimationFrame(tick);
        return;
      }

      if (!lastFrameTime.current) lastFrameTime.current = timestamp;
      const deltaTime = Math.min(timestamp - lastFrameTime.current, 100); 
      lastFrameTime.current = timestamp;

      if (isRunning) {
        let nextAgentsCount = 0;
        let nextFoodCount = 0;
        const newBorns = [];
        const bioState = useBioStore.getState();
        const env = bioState.environment || { temperature: 37, nutrients: 80, radiation: 0 };
        
        // Progress active Bioreactor Stress Trial
        if (bioState.stressTrial?.active) {
          bioState.updateStressTrial(deltaTime / 1000);
        }
        
        const cx = worldSize.width / 2;
        const cy = worldSize.height / 2;
        const radius = Math.min(worldSize.width, worldSize.height) / 2 - 20;

        const currentAgents = agentsRef.current;
        const currentFood = foodRef.current;

        // --- 0. Rebuild Spatial Hashes ---
        agentHash.current.clear();
        foodHash.current.clear();
        
        for (let i = 0; i < currentAgents.length; i++) {
          const a = currentAgents[i];
          if (a.energy > 0) agentHash.current.insert(a);
        }
        for (let i = 0; i < currentFood.length; i++) {
          const f = currentFood[i];
          if (!f.eaten) foodHash.current.insert(f);
        }

        // --- 1. Food Spawning Logic (Scaled by Nutrients) ---
        foodSpawnTimer.current += deltaTime;
        const spawnInterval = Math.max(80, 320 - ((env.nutrients || 80) / 100) * 220);
        if (foodSpawnTimer.current > spawnInterval) { 
           if (soup.glucose > 0) {
             const angle = Math.random() * Math.PI * 2;
             const r = Math.sqrt(Math.random()) * radius;
             const newFood = {
               id: `food-${Date.now()}-${Math.random()}`,
               x: cx + r * Math.cos(angle),
               y: cy + r * Math.sin(angle),
               energy: FOOD_VALUE,
               eaten: false
             };
             currentFood.push(newFood);
             
             pendingSoupConsumedRef.current += 1;
             foodSpawnTimer.current = 0;
           }
        }

        // --- 2. Simulation Step ---
        for (let i = 0; i < currentAgents.length; i++) {
          const a = currentAgents[i];
          if (a.energy <= 0) continue;

          const genome = a.genome;
          
          const diet = genome.diet; // 0: Herb, 1: Carn, 2: Photo
          const sense = genome.sense || 100;
          const speed = genome.speed || 1;
          const size = a.radius || 10;
          const bmr = genome.metabolism || 0.1;

          // --- A. Metabolism (Scaled by Temperature) ---
          const tempFactor = Math.max(0.2, (env.temperature || 37) / 37);
          const burn = (bmr * (deltaTime / 16)) * tempFactor; 
          a.energy -= burn;

          // --- B. Movement & Physics ---
          let targetX = null, targetY = null;
          let minDist = Infinity;

          if (diet === 1) { // Carnivore
             const potentialPrey = agentHash.current.query(a.x, a.y, sense);
             
             for (let j = 0; j < potentialPrey.length; j++) {
               const other = potentialPrey[j];
               if (other.id === a.id || other.energy <= 0) continue;
               if (size > (other.radius || 10) * 1.2) { 
                 const dx = other.x - a.x;
                 const dy = other.y - a.y;
                 const d2 = dx*dx + dy*dy;
                 if (d2 < sense * sense && d2 < minDist) {
                   minDist = d2;
                   targetX = other.x;
                   targetY = other.y;
                 }
               }
             }
          } else if (diet === 0) { // Herbivore
             const potentialFood = foodHash.current.query(a.x, a.y, sense);
             
             for (let j = 0; j < potentialFood.length; j++) {
               const f = potentialFood[j];
               if (f.eaten) continue;
               
               const dx = f.x - a.x;
               const dy = f.y - a.y;
               const d2 = dx*dx + dy*dy;
               if (d2 < sense * sense && d2 < minDist) {
                 minDist = d2;
                 targetX = f.x;
                 targetY = f.y;
               }
             }
          }

          let vx = a.vx || 0;
          let vy = a.vy || 0;

          // Apply Forces
          if (targetX !== null) {
            const angle = Math.atan2(targetY - a.y, targetX - a.x);
            vx += Math.cos(angle) * 0.5 * speed;
            vy += Math.sin(angle) * 0.5 * speed;
          } else {
            vx += (Math.random() - 0.5) * 0.5 * speed;
            vy += (Math.random() - 0.5) * 0.5 * speed;
          }

          vx *= 0.92;
          vy *= 0.92;
          a.vx = vx;
          a.vy = vy;
          a.x += vx;
          a.y += vy;

          // Proton Gradient & ATP Motility Expenditure
          const motilityBurn = (vx * vx + vy * vy) * 0.04;
          a.energy -= motilityBurn;

          // Boundary
          const dx = a.x - cx;
          const dy = a.y - cy;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist + size > radius) {
             const angle = Math.atan2(dy, dx);
             a.x = cx + Math.cos(angle) * (radius - size);
             a.y = cy + Math.sin(angle) * (radius - size);
             a.vx *= -0.5;
             a.vy *= -0.5;
          }

          // --- C. Feeding Interactions & Energy Capture ---
          if (diet === 2) { 
             // Photoautotroph: Upper illumination gradient
             const lightFactor = Math.max(0.2, (cy - a.y + radius) / (2 * radius));
             a.energy += BASE_PHOTOSYNTHESIS * (size / 10) * lightFactor; 
          } else if (diet === 0) { 
             // Chemotroph: Hydrothermal center gradient bonus
             if (dist < 160) {
               a.energy += 0.25;
             }
             const contactFood = foodHash.current.query(a.x, a.y, size + 5);
             
             for (let j = 0; j < contactFood.length; j++) {
               const f = contactFood[j];
               if (f.eaten) continue;
               
               const fx = f.x - a.x;
               const fy = f.y - a.y;
               if (fx*fx + fy*fy < (size + 5)*(size + 5)) {
                 a.energy += f.energy;
                 f.eaten = true;
                 if (a.energy > 500) break; 
               }
             }
          } else if (diet === 1) { 
             const contactPrey = agentHash.current.query(a.x, a.y, size + 20);
             
             for (let j = 0; j < contactPrey.length; j++) {
               const other = contactPrey[j];
               if (other.id === a.id || other.energy <= 0) continue;
               if (size > (other.radius || 10) * 1.2) {
                 const ox = other.x - a.x;
                 const oy = other.y - a.y;
                 if (ox*ox + oy*oy < (size + other.radius) * (size + other.radius) * 0.6) {
                    a.energy += (other.energy * 0.5) + (other.radius * 2);
                    other.energy = -1; // Mark as dead
                 }
               }
             }
          }

          // --- D. Toxicity ---
          for (let j = 0; j < toxins.length; j++) {
             const t = toxins[j];
             const tx = t.x - a.x;
             const ty = t.y - a.y;
             if (tx*tx + ty*ty < (t.radius + size)*(t.radius + size)) {
               a.energy -= 2;
             }
          }

          // --- E. Mitosis ---
          const splitThreshold = 200 + (size * 5);
          if (a.energy > splitThreshold) {
             const cost = splitThreshold * 0.6;
             a.energy -= cost;

             if (Math.random() < 0.2) {
                 const enzymeType = Math.random() > 0.5 ? 'polymerase' : 'lipase';
                 syncSynthesisUtil(enzymeType, 1);
             }

             // Scaled by environmental radiation
             const mRate = 0.05 + ((env.radiation || 0) / 100) * 0.4;
             const childGenome = {
               ...genome,
               speed: genome.speed * (1 + (Math.random() - 0.5) * mRate),
               metabolism: genome.metabolism * (1 + (Math.random() - 0.5) * mRate),
               sense: (genome.sense || 100) * (1 + (Math.random() - 0.5) * mRate),
             };
             
             const child = {
               ...a,
               id: `agent-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
               x: a.x + (Math.random() - 0.5) * size,
               y: a.y + (Math.random() - 0.5) * size,
               vx: -a.vx,
               vy: -a.vy,
               energy: cost * 0.8,
               radius: size * (1 + (Math.random() - 0.5) * 0.05),
               genome: childGenome
             };
             newBorns.push(child);

             // Trigger global LUCA survival & quest unlock
             try {
               useProgressionStore.getState().completeQuest('bio_luca');
               useInventory.getState().markDiscovered('LUCA_SURVIVAL');
             } catch (e) {}
          }

          // --- F. Death Check & Compaction ---
          if (a.energy > 0) {
            currentAgents[nextAgentsCount++] = a;
          } else {
            const corpse = {
               id: `corpse-${a.id}`,
               x: a.x,
               y: a.y,
               energy: size * 2,
               eaten: false
            };
            currentFood.push(corpse);
          }
        }

        // Compaction of agents
        currentAgents.length = nextAgentsCount;
        for (let i = 0; i < newBorns.length; i++) {
          currentAgents.push(newBorns[i]);
        }

        // Compaction of food
        for (let i = 0; i < currentFood.length; i++) {
          const f = currentFood[i];
          if (!f.eaten) {
            currentFood[nextFoodCount++] = f;
          }
        }
        currentFood.length = nextFoodCount;

        // Throttled Store Update (e.g., 10 FPS = 100ms)
        if (timestamp - lastStoreUpdate.current > 100) {
          lastStoreUpdate.current = timestamp;
          setAgents([...currentAgents]);
          setFoodItems([...currentFood]);
          
          if (pendingSoupConsumedRef.current > 0) {
            const currentSoup = soupRef.current || { glucose: 0 };
            updateSoup({ glucose: Math.max(0, (currentSoup.glucose || 0) - pendingSoupConsumedRef.current) });
            pendingSoupConsumedRef.current = 0;
          }
        }
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isRunning, setAgents, setFoodItems, updateSoup]);
};