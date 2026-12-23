const noHaptics = { lift: () => undefined, tick: () => undefined, drop: () => undefined };

// O navegador não tem o feedback tátil do iPhone.
export function useHaptics() {
  return noHaptics;
}
