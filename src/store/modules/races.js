import {
  generateRaceProgram,
  simulateRaceStep,
  calculateRaceResults,
  isRaceCompleted,
  calculateRaceProgress,
  createAnimationScheduler,
  RACE_DISTANCES,
} from "@/utils/raceSimulator";

const state = {
  raceProgram: [],
  currentRace: null,
  currentRaceIndex: 0,
  raceResults: [],
  raceDistances: RACE_DISTANCES,
  isRacing: false,
  raceProgress: 0,
  animationScheduler: null,
  raceStartTime: null,
  frameCount: 0,
};

const mutations = {
  SET_RACE_PROGRAM(state, program) {
    state.raceProgram = program;
    state.currentRaceIndex = 0;
    state.raceResults = [];
  },

  SET_CURRENT_RACE(state, race) {
    state.currentRace = race;
  },

  SET_CURRENT_RACE_INDEX(state, index) {
    state.currentRaceIndex = index;
  },

  START_RACE(state, race) {
    const startTime = Date.now();
    state.currentRace = { ...race, status: "running", startTime };
    state.isRacing = true;
    state.raceProgress = 0;
    state.raceStartTime = startTime;
    state.frameCount = 0;

    const raceIndex = state.raceProgram.findIndex((r) => r.id === race.id);
    if (raceIndex !== -1) {
      state.raceProgram[raceIndex] = { ...state.currentRace };
    }
  },

  UPDATE_RACE_PROGRESS(state, { progress, horses }) {
    state.raceProgress = progress;
    state.frameCount++;

    if (state.currentRace && horses) {
      state.currentRace.participants = horses;

      const raceIndex = state.raceProgram.findIndex(
        (r) => r.id === state.currentRace.id
      );
      if (raceIndex !== -1) {
        state.raceProgram[raceIndex].participants = horses;
      }
    }
  },

  COMPLETE_RACE(state, { race, results }) {
    const completedRace = {
      ...race,
      status: "completed",
      endTime: Date.now(),
      results,
    };

    state.raceResults.push({
      raceId: race.id,
      round: race.round,
      distance: race.distance,
      results,
      completedAt: new Date().toISOString(),
    });

    const raceIndex = state.raceProgram.findIndex((r) => r.id === race.id);
    if (raceIndex !== -1) {
      state.raceProgram[raceIndex] = completedRace;
    }

    state.currentRace = null;
    state.isRacing = false;
    state.raceProgress = 100;
  },

  PAUSE_RACE(state) {
    state.isRacing = false;
    if (state.currentRace) {
      state.currentRace.status = "paused";
    }
  },

  RESUME_RACE(state) {
    state.isRacing = true;
    if (state.currentRace) {
      state.currentRace.status = "running";
    }
  },

  SET_ANIMATION_SCHEDULER(state, scheduler) {
    state.animationScheduler = scheduler;
  },

  RESET_RACES(state) {
    if (state.animationScheduler) {
      state.animationScheduler.stop();
    }

    state.raceProgram = [];
    state.currentRace = null;
    state.currentRaceIndex = 0;
    state.raceResults = [];
    state.isRacing = false;
    state.raceProgress = 0;
    state.animationScheduler = null;
    state.raceStartTime = null;
    state.frameCount = 0;
  },
};

const actions = {
  generateRaceProgram({ commit, rootGetters }) {
    const program = generateRaceProgram();
    const allHorses = rootGetters["horses/getAllHorses"];

    const programWithParticipants = program.map((race) => {
      const shuffled = [...allHorses];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      const participants = shuffled.slice(0, 10).map((horse) => ({
        ...horse,
        position: 0,
        currentSpeed: 0,
        finishTime: null,
        racePosition: null,
      }));

      return { ...race, participants };
    });

    commit("SET_RACE_PROGRAM", programWithParticipants);
    commit("SET_CURRENT_RACE_INDEX", 0);

    return programWithParticipants;
  },

  async startRace({ commit, state, dispatch }, raceId) {
    let race;

    if (raceId) {
      race = state.raceProgram.find((r) => r.id === raceId);
    } else {
      race = state.raceProgram[state.currentRaceIndex];
    }

    const resetParticipants = race.participants.map((horse) => ({
      ...horse,
      position: 0,
      currentSpeed: 0,
      finishTime: null,
      racePosition: null,
    }));

    const raceToStart = { ...race, participants: resetParticipants };

    await dispatch("horses/selectRaceHorses", resetParticipants, {
      root: true,
    });

    commit("START_RACE", raceToStart);
    dispatch("simulateRaceProgress");

    return raceToStart;
  },

  simulateRaceProgress({ commit, state, dispatch }) {
    if (!state.currentRace || !state.isRacing) return;

    if (state.animationScheduler) {
      state.animationScheduler.stop();
    }

    const scheduler = createAnimationScheduler((deltaTime) => {
      dispatch("updateRaceFrame", deltaTime);
    }, 60);

    commit("SET_ANIMATION_SCHEDULER", scheduler);
    scheduler.start();
  },

  async updateRaceFrame({ commit, state, dispatch }, deltaTime) {
    if (!state.currentRace || !state.isRacing) return;

    const race = state.currentRace;
    const horses = [...race.participants];

    const updatedHorses = simulateRaceStep(
      horses,
      deltaTime,
      race.distance,
      state.raceStartTime
    );
    const progress = calculateRaceProgress(updatedHorses, race.distance);

    commit("UPDATE_RACE_PROGRESS", { progress, horses: updatedHorses });

    const raceCompleted = isRaceCompleted(updatedHorses, race.distance);

    if (raceCompleted) {
      if (state.animationScheduler) {
        state.animationScheduler.stop();
      }

      const results = calculateRaceResults(
        updatedHorses,
        race.distance,
        state.raceStartTime
      );

      commit("COMPLETE_RACE", { race, results });

      for (const result of results) {
        await dispatch(
          "horses/updateHorsePoints",
          {
            horseId: result.id,
            points: result.points,
          },
          { root: true }
        );
      }

      await dispatch("game/onRaceCompleted", null, { root: true });
    }
  },

  pauseRace({ commit, state }) {
    commit("PAUSE_RACE");
    if (state.animationScheduler) {
      state.animationScheduler.stop();
    }
  },

  resumeRace({ commit, dispatch }) {
    commit("RESUME_RACE");
    dispatch("simulateRaceProgress");
  },

  resetRaces({ commit }) {
    commit("RESET_RACES");
  },

  stopCurrentRace({ commit, state }) {
    if (state.animationScheduler) {
      state.animationScheduler.stop();
      commit("SET_ANIMATION_SCHEDULER", null);
    }
    commit("PAUSE_RACE");
  },
};

const getters = {
  getRaceProgram: (state) => state.raceProgram,
  getCurrentRace: (state) => state.currentRace,
  currentRace: (state) => state.currentRace,
  getRaceResults: (state) => state.raceResults,
  getAllResults: (state) => state.raceResults,
  getIsRacing: (state) => state.isRacing,
  getRaceProgress: (state) => state.raceProgress,
  getCompletedRaceCount: (state) => {
    return state.raceProgram.filter((race) => race.status === "completed")
      .length;
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
