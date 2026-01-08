/**
 * Simple pseudo-random generator pour reproduire le comportement "seeded" de Python's random.
 * (Basé sur un générateur linéaire congruentiel, adapté pour la démonstration.)
 */
function createSeededRandom(seed: number) {
    let m = 0x80000000; // 2**31
    let a = 1103515245;
    let c = 12345;
    let state = seed ? seed : Math.floor(Math.random() * (m - 1));

    return () => {
        state = (a * state + c) % m;
        return state / (m - 1);
    };
}

/**
 * Retourne un nombre aléatoire flottant compris entre min (inclus) et max (exclus).
 */
function randomUniform(min: number, max: number, randFn: () => number): number {
    return min + (max - min) * randFn();
}

/**
 * Structure de données pour la télémétrie d'un canard à un instant donné.
 */
interface DuckTelemetry {
    time: number;
    distance: number;
    stamina: number;
    max_stamina: number;
    state: string;
}

/**
 * Structure interne représentant un canard pendant la simulation.
 */
interface DuckState {
    id: string;
    base_speed: number;
    variance: number;
    max_stamina: number;
    stamina: number;
    stamina_regen_throttle: number;
    stamina_regen_recovery: number;
    stamina_depletion_sprint: number;
    sprint_bonus: number;
    min_speed_factor: number;
    max_speed_factor: number;
    state: "throttling" | "sprinting" | "recovering";
    sprint_duration: number;
    sprint_timer: number;
    recovery_timer: number;
    cumulative_throttle_chance: number;
    cumulative_sprint_chance: number;
    distance: number;
    race_duration: number;
}

/**
 * Simule la course de plusieurs canards, avec une durée de course propre à chacun.
 *
 * @param duckDurationsDict - Dictionnaire associant chaque ID de canard à une durée de course.
 * @param timeStep - Pas de temps pour la simulation.
 * @param seed - Graine pour le générateur pseudo-aléatoire.
 * @returns Un objet qui associe chaque ID de canard à un tableau de télémétrie (distance, stamina, etc.) à chaque instant.
 */
export function simulateRace(
    duckDurationsDict: Record<string, number>,
    timeStep: number = 0.1,
    seed: number = Math.floor(Math.random() * 2 ** 31)
): Record<string, DuckTelemetry[]> {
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
}

/**
 * Génère un dictionnaire (duckDurations) indiquant pour chaque canard sa durée de course.
 * @param duckIds - Liste ordonnée d'IDs de canards.
 * @param baseDuration - Durée de base du premier canard.
 * @param timeStep - Pas de temps pour arrondir les durées.
 * @param narrowDiffRange - Intervalle pour les petites variations.
 * @param notableDiffRange - Intervalle pour les variations plus marquées.
 * @param notableDiffChance - Probabilité qu'une variation marquée soit utilisée.
 * @param seed - Graine pour la génération pseudo-aléatoire.
 */
export function generateDuckDurations(
    duckIds: string[],
    baseDuration: number = 30,
    timeStep: number = 0.1,
    narrowDiffRange: [number, number] = [0.5, 1],
    notableDiffRange: [number, number] = [1.0, 3.0],
    notableDiffChance: number = 0.1,
    seed: number = Math.floor(Math.random() * 2 ** 31)
): Record<string, number> {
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
}

/**
 * Génère une liste d'IDs de canards, ex. ["duck 1", "duck 2", ...].
 * @param baseName - Nom de base utilisé pour construire chaque ID.
 * @param count - Nombre d'IDs à générer.
 */
export function generateParticipants(
    baseName: string = "duck",
    count: number = 5
): string[] {
    const participants: string[] = [];
    for (let i = 0; i < count; i++) {
        participants.push(`${baseName} ${i + 1}`);
    }
    return participants;
}

/**
 * Post-traite les données de course pour ramener toute distance à une valeur cible (targetDistance).
 * Permet de comparer équitablement les canards entre eux, même si les distances brutes étaient différentes.
 *
 * @param raceData - Télémétrie brute de tous les canards.
 * @param targetDistance - Distance de référence à laquelle ramener chaque course.
 * @returns Un objet similaire à raceData, mais avec des distances recalibrées.
 */
export function postProcessRaceData(
    raceData: Record<string, DuckTelemetry[]>,
    targetDistance: number = 1000
): Record<string, DuckTelemetry[]> {
    const scaledRaceData: Record<string, DuckTelemetry[]> = {};

    (Object as any).entries(raceData).forEach(([duckId, data]) => {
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
}

/**
 * Exemple d'utilisation complet.
 */
function exampleUsage() {
    const duckIds = generateParticipants("duck", 20);
    const duckDurations = generateDuckDurations(duckIds, 30, 0.1, [0.5, 1], [1.0, 3.0], 0.1, 42);

    // Simule la course
    const raceDataVariable = simulateRace(duckDurations, 0.1, 42);

    // Post-traitement
    const finalData = postProcessRaceData(raceDataVariable, 1000);

    // finalData contient maintenant la télémétrie recalibrée de chaque canard.
    console.log(finalData);
}

// Pour lancer l'exemple, décommentez la ligne suivante :
exampleUsage();
