import React from "react";
import {motion} from "framer-motion";
import {Tooltip, TooltipProvider, TooltipTrigger} from "@radix-ui/react-tooltip";

const Racer: React.FC<{ avatarUrl: string; racerName: string; isWinner: boolean; state: string }> = (
    {
        avatarUrl,
        racerName,
        isWinner,
        state
    }) => {
    return (
        <TooltipProvider>
            <Tooltip defaultOpen={true}>
                <TooltipTrigger
                    className={"w-12"}
                >
                    <motion.img
                        src={avatarUrl}
                        alt="duck"
                        className="w-12 h-auto"
                        animate={{
                            rotate: state === "sprinting" ? [0, 20] : [0, -0.2, 0.2, -0.1, 0.1, 0],
                            y: [0, -2, 2, -1, 1, 0], // Gentle up/down movement
                        }}
                        transition={{
                            rotate: {
                                duration: 0.5,
                                ease: "easeInOut",
                                repeat: Infinity,
                                repeatType: "mirror",
                            },
                            y: {
                                duration: 3,
                                ease: "easeInOut",
                                repeat: Infinity,
                                repeatType: "mirror",
                            },
                        }}
                    />
                </TooltipTrigger>
                {/* Floating Label */}
                {isWinner && (
                    <motion.div
                        className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full bg-orange-200 border border-orange-400 rounded-md px-3 py-1 whitespace-nowrap shadow-lg"
                        initial={{opacity: 0, y: -5, x: 20}}
                        animate={{opacity: 1, y: -10, x: 20}}
                        exit={{opacity: 0, y: -5, x: 20}}
                        transition={{
                            duration: 0.3,
                            ease: "easeInOut",
                        }}
                    >
                        {racerName}
                    </motion.div>
                )}
            </Tooltip>
        </TooltipProvider>
    );
};

export default Racer;
