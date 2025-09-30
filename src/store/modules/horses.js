import { generateHorseList } from "@/utils/horseGenerator";

const state = {
  allHorses: [],
  selectedHorses: [],
};

const mutations = {
  SET_HORSES(state, horses) {
    state.allHorses = horses;
  },

  SET_SELECTED_HORSES(state, horses) {
    state.selectedHorses = horses.slice(0, 10);
  },

  RESET_HORSE_POSITIONS(state) {
    state.allHorses.forEach((horse) => {
      horse.position = 0;
    });
    state.selectedHorses.forEach((horse) => {
      horse.position = 0;
    });
  },

  RESET_HORSE_POINTS(state) {
    state.allHorses.forEach((horse) => {
      horse.totalPoints = 0;
    });
  },
};

const actions = {
  generateHorses({ commit }, count = 20) {
    const horses = generateHorseList(count);
    commit("SET_HORSES", horses);
    return horses;
  },

  selectRaceHorses({ commit, state }, horses) {
    let selectedHorses;

    if (Array.isArray(horses) && horses.length > 0) {
      selectedHorses = horses;
    } else {
      const shuffled = [...state.allHorses];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      selectedHorses = shuffled.slice(0, 10);
    }

    const selectedWithResetPositions = selectedHorses.map((horse) => ({
      ...horse,
      position: 0,
      currentSpeed: 0,
      finishTime: null,
      racePosition: null,
    }));

    commit("SET_SELECTED_HORSES", selectedWithResetPositions);
    return selectedWithResetPositions;
  },

  resetHorsePositions({ commit }) {
    commit("RESET_HORSE_POSITIONS");
  },

  updateHorsePoints({ commit }, { horseId, points }) {
    commit("UPDATE_HORSE_POINTS", { horseId, points });
  },

  resetAllHorsePoints({ commit }) {
    commit("RESET_HORSE_POINTS");
  },
};

const getters = {
  getAllHorses: (state) => state.allHorses,
  getSelectedHorses: (state) => state.selectedHorses,
  getHorseCount: (state) => state.allHorses.length,
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
