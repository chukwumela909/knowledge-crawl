export const playMechanicalClick = () => {
  if (typeof window !== "undefined") {
    // Vibrate for a heavy clunky feel: hard hit, short pause, small rebound
    if (navigator.vibrate) {
      navigator.vibrate([40, 20, 10]);
    }
  }
};

export const playMechanicalRelease = () => {
  if (typeof window !== "undefined") {
    // Pop back up
    if (navigator.vibrate) {
      navigator.vibrate([15]);
    }
  }
};

export const playToggleClick = () => {
  if (typeof window !== "undefined") {
    if (navigator.vibrate) {
      navigator.vibrate([25, 15, 25]);
    }
  }
};

