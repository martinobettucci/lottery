import {Battery, BatteryFull, BatteryLow, BatteryMedium, BatteryWarning, TrendingDown, TrendingUp,} from "lucide-react";
import React, {useEffect, useState} from "react";
import Racer from "@/components/Racer";

interface RaceLaneProps {
    racerId: string;
    position: number; // Horizontal progress
    stamina: number;
    state: string;
    laneIndex: number; // Which lane (vertical offset)
    laneHeight: number;
    isWinner: boolean;
    participantsMapping: Record<string, string>;
}

const RaceLane = ({
                      racerId,
                      position,
                      stamina,
                      state,
                      laneIndex,
                      laneHeight,
                      isWinner,
                      participantsMapping
                  }: RaceLaneProps) => {
    const [avatarUrl, setAvatarUrl] = useState<string>("/player_01.png");

    const getBatteryIcon = (val: number) => {
        if (val > 60) return <BatteryFull size={24}/>;
        if (val > 30) return <BatteryMedium size={24}/>;
        if (val > 20) return <BatteryLow size={24}/>;
        if (val > 10) return <Battery size={24}/>;
        return <BatteryWarning size={24}/>;
    };

    const getStatusIcon = (val: string) => {
        if (val === "sprinting") return <TrendingUp size={24}/>;
        if (val === "recovering") return <TrendingDown size={24}/>;
        return null;
    };

    useEffect(() => {
        const getPlayerAvatar = (racerId: string) => {
            // Convert racerId string to a big number by summing Unicode values
            const numericValue = racerId
                .split("")
                .reduce((acc, char) => acc + char.charCodeAt(0), 0);

            const mod67 = numericValue % 67; // Ensure the result is between 0 and 66
            return `/player_${(mod67 + 1).toString().padStart(2, "0")}.png`;
        };

        const avatar = getPlayerAvatar(racerId);
        setAvatarUrl(avatar);
    }, [racerId]);

    const batteryIcon = getBatteryIcon(stamina);
    const statusIcon = getStatusIcon(state);

    const racerName = participantsMapping[racerId] || racerId;

    return (
        <div
            className="race-lane"
            style={{
                position: "absolute",
                left: 30,
                right: 30,
                height: `${laneHeight}px`,
                // Animate the vertical lane switch:
                transition: "transform 0.5s ease",
                transform: `translateY(${laneIndex * laneHeight}px)`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center", // Vertically center content within the lane
            }}
        >
            {/* Lane and Icons */}
            <div className="relative w-full h-6 flex items-center">
                {/*<div className="">{racerId}</div>*/}
                <div
                    className="absolute"
                    style={{
                        left: `calc(${(position / 1000) * 100}% - 15px)`,
                        transform: "translateY(-50%)",
                        zIndex: `calc(100 + ${laneIndex})`,
                    }}
                >
                    <Racer
                        avatarUrl={avatarUrl}
                        racerName={racerName}
                        isWinner={isWinner}
                        state={state}
                    />
                </div>
                {/* Status Icon */}
                {statusIcon && (
                    <div
                        className="absolute"
                        style={{
                            left: `calc(${(position / 1000) * 100}% + 20px)`,
                            transform: "translateY(-50%)",
                        }}
                    >
                        {statusIcon}
                    </div>
                )}
            </div>
            {/* Battery Icon - No animation */}
            <div
                className="absolute flex items-center"
                style={{
                    right: '10px',
                    transform: 'translateY(-50%)',
                    transition: 'none', // Disable any transition for the battery icon
                }}
            >
                {batteryIcon}
            </div>
        </div>
    );
};

export default RaceLane;
