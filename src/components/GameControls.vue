<!-- eslint-disable vue/block-lang -->

<script setup>
import { computed, ref } from "vue";
import { useStore } from "vuex";

const store = useStore();
const isGeneratingProgram = ref(false);

const gameStatus = computed(() => store.state.game.gameStatus);
const isRacing = computed(() => store.getters["races/getIsRacing"]);

const canControlRace = computed(() => {
  return (
    gameStatus.value === "ready" ||
    gameStatus.value === "racing" ||
    gameStatus.value === "paused"
  );
});

const startPauseButtonText = computed(() => {
  if (gameStatus.value === "racing") return "Duraklat";
  if (gameStatus.value === "paused") return "Devam Et";
  if (gameStatus.value === "ready") return "Yarışı Başlat";
  return "Başlat";
});

const startPauseButtonVariant = computed(() => {
  if (gameStatus.value === "racing") return "warning";
  if (gameStatus.value === "paused") return "success";
  return "primary";
});

const handleGenerateProgram = async () => {
  if (isGeneratingProgram.value) return;

  try {
    isGeneratingProgram.value = true;
    await store.dispatch("game/initializeGame");

  } catch (error) {
    console.error("Error generating program:", error);
  } finally {
    isGeneratingProgram.value = false;
  }
};

const handleStartPause = async () => {

  try {
    if (gameStatus.value === "ready") {
      await store.dispatch("game/startRacing");
    } else if (gameStatus.value === "racing") {
      await store.dispatch("game/pauseGame");
    } else if (gameStatus.value === "paused") {
      await store.dispatch("game/resumeGame");
    }
  } catch (error) {
    console.error("Error starting/pausing game:", error);
  }
};

const handleReset = async () => {
  try {
    await store.dispatch("game/resetGame");

  } catch (error) {
    console.error("Error resetting game:", error);
  }
};
</script>
<template>
  <div class="space-y-4">

    <div class="flex flex-col sm:flex-row gap-3">

      <button
        :class="[
          'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
          'h-12 px-6 text-lg',
          gameStatus === 'setup'
            ? 'bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-500 focus:ring-blue-500'
            : 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus-visible:ring-gray-500 focus:ring-gray-500',
          'flex-1 relative overflow-hidden',
        ]"
        :disabled="isGeneratingProgram || isRacing"
        @click="handleGenerateProgram"
      >
        <div
          v-if="isGeneratingProgram"
          class="flex items-center justify-center space-x-2"
        >
          <div
            class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
          ></div>
          <span>Oluşturuluyor...</span>
        </div>
        <div v-else class="flex items-center justify-center space-x-2">
          <span>{{
            gameStatus === "setup" ? "Program Oluştur" : "Yeni Program"
          }}</span>
        </div>
      </button>


      <button
        :class="[
          'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
          'h-12 px-6 text-lg',
          startPauseButtonVariant === 'warning'
            ? 'bg-yellow-600 text-white hover:bg-yellow-700 focus-visible:ring-yellow-500 focus:ring-yellow-500'
            : startPauseButtonVariant === 'success'
            ? 'bg-green-600 text-white hover:bg-green-700 focus-visible:ring-green-500 focus:ring-green-500'
            : 'bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-500 focus:ring-blue-500',
          'flex-1',
        ]"
        :disabled="!canControlRace"
        @click="handleStartPause"
      >
        <div class="flex items-center justify-center space-x-2">
          <span>{{ startPauseButtonText }}</span>
        </div>
      </button>


      <button
        v-if="gameStatus !== 'setup'"
        :class="[
          'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
          'h-12 px-6 text-lg',
          'border border-gray-300 bg-transparent text-gray-700 hover:bg-gray-50 focus-visible:ring-gray-500 focus:ring-gray-500',
          'sm:w-auto',
        ]"
        @click="handleReset"
      >
        <div class="flex items-center justify-center space-x-2">
          <span>🔄</span>
          <span class="hidden sm:inline">Sıfırla</span>
        </div>
      </button>
    </div>
  </div>
</template>
