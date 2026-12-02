<script setup lang="ts">
import { computed } from 'vue';
import { formatBinary, formatHex, toSigned } from '@/core/shared/numbers';
import type { ExecutionRecord } from '@/core/mos6502/executionContext';
import { STACK_PAGE, type CpuState, type RegisterName } from '@/core/mos6502/state';
import type { RegisterLink } from '@/core/registerLink';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { mos6502RegisterChange } from '@/ui/architectureDiffs';
import { tip } from '@/ui/hoverTip';
import { changeTip, type ValueChange } from '@/ui/stepDiff';
import { unavailableIn } from '@/ui/topicLinks';
import ChangedSwatch from './ChangedSwatch.vue';
import ChangeMark from './ChangeMark.vue';
import CpuViewToggle from './CpuViewToggle.vue';
import RollingDigits from './RollingDigits.vue';
import TapTooltip from './TapTooltip.vue';
import TopicLinkButton from './TopicLinkButton.vue';
import ValueDiff from './ValueDiff.vue';

const props = defineProps<{
  state: CpuState;
  /** Register values before the last instruction, used to highlight what changed. */
  previous: Record<RegisterName, number> | null;
  record: ExecutionRecord | null;
  /** The CPU as the last instruction left it: what that instruction did is told against it. */
  after: ExecutionRecord['before'] | null;
  /** Where the last instruction leads in the storage topic; null before anything has run. */
  stored: RegisterLink | null;
  /** Number of instructions executed so far; replays the change flash. */
  tick: number;
}>();

/** The three 8-bit registers, then SP, which is 8 bits into page 1. */
const BYTES: { name: 'a' | 'x' | 'y' | 'sp'; label: string; description: string }[] = [
  {
    name: 'a',
    label: 'A',
    description: 'Accumulator: the only register the ALU adds, ANDs and compares into'
  },
  {
    name: 'x',
    label: 'X',
    description: 'Index register: counts, and is added to an address ($nn,X, ($nn,X))'
  },
  {
    name: 'y',
    label: 'Y',
    description: 'Index register: counts, and is added to an address ($nn,Y, ($nn),Y)'
  },
  {
    name: 'sp',
    label: 'SP',
    description: 'Stack pointer: the low byte of the next free slot in page $01'
  }
];

function changed(name: RegisterName): boolean {
  return props.previous !== null && props.previous[name] !== props.state.registers[name];
}

function written(name: RegisterName): boolean {
  return props.record?.registersWritten.includes(name) ?? false;
}

/** What the last instruction did to a register; PC says when it jumped. */
function change(name: RegisterName): ValueChange | null {
  return props.record && props.after && mos6502RegisterChange(props.record, props.after, name);
}

const pcMove = computed(() => change('pc'));
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle role="heading" aria-level="2">Registers</CardTitle>
      <CardAction class="flex items-center gap-3 text-xs text-muted-foreground">
        <span class="hidden items-center gap-1.5 sm:flex">
          <ChangedSwatch />
          changed by the last instruction
        </span>
        <TopicLinkButton v-if="stored" topic="storage" :unavailable="unavailableIn(stored)" />
        <CpuViewToggle />
      </CardAction>
    </CardHeader>
    <CardContent class="flex flex-col gap-1 font-mono text-code">
      <div
        class="grid grid-cols-[2.5rem_3rem_3rem_3rem_minmax(0,1fr)] gap-x-3 font-sans text-xs text-muted-foreground"
      >
        <span>Reg</span><span>Hex</span><span class="text-right">Unsigned</span>
        <span class="text-right">Signed</span><span class="hidden sm:inline">Binary</span>
      </div>
      <div
        v-for="register in BYTES"
        :key="register.name"
        class="grid h-6 grid-cols-[2.5rem_3rem_3rem_3rem_minmax(0,1fr)] items-center gap-x-3"
      >
        <TapTooltip v-slot="{ toggle }">
          <TooltipTrigger as-child>
            <span
              tabindex="0"
              class="cursor-help font-semibold underline decoration-border decoration-dotted underline-offset-4 outline-none focus-visible:decoration-foreground"
              @click="toggle"
              >{{ register.label }}</span
            >
          </TooltipTrigger>
          <TooltipContent class="flex-col items-start" side="right">
            <p>{{ register.description }}</p>
            <ValueDiff :change="change(register.name)" />
          </TooltipContent>
        </TapTooltip>
        <ChangeMark
          :on="changed(register.name)"
          :written="written(register.name)"
          :tick="tick"
          v-bind="tip(changeTip(register.label, change(register.name)))"
          :data-loc="`reg:${register.name}`"
        >
          <RollingDigits :text="formatHex(state.registers[register.name], 8)" />
        </ChangeMark>
        <span class="text-right tabular-nums">{{ state.registers[register.name] }}</span>
        <span class="text-right text-muted-foreground tabular-nums">
          {{ register.name === 'sp' ? '' : toSigned(state.registers[register.name], 8) }}
        </span>
        <span class="hidden text-xs sm:inline">
          <template v-if="register.name === 'sp'">
            <span class="font-sans text-muted-foreground">next free slot</span>
            ${{ formatHex(STACK_PAGE | state.registers.sp, 16) }}
          </template>
          <RollingDigits
            v-else
            effect="flip"
            dim-zeros
            :text="formatBinary(state.registers[register.name], 8)"
          />
        </span>
      </div>
      <div
        class="mt-1 grid h-6 grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-3 border-t pt-1"
      >
        <TapTooltip v-slot="{ toggle }">
          <TooltipTrigger as-child>
            <span
              tabindex="0"
              class="cursor-help font-semibold underline decoration-border decoration-dotted underline-offset-4 outline-none focus-visible:decoration-foreground"
              @click="toggle"
              >PC</span
            >
          </TooltipTrigger>
          <TooltipContent class="flex-col items-start" side="right">
            <p>Program counter: the 16-bit address of the next instruction</p>
            <ValueDiff :change="pcMove" />
          </TooltipContent>
        </TapTooltip>
        <span class="flex items-baseline gap-2">
          <ChangeMark
            :on="changed('pc')"
            :tick="tick"
            v-bind="tip(changeTip('PC', pcMove))"
            data-loc="reg:pc"
          >
            <RollingDigits :text="formatHex(state.registers.pc, 16)" />
          </ChangeMark>
          <span v-if="pcMove?.jump" class="font-sans text-2xs text-pointer">
            jumped from ${{ pcMove.before }}
          </span>
        </span>
      </div>
    </CardContent>
  </Card>
</template>
