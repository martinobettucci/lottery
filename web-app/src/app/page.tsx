"use client";

import RaceTelemetry from "@/components/RaceTelemetry";
import useContestData from "@/hooks/useContestData";
import {useSearchParams} from "next/navigation";
import {useEffect, useState} from "react";
import FiligraneBackground from "@/components/ui/filigrane";
import {createSeededRandom, randomUniform} from "@/hooks/useSeededRandom";
import MadeWithLove from "@/components/ui/ip";

export default function Contest() {
    const baseDuration = 10; // in seconds
    const defaultSeed = 1231002905;

    // get params from url
    const searchParams = useSearchParams();
    const name = searchParams.get("name");
    const duration = Number(searchParams.get("duration")) || baseDuration;
    const participantsNames = JSON.parse(searchParams.get("participants")!);

    const {data: contestData} = useContestData(name as string);
    const [participants, setParticipants] = useState<string[] | null>(null);
    const randFn = createSeededRandom(contestData?.randomSeed || defaultSeed);

    useEffect(() => {
        if (!contestData) return;

        // Debugging: Output all loaded data to the console
        console.log("contestData loaded:", contestData);

        setInterval(
            () => setParticipants(contestData.participants),
            5000
        )
    }, [contestData]);

    // Génère deux indices aléatoires entre 01 et 67
    const randomIndex1 = Math.ceil(randomUniform(1, 67, randFn));
    const randomIndex2 = Math.ceil(randomUniform(1, 67, randFn));
    // Format pour obtenir "01", "02", etc.
    const sprite1 = `/player_${String(randomIndex1).padStart(2, "0")}.png`;
    const sprite2 = `/player_${String(randomIndex2).padStart(2, "0")}.png`;

    const duckJokes = [
        "🦆 Pourquoi est-il très dur de manger un canard à l’orange ? \n Parce que le feu passe très vite au rouge.",
        "🦆 Pourquoi les canards sont toujours à l'heure ? \n Parce qu'ils sont dans l'étang (les temps).",
        "🦆 Quel est le comble pour un canard boîteux ? \n C'est de sortir sans sa canne.",
        "🦆 Qu’est-ce qui fait nioc-nioc ? \n Un canard qui essaye de parler le verlan.",
    ];

    const [jokes, setJokes] = useState([...duckJokes]); // Copy of the jokes array
    const [currentJoke, setCurrentJoke] = useState("");

    useEffect(() => {
        const interval = setInterval(() => {
            const randomIndex = Math.ceil(randomUniform(0, jokes.length, randFn)); // Get a random index
            const selectedJoke = jokes[randomIndex];
            setCurrentJoke(selectedJoke);
        }, 2000);
        return () => clearInterval(interval); // Cleanup interval on component unmount
    }, [jokes]);

    if (!randFn)
        return <></>

    // Quand participants n’est pas encore défini, on affiche deux sprites aléatoires.
    if (!participants) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center relative">
                <FiligraneBackground imageUrl={"/filigrane.png"}/>

                {/* Texte "Chargement..." en style Comic Sans, centré en haut */}
                <div
                    style={{
                        position: "absolute",
                        top: "15%",
                        left: "50%",
                        transform: "translateX(-50%)",
                        fontFamily: '"Comic Sans MS", cursive, sans-serif',
                        fontSize: "4rem",
                        fontWeight: "bold",
                        color: "#555",
                        textShadow: "1px 1px #fff"
                    }}
                >
                    Chargement,<br/>en l'attente quelque blague de canard pour patienter.. 🦆
                </div>

                {/* Sprite de gauche */}
                <div
                    style={{
                        position: "absolute",
                        left: "10%",
                        top: "50%",
                        width: "30%",
                        transform: "translateY(-50%)"
                    }}
                >
                    <img
                        src={sprite1}
                        alt="Sprite 1"
                        style={{width: "100%", height: "auto"}}
                    />
                    {/* Bulle si on l'affiche sur le sprite de gauche */}
                    <div
                        style={{
                            position: "absolute",
                            bottom: "90%", // un peu au-dessus du sprite
                            left: "20%",
                            width: "60%",
                            backgroundColor: "#fff",
                            borderRadius: "50% 50% 40% 40% / 50% 50% 60% 60%",
                            boxShadow: "0 0 15px rgba(0,0,0,0.2)",
                            padding: "1rem",
                            textAlign: "center",
                            fontFamily: '"Comic Sans MS", cursive, sans-serif',
                            fontSize: "1.5rem",
                            fontWeight: "bold"
                        }}
                    >
                        {currentJoke || "Préparez-vous à rire avec les canards ! 🦆"}
                    </div>
                </div>

                {/* Sprite de droite, retourné horizontalement pour qu'il regarde l'autre */}
                <div
                    style={{
                        position: "absolute",
                        right: "10%",
                        top: "50%",
                        width: "30%",
                        transform: "translateY(-50%) scaleX(-1)"
                    }}
                >
                    <img
                        src={sprite2}
                        alt="Sprite 2"
                        style={{width: "100%", height: "auto"}}
                    />
                </div>
                <MadeWithLove/>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <FiligraneBackground imageUrl={"/filigrane.png"}/>
            <RaceTelemetry
                duckIds={participants}
                seed={Number(contestData?.randomSeed) || defaultSeed}
                baseDuration={duration}
                winners={Number(contestData?.prizes.length) || 3}
                participants={participantsNames}
                contestName={contestData?.name || 'DuckRace'}
                prizes={contestData?.prizes || [
                    {id: '1', name: 'First prize', premium: 3},
                    {id: '2', name: 'Second prize', premium: 2},
                    {id: '3', name: 'Third prize', premium: 1}
                ]}
            />
        </div>
    );
}
