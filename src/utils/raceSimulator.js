export const RACE_DISTANCES = [1200, 1400, 1600, 1800, 2000, 2200];

export const RACE_CONFIG = {
  PARTICIPANTS_PER_RACE: 10,
  TOTAL_ROUNDS: 6,
};

function calculateCurrentSpeed(horse) {
  const baseSpeed = horse.condition * 3;

  return baseSpeed;
}

export function simulateRaceStep(horses, deltaTime = 16.67, raceDistance) {
  if (!Array.isArray(horses) || horses.length === 0) {
    return horses;
  }

  return horses.map((horse) => {
    if (horse.finishTime !== null) {
      return horse;
    }

    const currentSpeed = calculateCurrentSpeed(horse);
    const distanceThisFrame = (currentSpeed * deltaTime) / 1000;
    const newPosition = (horse.position || 0) + distanceThisFrame;

    if (newPosition >= raceDistance) {
      return {
        ...horse,
        position: raceDistance,
        currentSpeed: 0,
        finishTime: Date.now(),
        raceFinished: true,
      };
    }

    return {
      ...horse,
      position: newPosition,
      currentSpeed,
      raceFinished: false,
    };
  });
}

export function calculateRaceResults(horses, raceDistance, raceStartTime) {
  if (!Array.isArray(horses) || horses.length === 0) {
    return [];
  }

  const sortedHorses = [...horses].sort((a, b) => {
    if (a.finishTime && !b.finishTime) return -1;
    if (!a.finishTime && b.finishTime) return 1;

    if (a.finishTime && b.finishTime) {
      return a.finishTime - b.finishTime;
    }

    return (b.position || 0) - (a.position || 0);
  });

  return sortedHorses.map((horse, index) => {
    const position = index + 1;

    return {
      ...horse,
      racePosition: position,
      raceTime:
        horse.finishTime && raceStartTime
          ? horse.finishTime - raceStartTime
          : null,
    };
  });
}

export function generateRaceProgram() {
  return RACE_DISTANCES.map((distance, index) => ({
    id: index + 1,
    round: index + 1,
    distance,
    participants: [],
    results: [],
    status: "pending",
    startTime: null,
    endTime: null,
  }));
}

export function isRaceCompleted(horses, raceDistance) {
  if (!Array.isArray(horses) || horses.length === 0) {
    return false;
  }

  const finishedCount = horses.filter(
    (horse) => horse.finishTime !== null || horse.position >= raceDistance
  ).length;

  return finishedCount >= horses.length;
}

export function calculateRaceProgress(horses, raceDistance) {
  if (!Array.isArray(horses) || horses.length === 0 || !raceDistance) {
    return 0;
  }

  const maxPosition = Math.max(...horses.map((horse) => horse.position));
  return Math.min(100, (maxPosition / raceDistance) * 100);
}

export function createAnimationScheduler(callback, targetFPS = 60) {
  const frameTime = 1000 / targetFPS;
  let lastTime = 0;
  let animationId = null;
  let isRunning = false;

  const animate = (currentTime) => {
    if (!isRunning) return;

    const deltaTime = currentTime - lastTime;

    if (deltaTime >= frameTime) {
      callback(deltaTime);
      lastTime = currentTime - (deltaTime % frameTime);
    }

    animationId = requestAnimationFrame(animate);
  };

  return {
    start() {
      if (!isRunning) {
        isRunning = true;
        lastTime = performance.now();
        animationId = requestAnimationFrame(animate);
      }
    },

    stop() {
      isRunning = false;
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    },

    isRunning() {
      return isRunning;
    },
  };
}
