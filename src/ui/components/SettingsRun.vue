<script setup lang="ts">
import { usePreferences } from '@/ui/usePreferences';
import SettingsRow from './SettingsRow.vue';
import SettingsSwitch from './SettingsSwitch.vue';

const { autoOpenDevices, confirmReset, predictStep, predictBuilder, predictRun } = usePreferences();
</script>

<!-- What is set once for a run. The run speed and Guess itself are switched in the bar under the page. -->
<template>
  <SettingsRow
    v-slot="{ named }"
    label="Open the I/O panel by itself"
    description="When a program uses a port, its LEDs, switches, digits and terminal come into view."
  >
    <SettingsSwitch v-model="autoOpenDevices" v-bind="named" />
  </SettingsRow>
  <SettingsRow
    v-slot="{ named }"
    label="Ask before a reset"
    description="A reset clears the history, which Undo cannot bring back. Off, it resets at once."
  >
    <SettingsSwitch v-model="confirmReset" v-bind="named" />
  </SettingsRow>
  <SettingsRow
    v-slot="{ named }"
    label="Ask on a program step"
    description="With Guess on: Step, and the last phase of a step by phase."
  >
    <SettingsSwitch v-model="predictStep" v-bind="named" />
  </SettingsRow>
  <SettingsRow
    v-slot="{ named }"
    label="Ask on an instruction from the builder"
    description="With Guess on: an instruction run with Enter, outside the program."
  >
    <SettingsSwitch v-model="predictBuilder" v-bind="named" />
  </SettingsRow>
  <SettingsRow
    v-slot="{ named }"
    label="Ask during a run"
    description="With Guess on: Run waits at every line that has a question, and pauses on a wrong answer. At Instant speed it never asks."
  >
    <SettingsSwitch v-model="predictRun" v-bind="named" />
  </SettingsRow>
</template>
