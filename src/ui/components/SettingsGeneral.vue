<script setup lang="ts">
import { ARCHITECTURE_CHOICES } from '@/ui/architectures';
import { usePreferences } from '@/ui/usePreferences';
import { useTabs } from '@/ui/useTabs';
import SettingsChoice from './SettingsChoice.vue';
import SettingsRow from './SettingsRow.vue';
import SettingsSwitch from './SettingsSwitch.vue';

const { soundOn, analyticsOn, architecture } = usePreferences();
const { chooseCpu } = useTabs();

const CPUS = ARCHITECTURE_CHOICES.map(({ id, label }) => ({ value: id, label }));
</script>

<template>
  <SettingsRow
    v-slot="{ named }"
    label="CPU"
    description="New tabs and the start page use it. Open tabs keep their own."
    class="max-sm:flex-col max-sm:items-start"
  >
    <SettingsChoice
      :model-value="architecture"
      :options="CPUS"
      v-bind="named"
      @update:model-value="chooseCpu"
    />
  </SettingsRow>
  <SettingsRow
    v-slot="{ named }"
    label="Sound"
    description="A short sound for each step, undo, error and edit."
  >
    <SettingsSwitch v-model="soundOn" v-bind="named" />
  </SettingsRow>
  <SettingsRow
    v-slot="{ named }"
    label="Share anonymous usage"
    description="Counts which CPUs and features are used. Nothing you write is ever sent."
  >
    <SettingsSwitch v-model="analyticsOn" v-bind="named" />
  </SettingsRow>
</template>
