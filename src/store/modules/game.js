const state = {
  gameStatus: "setup",
  currentRaceIndex: 0,
  isAnimating: false,
  totalRaces: 6,
  gameStartTime: null,
  gameEndTime: null,
  autoAdvanceRaces: false,
  raceDelay: 500,
};

const mutations = {
  SET_GAME_STATUS(state, status) {
    state.gameStatus = status;
  },

  SET_CURRENT_RACE(state, index) {
    state.currentRaceIndex = index;
  },

  SET_ANIMATION_STATE(state, isAnimating) {
    state.isAnimating = Boolean(isAnimating);
  },

  SET_GAME_START_TIME(state, time) {
    state.gameStartTime = time;
  },

  SET_GAME_END_TIME(state, time) {
    state.gameEndTime = time;
  },

  RESET_GAME_STATE(state) {
    state.gameStatus = "setup";
    state.currentRaceIndex = 0;
    state.isAnimating = false;
    state.gameStartTime = null;
    state.gameEndTime = null;
  },
};

const actions = {
  async initializeGame({ commit, dispatch }) {
    commit("RESET_GAME_STATE");

    const horses = await dispatch("horses/generateHorses", 20, { root: true });
    const raceProgram = await dispatch("races/generateRaceProgram", null, {
      root: true,
    });

    commit("SET_GAME_STATUS", "ready");

    return { horses, raceProgram };
  },

  async startRacing({ commit, state, dispatch, rootGetters }) {
    const raceProgram = rootGetters["races/getRaceProgram"];
    let currentRace = raceProgram[state.currentRaceIndex];

    if (currentRace.status === "completed") {
      const hasNextRace = await dispatch("nextRace");
      if (!hasNextRace) return false;

      const updatedRaceProgram = rootGetters["races/getRaceProgram"];
      currentRace = updatedRaceProgram[state.currentRaceIndex];
    }

    commit("SET_GAME_STATUS", "racing");
    commit("SET_ANIMATION_STATE", true);

    if (!state.gameStartTime) {
      commit("SET_GAME_START_TIME", Date.now());
    }

    await dispatch("races/startRace", currentRace.id, { root: true });
    return true;
  },

  pauseGame({ commit, dispatch }) {
    commit("SET_GAME_STATUS", "paused");
    commit("SET_ANIMATION_STATE", false);
    dispatch("races/pauseRace", null, { root: true });
  },

  async resumeGame({ commit, dispatch }) {
    commit("SET_GAME_STATUS", "racing");
    commit("SET_ANIMATION_STATE", true);
    await dispatch("races/resumeRace", null, { root: true });
  },

  async nextRace({ commit, state }) {
    const nextIndex = state.currentRaceIndex + 1;

    if (nextIndex >= state.totalRaces) {
      commit("SET_GAME_STATUS", "completed");
      commit("SET_ANIMATION_STATE", false);
      commit("SET_GAME_END_TIME", Date.now());
      return false;
    }

    commit("SET_CURRENT_RACE", nextIndex);
    commit("SET_GAME_STATUS", "ready");
    commit("SET_ANIMATION_STATE", false);

    return true;
  },

  async resetGame({ commit, dispatch }) {
    await dispatch("races/stopCurrentRace", null, { root: true });
    commit("SET_ANIMATION_STATE", false);
    commit("RESET_GAME_STATE");

    await dispatch("races/resetRaces", null, { root: true });
    await dispatch("horses/resetAllHorsePoints", null, { root: true });
    await dispatch("horses/resetHorsePositions", null, { root: true });
    await dispatch("horses/selectRaceHorses", [], { root: true });
  },

  onRaceCompleted({ commit, state, rootGetters }) {
    const completedRaceCount = rootGetters["races/getCompletedRaceCount"];

    if (completedRaceCount >= state.totalRaces) {
      commit("SET_GAME_STATUS", "completed");
      commit("SET_ANIMATION_STATE", false);
      commit("SET_GAME_END_TIME", Date.now());
      return;
    }

    commit("SET_GAME_STATUS", "ready");
    commit("SET_ANIMATION_STATE", false);
  },
};

const getters = {};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
