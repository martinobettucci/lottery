"use client";

import { useState, useEffect } from "react";
import RaceFlag from "./RaceFlag";
import RaceLane from "./RaceLane";
import useDuckDurations from "../hooks/useDuckDurations";
import useRaceSimulation from "../hooks/useRaceSimulation";
import usePostProcessedRaceData from "../hooks/usePostProcessedRaceData";
import { motion } from "framer-motion";
import AudioController from "./AudioController";
import {Prize} from "../app/@types/Raffle.types";

interface RaceTelemetryProps {
  duckIds: string[];
  seed: number;
  baseDuration: number;
  winners: number;
  participants: Record<string, string>;
  contestName: string;
  prizes: Prize[];
}

// Utility function to shuffle an array
const shuffleArray = (array: string[]) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const RaceTelemetry = ({ duckIds, seed, baseDuration, winners, participants, contestName, prizes }: RaceTelemetryProps) => {
  const timeStep = 0.1; // Simulation is 10 fps
  const { duckDurations } = useDuckDurations(duckIds, {
    seed,
    baseDuration,
    timeStep,
  });
  const { raceData } = useRaceSimulation(duckDurations, { seed, timeStep });
  const { postProcessedRaceData } = usePostProcessedRaceData(raceData);

  const LANE_HEIGHT = 25; // Fixed lane height in pixels

  // Initialize lane assignments as an array where index = lane number, value = duckId
  const [laneAssignment, setLaneAssignment] = useState<string[]>([]);

  // Track positions
  const [lanePositions, setLanePositions] = useState<Record<string, number>>(
    () => duckIds.reduce((acc, id) => ({ ...acc, [id]: 0 }), {})
  );

  // Track winners
  const [laneRank, setLaneRank] = useState<Record<string, number>>(() =>
    duckIds.reduce((acc, id) => ({ ...acc, [id]: 0 }), {})
  );

  const [currentTime, setCurrentTime] = useState(0);
  const [raceStarted, setRaceStarted] = useState(false);
  const [raceEnded, setRaceEnded] = useState(false);

  useEffect(() => {
    // Shuffle and assign to lanes
    setLaneAssignment(shuffleArray(duckIds));
  }, [duckIds]);

  useEffect(() => {
    if (raceStarted) {
      const intervalId = setInterval(() => {
        const nextTime = currentTime + timeStep;
        const newPositions = { ...lanePositions };

        // Update positions based on telemetry data
        Object.keys(postProcessedRaceData).forEach((duckId) => {
          const telemetry = postProcessedRaceData[duckId];
          const idx = Math.floor(nextTime / timeStep);
          if (idx < telemetry.length) {
            newPositions[duckId] = telemetry[idx].distance;
          }
        });

        // Calculate ranks based on updated positions
        const sortedDuckIds = Object.keys(newPositions).sort(
          (a, b) => newPositions[b] - newPositions[a] // Sort descending by distance
        );
        const newRanks: Record<string, number> = {};
        sortedDuckIds.forEach((duckId, index) => {
          newRanks[duckId] = index + 1; // Rank starts at 1
        });
        setLaneRank(newRanks);

        setLanePositions(newPositions);
        setCurrentTime(nextTime);

        // Check if the race is over
        if (nextTime >= Math.max(...Object.values(duckDurations))) {
          clearInterval(intervalId);
          setRaceEnded(true);
          return;
        }

        // Attempt lane swap with a small probability
        if (Math.random() < 0.05) {
          // 5% chance per interval
          doLaneSwap(nextTime);
        }
      }, 1000 * timeStep); // Equals the simulation clock

      return () => clearInterval(intervalId);
    }
  }, [
    raceStarted,
    currentTime,
    lanePositions,
    postProcessedRaceData,
    duckDurations,
    raceEnded,
  ]);

  // Function to swap two adjacent lanes
  const doLaneSwap = (timeNow: number) => {
    if (raceEnded) return;

    setLaneAssignment((prev) => {
      const updated = [...prev];

      // Identify active (unfinished) lanes
      const activeIndices = updated
        .map((duckId, index) => ({ duckId, index }))
        .filter(({ duckId }) => timeNow <= duckDurations[duckId])
        .map(({ index }) => index);

      if (activeIndices.length < 2) return updated;

      // Pick a random active lane index
      const randomIndex = Math.floor(Math.random() * activeIndices.length);
      const laneA = activeIndices[randomIndex];

      // Decide swap direction: up (-1) or down (+1)
      const direction = Math.random() < 0.5 ? -1 : 1;
      const laneB = laneA + direction;

      // Validate target lane
      if (laneB < 0 || laneB >= updated.length) return updated;

      // Check if the target lane's duck is active
      const duckB = updated[laneB];
      if (timeNow > duckDurations[duckB]) return updated;

      // Perform the swap
      [updated[laneA], updated[laneB]] = [updated[laneB], updated[laneA]];
      return updated;
    });
  };

  return (
    <div
      className="flex items-center justify-center w-full"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <RaceFlag
        raceStarted={raceStarted}
        raceEnded={raceEnded}
        onCountdownComplete={() => setRaceStarted(true)}
        raceData={raceData}
        duckDurations={duckDurations}
        participantsMapping={participants}
        prizes={prizes}
      />
      <div className="flex flex-col items-center justify-center w-full relative">
        <AudioController raceEnded={raceEnded} />
        <div className="race-background w-[80%]">
          <img
            src="/background.png"
            alt="background"
            className="w-full h-auto"
          />
        </div>
        <motion.div
          className="race-container"
          style={{
            position: "relative",
            width: "80%",
            height: `${LANE_HEIGHT * (duckIds.length + 1)}px`, // Fixed height to fit all lanes tightly
            padding: "1rem",
            backgroundImage: "url('/water.png')",
            backgroundRepeat: "repeat-y",
            backgroundSize: "100%",
          }}
          animate={{
            x: [0, -2, 2, -1, 1, 0], // Moves slightly left/right
            y: [0, -2, 2, -1, 1, 0], // Moves slightly up/down
            rotate: [0, -0.2, 0.2, -0.1, 0.1, 0], // Slight rotation
          }}
          transition={{
            duration: 5, // Total loop duration
            ease: "easeInOut",
            repeat: Infinity, // Loops forever
          }}
        >
          {laneAssignment.map((duckId, laneIndex) => {
            const telemetry = postProcessedRaceData[duckId] || [];
            const idx = Math.floor(currentTime / timeStep);
            const currentStamina = telemetry[idx]?.stamina ?? 100;
            const currentState = telemetry[idx]?.state ?? "throttling";
            const currentPosition = lanePositions[duckId] ?? 0;
            const currentRank = laneRank[duckId] ?? 0;

            return (
              <RaceLane
                key={laneIndex}
                racerId={duckId}
                laneIndex={laneIndex}
                laneHeight={LANE_HEIGHT}
                position={currentPosition}
                stamina={currentStamina}
                state={currentState}
                isWinner={currentRank >= 0 && currentRank <= winners}
                participantsMapping={participants}
              />
            );
          })}
        </motion.div>
        <div
          className="race-foreground w-[80%]"
          style={{
            backgroundImage: "url('/water.png')",
            backgroundRepeat: "repeat-y",
            backgroundSize: "100%",
          }}
        >
          <img src="/foreground.png" alt="water" className="w-full h-auto" />
        </div>
      </div>
    </div>
  );
};

export default RaceTelemetry;
