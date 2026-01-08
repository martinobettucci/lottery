import { useState } from 'react';
import {DuckTelemetry} from "../app/@types/Duck.types";

interface UsePostProcessedRaceDataOptions {
  targetDistance?: number;
}

const usePostProcessedRaceData = (
  raceData: Record<string, DuckTelemetry[]>,
  options: UsePostProcessedRaceDataOptions = {}
) => {
  const { targetDistance = 1000 } = options;

  const [postProcessedRaceData, setPostProcessedRaceData] = useState(
    () => postProcessRaceData(raceData, targetDistance)
  );

  const regeneratePostProcessedRaceData = () => {
    setPostProcessedRaceData(postProcessRaceData(raceData, targetDistance));
  };

  return { postProcessedRaceData, regeneratePostProcessedRaceData };
};

const postProcessRaceData = (
  raceData: Record<string, DuckTelemetry[]>,
  targetDistance: number
) => {
  const scaledRaceData: Record<string, DuckTelemetry[]> = {};

  Object.entries(raceData).forEach(([duckId, data]) => {
    const distances = data.map((point) => point.distance);
    const maxDistance = Math.max(...distances);

    // On ramène chaque distance à la targetDistance en conservant les proportions
    const scaledDistances = distances.map(
      (d) => (d / maxDistance) * targetDistance
    );

    scaledRaceData[duckId] = data.map((point, i) => ({
      ...point,
      distance: scaledDistances[i],
    }));
  });

  return scaledRaceData;
};

export default usePostProcessedRaceData;
