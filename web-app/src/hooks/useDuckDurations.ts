import { useState } from 'react';
import { createSeededRandom, randomUniform } from './useSeededRandom';

interface UseDuckDurationsOptions {
  seed?: number;
  baseDuration?: number;
  timeStep?: number;
  narrowDiffRange?: [number, number];
  notableDiffRange?: [number, number];
  notableDiffChance?: number;
}

const useDuckDurations = (
  duckIds: string[],
  options: UseDuckDurationsOptions = {}
) => {
  const {
    seed = Math.floor(Math.random() * 2 ** 31),
    baseDuration = 30,
    timeStep = 0.1,
    narrowDiffRange = [0.05, 0.1],
    notableDiffRange = [0.1, 0.2],
    notableDiffChance = 0.3,
  } = options;

  // Init the deterministic random generator
  createSeededRandom(seed);

  const [duckDurations, setDuckDurations] = useState(
    () => generateDuckDurations(duckIds, baseDuration, timeStep, narrowDiffRange, notableDiffRange, notableDiffChance, seed)
  );

  const regenerateDuckDurations = () => {
    setDuckDurations(
      generateDuckDurations(duckIds, baseDuration, timeStep, narrowDiffRange, notableDiffRange, notableDiffChance, seed)
    );
  };

  return { duckDurations, regenerateDuckDurations };
};

const generateDuckDurations = (
  duckIds: string[],
  baseDuration: number,
  timeStep: number,
  narrowDiffRange: [number, number],
  notableDiffRange: [number, number],
  notableDiffChance: number,
  seed: number
) => {

  // Init the deterministic random generator
  const randFn = createSeededRandom(seed);

  const duckDurations: Record<string, number> = {};
  let currentDuration = baseDuration;

  for (let i = 0; i < duckIds.length; i++) {
    const duckId = duckIds[i];
    if (i === 0) {
      duckDurations[duckId] = parseFloat(currentDuration.toFixed(1));
      continue;
    }

    // Décide s'il faut une différence "notable" ou "narrow"
    let diffRange = narrowDiffRange;
    if (randFn() < notableDiffChance) {
      diffRange = notableDiffRange;
    }

    const diff = parseFloat(
      (Math.round(randomUniform(diffRange[0], diffRange[1], randFn) / timeStep) *
        timeStep).toFixed(1)
    );

    currentDuration += diff;
    currentDuration = parseFloat(currentDuration.toFixed(1));
    duckDurations[duckId] = currentDuration;
  }

  return duckDurations;
};

export default useDuckDurations;
