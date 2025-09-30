<!-- eslint-disable vue/block-lang -->

<script setup>
import { computed, ref } from "vue";
import { useStore } from "vuex";
import HorseList from "@/components/HorseList.vue";
import GameControls from "@/components/GameControls.vue";
import RaceTrack from "@/components/RaceTrack.vue";
import RaceResults from "@/components/RaceResults.vue";

const store = useStore();

const gameStatus = computed(() => store.state.game.gameStatus);
const currentRaceIndex = computed(() => store.state.game.currentRaceIndex);
const totalRaces = computed(() => store.state.races.raceProgram.length);
const currentRace = computed(() => store.getters["races/getCurrentRace"]);

const activeMobileTab = ref("track");

const gameStatusText = computed(() => {
  switch (gameStatus.value) {
    case "setup":
      return "Hazırlık";
    case "ready":
      return "Hazır";
    case "racing":
      return "Yarışıyor";
    case "paused":
      return "Duraklatıldı";
    case "completed":
      return "Tamamlandı";
    default:
      return "Bilinmiyor";
  }
});

const gameStatusColor = computed(() => {
  switch (gameStatus.value) {
    case "setup":
      return "bg-gray-100 text-gray-800";
    case "ready":
      return "bg-blue-100 text-blue-800";
    case "racing":
      return "bg-green-100 text-green-800";
    case "paused":
      return "bg-yellow-100 text-yellow-800";
    case "completed":
      return "bg-purple-100 text-purple-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
});
</script>

<template>
  <div
    class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4"
  >
    <div
      class="max-w-7xl mx-auto bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-200 overflow-hidden min-h-[calc(100vh-2rem)]"
    >
      <header
        class="bg-white/80 backdrop-blur-sm shadow-lg border-b border-slate-200"
      >
        <div class="px-4 sm:px-6 lg:px-8 py-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div
                class="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center"
              >
                <span class="text-white text-xl">🏇</span>
              </div>
              <div>
                <h1
                  class="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent"
                >
                  At Yarışı Oyunu
                </h1>
                <p class="text-sm text-slate-500">Modern yarış simülasyonu</p>
              </div>
            </div>

            <div class="flex items-center space-x-4">
              <div class="flex items-center space-x-3">
                <span
                  :class="[
                    'px-3 py-1.5 rounded-full text-sm font-medium',
                    gameStatusColor,
                  ]"
                >
                  {{ gameStatusText }}
                </span>
                <span
                  v-if="totalRaces > 0"
                  class="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-full text-sm font-medium"
                >
                  {{ currentRaceIndex + 1 }} / {{ totalRaces }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section class="bg-white/60 backdrop-blur-sm border-b border-slate-200">
        <div class="px-4 sm:px-6 lg:px-8 py-4">
          <GameControls />
        </div>
      </section>

      <main class="px-4 sm:px-6 lg:px-8 py-6">
        <div
          class="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[calc(100vh-400px)]"
        >
          <aside class="lg:col-span-3 order-2 lg:order-1">
            <div
              class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200 h-full"
            >
              <div class="p-4 border-b border-slate-200">
                <h2
                  class="text-lg font-semibold text-slate-800 flex items-center"
                >
                  <span
                    class="w-8 h-8 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center mr-3"
                  >
                    🐎
                  </span>
                  Atlar
                </h2>
              </div>
              <div class="p-4 h-[calc(100%-80px)] overflow-hidden">
                <HorseList />
              </div>
            </div>
          </aside>

          <section class="lg:col-span-6 order-1 lg:order-2">
            <div
              class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200 h-full"
            >
              <div class="p-4 border-b border-slate-200">
                <div class="flex items-center justify-between">
                  <h2
                    class="text-lg font-semibold text-slate-800 flex items-center"
                  >
                    <span
                      class="w-8 h-8 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center mr-3"
                    >
                      🏁
                    </span>
                    Yarış Pisti
                    <span
                      v-if="currentRace"
                      class="ml-3 bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg text-sm font-medium"
                    >
                      {{ currentRace.distance }}m
                    </span>
                  </h2>
                </div>
              </div>
              <div class="p-4 h-[calc(100%-80px)] overflow-hidden">
                <RaceTrack />
              </div>
            </div>
          </section>

          <aside class="lg:col-span-3 order-3">
            <div
              class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200 h-full"
            >
              <div class="p-4 border-b border-slate-200">
                <h2
                  class="text-lg font-semibold text-slate-800 flex items-center"
                >
                  <span
                    class="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg flex items-center justify-center mr-3"
                  >
                    🏆
                  </span>
                  Sonuçlar
                  <span
                    class="ml-auto bg-slate-100 text-slate-600 px-2 py-1 rounded-lg text-sm font-medium"
                  >
                    {{ store.getters["races/getCompletedRaceCount"] }}/{{
                      totalRaces
                    }}
                  </span>
                </h2>
              </div>
              <div class="p-4 h-[calc(100%-80px)] overflow-hidden">
                <RaceResults />
              </div>
            </div>
          </aside>
        </div>
      </main>

      <nav
        class="lg:hidden bg-white/90 backdrop-blur-sm border-t border-slate-200"
      >
        <div class="flex">
          <button
            @click="activeMobileTab = 'horses'"
            :class="[
              'flex-1 py-3 px-4 text-center text-sm font-medium transition-colors',
              activeMobileTab === 'horses'
                ? 'bg-amber-50 text-amber-700 border-t-2 border-amber-500'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50',
            ]"
          >
            🐎 Atlar
          </button>
          <button
            @click="activeMobileTab = 'track'"
            :class="[
              'flex-1 py-3 px-4 text-center text-sm font-medium transition-colors',
              activeMobileTab === 'track'
                ? 'bg-emerald-50 text-emerald-700 border-t-2 border-emerald-500'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50',
            ]"
          >
            🏁 Pist
          </button>
          <button
            @click="activeMobileTab = 'results'"
            :class="[
              'flex-1 py-3 px-4 text-center text-sm font-medium transition-colors',
              activeMobileTab === 'results'
                ? 'bg-purple-50 text-purple-700 border-t-2 border-purple-500'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50',
            ]"
          >
            🏆 Sonuçlar
          </button>
        </div>
      </nav>

      <div class="lg:hidden">
        <div v-show="activeMobileTab === 'horses'" class="p-4">
          <div
            class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200"
          >
            <div class="p-4 border-b border-slate-200">
              <h2 class="text-lg font-semibold text-slate-800">🐎 Atlar</h2>
            </div>
            <div class="p-4">
              <HorseList />
            </div>
          </div>
        </div>

        <div v-show="activeMobileTab === 'track'" class="p-4">
          <div
            class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200"
          >
            <div class="p-4 border-b border-slate-200">
              <h2 class="text-lg font-semibold text-slate-800">
                🏁 Yarış Pisti
              </h2>
            </div>
            <div class="p-4">
              <RaceTrack />
            </div>
          </div>
        </div>

        <div v-show="activeMobileTab === 'results'" class="p-4">
          <div
            class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200"
          >
            <div class="p-4 border-b border-slate-200">
              <h2 class="text-lg font-semibold text-slate-800">🏆 Sonuçlar</h2>
            </div>
            <div class="p-4">
              <RaceResults />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
