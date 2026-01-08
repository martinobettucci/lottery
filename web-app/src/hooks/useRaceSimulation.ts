import { useState } from 'react';
import { createSeededRandom, randomUniform } from './useSeededRandom';
import {DuckState, DuckTelemetry} from "../app/@types/Duck.types";

interface UseRaceSimulationOptions {
  timeStep?: number;
  seed?: number;
}

const useRaceSimulation = (
  duckDurationsDict: Record<string, number>,
  options: UseRaceSimulationOptions = {}
) => {
  const { timeStep = 0.1, seed = Math.floor(Math.random() * 2 ** 31) } = options;

  // Initialize the deterministic random generator
  createSeededRandom(seed);

  const [raceData, setRaceData] = useState(
    () => simulateRace(duckDurationsDict, timeStep, seed)
  );

  const regenerateRaceSimulation = () => {
    setRaceData(simulateRace(duckDurationsDict, timeStep, seed));
  };

  return { raceData, regenerateRaceSimulation };
};

const simulateRace = (
  duckDurationsDict: Record<string, number>,
  timeStep: number,
  seed: number
) => {
  // Générateur pseudo-aléatoire
  const randFn = createSeededRandom(seed);

  // Initialise chaque canard avec ses paramètres
  const ducks: DuckState[] = Object.keys(duckDurationsDict).map((duckId) => {
    return {
      id: duckId,
      base_speed: randomUniform(7, 10, randFn),
      variance: randomUniform(1, 2, randFn),
      max_stamina: randomUniform(50, 70, randFn),
      stamina: randomUniform(50, 70, randFn),
      stamina_regen_throttle: randomUniform(0.5, 1.0, randFn),
      stamina_regen_recovery: randomUniform(3, 5, randFn),
      stamina_depletion_sprint: randomUniform(10, 15, randFn),
      sprint_bonus: randomUniform(4, 6, randFn),
      min_speed_factor: 0.2,
      max_speed_factor: 0.8,
      state: "throttling",
      sprint_duration: randomUniform(2, 4, randFn),
      sprint_timer: 0,
      recovery_timer: 0,
      cumulative_throttle_chance: 0,
      cumulative_sprint_chance: 0,
      distance: 0,
      race_duration: duckDurationsDict[duckId],
    };
  });

  // Prépare la structure de retour
  const raceData: Record<string, DuckTelemetry[]> = {};
  ducks.forEach((duck) => {
    raceData[duck.id] = [];
  });

  // Simulation
  for (const duck of ducks) {
    const maxTime = duck.race_duration;
    const iterations = Math.floor(maxTime / timeStep);

    for (let t = 0; t < iterations; t++) {
      // Arrondi au dixième
      const currentTime = parseFloat((t * timeStep).toFixed(1));

      // Gestion des états avec un switch
      switch (duck.state) {
        case "sprinting": {
          duck.stamina -= duck.stamina_depletion_sprint * timeStep;
          duck.sprint_timer -= timeStep;
          if (duck.stamina <= 0 || duck.sprint_timer <= 0) {
            duck.state = "recovering";
            duck.recovery_timer = 0;
            duck.cumulative_throttle_chance = 0;
          }
          break;
        }
        case "recovering": {
          duck.stamina += duck.stamina_regen_recovery * timeStep;
          duck.recovery_timer += timeStep;

          let recoverySpeedFactor =
            duck.min_speed_factor +
            (duck.stamina / duck.max_stamina) *
              (duck.max_speed_factor - duck.min_speed_factor);

          // Clamp
          recoverySpeedFactor = Math.max(
            duck.min_speed_factor,
            Math.min(recoverySpeedFactor, duck.max_speed_factor)
          );

          const minRecoveryTime =
            (duck.max_stamina * 0.3) / duck.stamina_regen_recovery;
          if (duck.recovery_timer >= minRecoveryTime) {
            duck.cumulative_throttle_chance +=
              Math.pow(duck.stamina / duck.max_stamina, 2) * timeStep;
            if (duck.cumulative_throttle_chance >= 1.0) {
              duck.state = "throttling";
              duck.cumulative_sprint_chance = 0;
            }
          }
          break;
        }
        case "throttling": {
          duck.stamina += duck.stamina_regen_throttle * timeStep;
          if (duck.stamina >= duck.max_stamina * 0.5) {
            duck.cumulative_sprint_chance +=
              Math.pow(
                (duck.stamina - duck.max_stamina * 0.5) /
                  (duck.max_stamina * 0.5),
                2
              ) * timeStep;
            if (duck.cumulative_sprint_chance >= 1.0) {
              duck.state = "sprinting";
              duck.sprint_timer = duck.sprint_duration;
              duck.cumulative_throttle_chance = 0;
            }
          }
          break;
        }
      }

      // Clamp stamina
      duck.stamina = Math.max(0, Math.min(duck.stamina, duck.max_stamina));

      let speed = 0;
      // Détermine la vitesse en fonction de l’état
      switch (duck.state) {
        case "sprinting": {
          speed =
            duck.base_speed +
            randomUniform(-duck.variance, duck.variance, randFn) +
            duck.sprint_bonus;
          break;
        }
        case "recovering": {
          let recoverySpeedFactor =
            duck.min_speed_factor +
            (duck.stamina / duck.max_stamina) *
              (duck.max_speed_factor - duck.min_speed_factor);
          recoverySpeedFactor = Math.max(
            duck.min_speed_factor,
            Math.min(recoverySpeedFactor, duck.max_speed_factor)
          );
          speed = duck.base_speed * recoverySpeedFactor;
          break;
        }
        case "throttling": {
          speed =
            duck.base_speed +
            randomUniform(-duck.variance, duck.variance, randFn);
          break;
        }
      }

      duck.distance += speed * timeStep;

      raceData[duck.id].push({
        time: currentTime,
        distance: duck.distance,
        stamina: duck.stamina,
        max_stamina: duck.max_stamina,
        state: duck.state,
      });
    }
  }

  return raceData;
};

export default useRaceSimulation;
