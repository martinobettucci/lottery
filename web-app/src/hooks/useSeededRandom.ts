import { useState } from 'react';

/**
 * Simple pseudo-random generator pour reproduire le comportement "seeded" de Python's random.
 * (Basé sur un générateur linéaire congruentiel, adapté pour la démonstration.)
 */
export function createSeededRandom(seed: number) {
  let m = 0x80000000; // 2**31
  let a = 1103515245;
  let c = 12345;
  let state = seed ? seed : Math.floor(Math.random() * (m - 1));

  return () => {
    state = (Number(a) * Number(state) + Number(c)) % Number(m);
    return state / (m - 1);
  };
}

/**
 * Retourne un nombre aléatoire flottant compris entre min (inclus) et max (exclus).
 */
export function randomUniform(min: number, max: number, randFn: () => number): number {
  return min + (max - min) * randFn();
}

const useSeededRandom = (seed: number) => {
  const randFn = createSeededRandom(seed);
  const [randomNumber, setRandomNumber] = useState(randFn());

  const generateNewRandomNumber = () => {
    setRandomNumber(randFn());
  };

  const getUniformRandom = (min: number, max: number) => randomUniform(min, max, randFn);

  return { randomNumber, generateNewRandomNumber, getUniformRandom };
};

export default useSeededRandom;
