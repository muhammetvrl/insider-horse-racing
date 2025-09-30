<!-- eslint-disable vue/block-lang -->
<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'

const store = useStore()

const raceResults = computed(() => store.getters['races/getAllResults'])
const raceProgram = computed(() => store.getters['races/getRaceProgram'])

const getRaceResults = (round) => {
  if (!raceResults.value || !Array.isArray(raceResults.value)) {
    return []
  }
  const result = raceResults.value.find(r => r.round === round)
  return result ? result.results : []
}
</script>

<template>
  <div class="race-results-container h-full flex flex-col">
    
    <div class="flex-1 overflow-hidden">
      <h3 class="font-semibold text-slate-800 mb-4 flex items-center">
        <span class="mr-2">📊</span>
        Program & Sonuçlar
      </h3>
      
      <div v-if="raceProgram.length > 0" class="h-full overflow-y-auto space-y-4 pr-2">
        <div 
          v-for="race in raceProgram" 
          :key="race.id"
          class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
        >

          <div class="bg-slate-50 px-4 py-3 border-b border-slate-200">
            <div class="flex items-center justify-between">
              <h4 class="font-medium text-slate-800">Tur {{ race.round }}</h4>
              <div class="flex items-center space-x-2">
                <span class="text-sm text-slate-600">{{ race.distance }}m</span>
                <span 
                  :class="[
                    'px-2 py-1 rounded-full text-xs font-medium',
                    race.status === 'completed' ? 'bg-green-100 text-green-700' :
                    race.status === 'running' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-600'
                  ]"
                >
                  {{ race.status === 'completed' ? 'Tamamlandı' : 
                     race.status === 'running' ? 'Yarışıyor' : 'Bekliyor' }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="p-4 space-y-4">
            <div>
              <h5 class="text-sm font-medium text-slate-700 mb-2">Yarışacak Atlar:</h5>
              <div class="bg-slate-50 rounded-lg p-3">
                <div class="space-y-1">
                  <div 
                    v-for="(horse, index) in race.participants" 
                    :key="horse.id"
                    class="flex items-center space-x-2 text-sm"
                  >
                    <span 
                      class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-slate-300 text-slate-600"
                    >
                      {{ index + 1 }}
                    </span>
                    <div 
                      class="w-3 h-3 rounded-full border border-slate-300"
                      :style="{ backgroundColor: horse.color }"
                    ></div>
                    <span class="text-slate-700 truncate flex-1">{{ horse.name }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div v-if="race.status === 'completed'">
              <h5 class="text-sm font-medium text-slate-700 mb-2">Sonuçlar:</h5>
              <div class="bg-slate-50 rounded-lg p-3">
                <div class="space-y-1">
                  <div 
                    v-for="(horse) in getRaceResults(race.round)" 
                    :key="horse.id"
                    class="flex items-center space-x-2 text-sm"
                  >
                    <span 
                      :class="[
                        'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
                        horse.racePosition === 1 ? 'bg-yellow-400 text-white' :
                        horse.racePosition === 2 ? 'bg-gray-400 text-white' :
                        horse.racePosition === 3 ? 'bg-amber-600 text-white' :
                        'bg-slate-300 text-slate-600'
                      ]"
                    >
                      {{ horse.racePosition }}
                    </span>
                    <div 
                      class="w-3 h-3 rounded-full border border-slate-300"
                      :style="{ backgroundColor: horse.color }"
                    ></div>
                    <span class="text-slate-700 truncate flex-1">{{ horse.name }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div v-else class="h-full flex items-center justify-center">
        <div class="text-center space-y-3">
          <div class="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
            <span class="text-xl">📊</span>
          </div>
          <div>
            <h4 class="font-medium text-slate-700">Henüz Program Yok</h4>
            <p class="text-sm text-slate-500">Program oluşturulduktan sonra yarış listesi burada görünecek</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

