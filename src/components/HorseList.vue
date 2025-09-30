<!-- eslint-disable vue/block-lang -->

<script setup>
import { computed, ref } from "vue";
import { useStore } from "vuex";

const store = useStore();
const isGenerating = ref(false);

const selectedHorses = computed(
  () => store.getters["horses/getSelectedHorses"]
);
const allHorses = computed(() => store.getters["horses/getAllHorses"] || []);

const horses = computed(() => allHorses.value);

const horseCount = computed(() => store.getters["horses/getHorseCount"]);
const isRaceActive = computed(() => selectedHorses.value.length > 0);

const generateHorses = async () => {
  if (isGenerating.value) return;

  try {
    isGenerating.value = true;
    await store.dispatch("horses/generateHorses", 20);
  } catch (error) {
    console.error("Error generating horses:", error);
  } finally {
    isGenerating.value = false;
  }
};

const getConditionColor = (condition) => {
  if (condition >= 80) return "bg-green-500";
  if (condition >= 60) return "bg-yellow-500";
  if (condition >= 40) return "bg-orange-500";
  return "bg-red-500";
};
</script>

<template>
  <div class="horse-list-container h-full flex flex-col">

    <div class="flex-shrink-0 mb-4 flex items-center justify-between">
      <div class="flex items-center space-x-2">
        <h2 class="text-lg font-semibold text-slate-800">Atlar</h2>
        <span
          class="bg-slate-100 text-slate-600 px-2 py-1 rounded-lg text-sm font-medium"
        >
          {{ horseCount }}/20
        </span>
      </div>
    </div>

    <div v-if="horseCount > 0" class="flex-1 overflow-hidden">
      <div class="h-full overflow-y-auto space-y-1 pr-2 px-1 py-1">
        <div
          v-for="horse in horses"
          :key="horse.id"
          class="bg-white rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors duration-200"
          :class="{
            'ring-1 ring-emerald-500 bg-emerald-50 border-emerald-200':
              isRaceActive && selectedHorses.some((h) => h.id === horse.id),
          }"
        >
          <div class="flex items-center space-x-3">
            <div
              class="w-4 h-4 rounded-full border border-slate-300 flex-shrink-0"
              :style="{ backgroundColor: horse.color }"
            ></div>

            <div class="flex-1 min-w-0">
              <h3 class="font-medium text-slate-800 truncate">
                {{ horse.name }}
              </h3>
            </div>


            <div class="flex items-center space-x-2 flex-shrink-0">
              <div class="w-12 bg-slate-200 rounded-full h-1.5">
                <div
                  :class="[
                    'h-1.5 rounded-full transition-all duration-300',
                    getConditionColor(horse.condition),
                  ]"
                  :style="{ width: `${horse.condition}%` }"
                ></div>
              </div>
              <span class="text-sm font-medium text-slate-600 w-6 text-right">{{
                horse.condition
              }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="flex-1 flex items-center justify-center">
      <div class="text-center space-y-4">
        <div
          class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto"
        >
          <span class="text-2xl">🐎</span>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-slate-700">Henüz At Yok</h3>
          <p class="text-sm text-slate-500 mb-4">
            Yarışa başlamak için atları oluşturun
          </p>
          <button
            @click="generateHorses"
            :class="[
              'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
              'h-10 px-4 py-2',
              'bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-500 focus:ring-blue-500',
            ]"
            :disabled="isGenerating"
          >
            <div v-if="isGenerating" class="flex items-center space-x-2">
              <div
                class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
              ></div>
              <span>Atlar Oluşturuluyor...</span>
            </div>
            <span v-else>20 At Oluştur</span>
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="horseCount > 0"
      class="flex-shrink-0 mt-4 pt-3 border-t border-slate-200"
    >
      <div
        class="text-xs text-slate-500 bg-blue-50 border border-blue-200 rounded-lg p-2"
      >
        <div class="flex items-center space-x-1">
          <span>💡</span>
          <span>
            {{
              isRaceActive
                ? "Yeşil çerçeveli atlar şu anda yarışıyor!"
                : "Program oluşturulduğunda her tur için rastgele atlar seçilir."
            }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
