"use client";

import { DuckTelemetry } from "app/@types/Duck.types";
import RaceRanking from "./RaceRanking";
import { useEffect, useState } from "react";
import FiligraneBackground from "@/components/ui/filigrane";
import { Prize } from "../app/@types/Raffle.types";
import MadeWithLove from "@/components/ui/ip";

interface RaceFlagProps {
    raceStarted: boolean; // Whether the race has started
    raceEnded: boolean;   // Whether the race has ended
    onCountdownComplete: () => void; // Callback when the countdown finishes
    raceData: Record<string, DuckTelemetry[]>; // Race data for rankings
    duckDurations: Record<string, number>; // Duck durations for rankings
    participantsMapping: Record<string, string>;
    prizes: Prize[];
}

const RaceFlag = ({
                      raceStarted,
                      raceEnded,
                      onCountdownComplete,
                      duckDurations,
                      participantsMapping,
                      prizes
                  }: RaceFlagProps) => {
    const [countdown, setCountdown] = useState(3);
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
    const [readyClicked, setReadyClicked] = useState(false);
    const [goVisible, setGoVisible] = useState(false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        if (readyClicked && countdown > 0) {
            const countdownInterval = setInterval(() => {
                setCountdown((prev) => prev - 1);
            }, 900);
            return () => clearInterval(countdownInterval);
        }
    }, [readyClicked, countdown]);

    const handleReadyClick = () => {
        setReadyClicked(true);
    };

    useEffect(() => {
        if (countdown === 0 && !raceStarted) {
            setGoVisible(true);
            const goTimeout = setTimeout(() => {
                setGoVisible(false);
                onCountdownComplete();
            }, 450);
            return () => clearTimeout(goTimeout);
        }
    }, [countdown, raceStarted, onCountdownComplete]);

    return (
        <div
            className="fixed top-0 left-0 w-full h-full flex flex-col items-center justify-center"
            style={{
                backgroundColor: raceStarted ? "transparent" : "rgba(0, 0, 0, 0.7)",
                zIndex: 10,
                padding: "2rem",
            }}
        >
            {/* Ready Button */}
            {!readyClicked && !raceStarted && (
                <button
                    onClick={handleReadyClick}
                    className="bg-blue-500 text-white text-4xl py-4 px-8 rounded-full shadow-lg hover:bg-blue-600 focus:outline-none"
                    style={{ animation: "fade 1s ease-in-out" }}
                >
                    READY?
                </button>
            )}

            {/* Countdown - Only shown after READY is clicked */}
            {readyClicked && !raceStarted && countdown > 0 && (
                <div
                    className="text-white text-6xl font-bold"
                    style={{ animation: "fade 1s ease-in-out" }}
                >
                    {countdown}
                </div>
            )}

            {/* Go Signal - Displayed when countdown reaches 0 */}
            {goVisible && !raceStarted && (
                <div className="text-green-400 text-6xl font-bold mb-8">🏁 GO!</div>
            )}

            {/* End of Race Flag */}
            {raceEnded && (
                <div className="flex flex-col items-center w-full">
                    {!isMobile && (
                        <div className="text-red-500 text-6xl font-bold animate-pulse mb-6">
                            <div className="flex justify-end mt-4">
                                <img
                                    src="/grandcup.png"
                                    alt="Grand Cup"
                                    style={{width: "128px", height: "auto"}}
                                /> <br/>
                                END OF BOONTY DUCK CUP
                            </div>
                        </div>
                    )}
                    {/* Racer Ranking */}
                    <div
                        className="bg-white p-6 rounded-md shadow-lg"
                        style={{width: "90%", maxWidth: "1200px"}}
                    >
                        <FiligraneBackground
                            imageUrl={"/filigrane.png"}
                            opacity={0.035}
                        />
                        <RaceRanking
                            duckDurations={duckDurations}
                            participantsMapping={participantsMapping}
                            prizes={prizes}
                        />
                    </div>
                    <MadeWithLove/>
                </div>
            )}
        </div>
    );
};

export default RaceFlag;
