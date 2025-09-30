<!-- eslint-disable vue/block-lang -->
<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useStore } from "vuex";
const store = useStore();
const trackWidth = ref(600);
const isComponentMounted = ref(false);
const animationFrameId = ref(null);
const currentRace = computed(() => store.getters["races/getCurrentRace"]);
const raceHorses = computed(() => currentRace.value?.participants || []);
const isRacing = computed(() => store.getters["races/getIsRacing"]);
const raceProgress = computed(() => store.getters["races/getRaceProgress"]);
const raceCompleted = computed(() => raceProgress.value >= 100);

const getHorsePosition = (horseIndex) => {
  if (!raceHorses.value[horseIndex] || !currentRace.value) return 0;

  const horse = raceHorses.value[horseIndex];
  const raceDistance = currentRace.value.distance;
  const progress = Math.min((horse.position || 0) / raceDistance, 1);

  const maxPosition = trackWidth.value - 60;
  return progress * maxPosition;
};

const isHorseWinner = (horseIndex) => {
  if (!raceCompleted.value || !raceHorses.value[horseIndex]) return false;

  const horse = raceHorses.value[horseIndex];
  const raceDistance = currentRace.value?.distance || 0;

  return horse.position >= raceDistance;
};

const updateTrackWidth = () => {
  const container = document.querySelector(".track-container");
  if (container) {
    trackWidth.value = container.clientWidth - 40;
  }
};

onMounted(() => {
  isComponentMounted.value = true;
  updateTrackWidth();
  window.addEventListener("resize", updateTrackWidth);
});

onUnmounted(() => {
  isComponentMounted.value = false;
  window.removeEventListener("resize", updateTrackWidth);
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value);
  }
});

watch(
  currentRace,
  (newRace) => {
    if (newRace) {
      updateTrackWidth();
    }
  },
  { immediate: true }
);
</script>

<template>
  <div class="race-track-container h-full flex flex-col">
    <div
      v-if="currentRace"
      class="flex-shrink-0 mb-4 p-4 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-xl border border-emerald-200"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div
            class="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-lg flex items-center justify-center"
          >
            <span class="text-white font-bold">{{ currentRace.round }}</span>
          </div>
          <div>
            <h3 class="text-lg font-bold text-slate-800">
              Round {{ currentRace.round }}
            </h3>
            <p class="text-sm text-slate-600">
              {{ currentRace.distance }}m Mesafe
            </p>
          </div>
        </div>
      </div>
    </div>

    <div
      class="flex-1 track-container bg-gradient-to-b from-green-100 to-green-200 border-2 border-green-300 rounded-md"
    >
      <div
        class="h-8 bg-slate-800 flex items-center justify-between px-4 text-white text-xs font-medium rounded-md mt-1 mx-1"
      >
        <span>START</span>
        <span>25%</span>
        <span>50%</span>
        <span>75%</span>
        <span class="text-yellow-300 font-bold">FINISH</span>
      </div>

      <div class="lanes-container flex-1 relative p-2">
        <div
          v-for="(horse, index) in raceHorses.slice(0, 10)"
          :key="horse.id"
          class="lane relative h-12 mb-1 bg-white/30 rounded-lg border border-white/50 flex items-center overflow-hidden"
          :class="{
            'bg-yellow-100/50 border-yellow-300': isHorseWinner(index),
            'bg-white/20': !isHorseWinner(index),
          }"
        >
          <div
            class="absolute left-2 w-8 h-8 bg-slate-700 text-white rounded-full flex items-center justify-center text-sm font-bold z-10"
          >
            {{ index + 1 }}
          </div>

          <div
            class="absolute left-12 text-xs font-medium text-slate-700 z-10 max-w-24 truncate"
          >
            {{ horse.name }}
          </div>

          <div
            class="absolute left-20 right-4 top-1/2 h-0.5 bg-slate-300 transform -translate-y-1/2"
          ></div>

          <div
            class="horse-avatar absolute w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs z-20 shadow-lg"
            :class="{
              'animate-bounce': isRacing && !raceCompleted,
              'animate-pulse': raceCompleted && isHorseWinner(index),
              'ring-2 ring-yellow-400 ring-offset-1': isHorseWinner(index),
            }"
            :style="{
              backgroundColor: horse.color,
              left: `${60 + getHorsePosition(index)}px`,
              transition: isRacing ? 'left 0.1s linear' : 'left 0.3s ease-out',
              boxShadow: isRacing
                ? `0 0 12px ${horse.color}`
                : `0 2px 8px rgba(0,0,0,0.2)`,
            }"
          >
            🐎
          </div>

          <div
            v-if="raceCompleted && isHorseWinner(index)"
            class="absolute right-2 top-1/2 transform -translate-y-1/2 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-bold"
          >
            🏆 Bitiş!
          </div>
        </div>

        <div
          v-for="emptyLane in Math.max(0, 10 - raceHorses.length)"
          :key="`empty-${emptyLane}`"
          class="lane relative h-12 mb-1 bg-slate-100/50 rounded-lg border border-slate-200 flex items-center"
        >
          <div
            class="absolute left-2 w-8 h-8 bg-slate-400 text-white rounded-full flex items-center justify-center text-sm font-bold"
          >
            {{ raceHorses.length + emptyLane }}
          </div>
          <div class="absolute left-12 text-xs text-slate-400">Boş şerit</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.horse-avatar {
  transition: left 0.1s linear, box-shadow 0.2s ease;
}

@keyframes bounce {
  0%,
  20%,
  53%,
  80%,
  100% {
    transform: translateY(0);
  }
  40%,
  43% {
    transform: translateY(-4px);
  }
  70% {
    transform: translateY(-2px);
  }
  90% {
    transform: translateY(-1px);
  }
}

.animate-bounce {
  animation: bounce 1s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>
