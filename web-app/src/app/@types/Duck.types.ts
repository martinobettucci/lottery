/**
 * Structure de données pour la télémétrie d'un canard à un instant donné.
 */
export interface DuckTelemetry {
  time: number;
  distance: number;
  stamina: number;
  max_stamina: number;
  state: string;
}

/**
 * Structure interne représentant un canard pendant la simulation.
 */
export interface DuckState {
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
