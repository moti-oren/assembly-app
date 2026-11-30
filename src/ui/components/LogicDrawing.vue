<script setup lang="ts">
import type { Faults } from '@/core/logic/fault';
import type { Signals } from '@/core/logic/gates';
import { computed, useTemplateRef } from 'vue';
import { polyline, type SliceDiagram } from '@/ui/logicSlice';
import { useListKeys } from '@/ui/useListKeys';
import LogicGate from './LogicGate.vue';

const props = withDefaults(
  defineProps<{
    diagram: SliceDiagram;
    /** The value on every wire of the drawing. */
    signals: Signals;
    /** What the drawing is of, for a screen reader. */
    label: string;
    /** The gate picked, by its place in the drawing. */
    chosen?: number | null;
    /** Whether the outputs are something a CPU wrote: colour marks a write, and only a real one. */
    written?: boolean;
    /** The gates that are broken, by the signal each drives. */
    stuck?: Faults;
    /** A drawing whose gates are only looked at, not picked. */
    still?: boolean;
    /** A circuit that never came to rest: every wire but its inputs has no value to show. */
    undecided?: boolean;
  }>(),
  { chosen: null, written: false, stuck: () => ({}), still: false, undecided: false }
);

/** The wires driven from outside, which keep their value while the gates cannot decide. */
const inputs = computed(
  () => new Set(props.diagram.terminals.filter((t) => t.side === 'in').map((t) => t.signal))
);
const unknown = (signal: string) => props.undecided && !inputs.value.has(signal);
defineEmits<{ choose: [gate: number] }>();

/** One stop for Tab: the gate picked, or the first. */
const keys = useListKeys(
  useTemplateRef<SVGElement>('drawing'),
  () => props.diagram.gates.length,
  () => props.chosen ?? 0
);
</script>

<!--
  Gates and the wires between them, ink where a 1 runs. Never drawn smaller than its own size:
  a narrow screen scrolls it rather than shrink its text below what can be read.
-->
<template>
  <svg
    ref="drawing"
    class="logic-diagram"
    :viewBox="`0 0 ${diagram.width} ${diagram.height}`"
    :style="{ minWidth: `${diagram.width}px`, maxWidth: `${diagram.width * 1.15}px` }"
    :role="still ? 'group' : 'toolbar'"
    :aria-label="`${label}: ${diagram.gates.length} gates`"
    @focusin="keys.onFocusin"
    @keydown="keys.onKeydown"
  >
    <polyline
      v-for="(wire, index) in diagram.wires"
      :key="index"
      class="logic-wire"
      :points="polyline(wire.points)"
      :data-on="signals[wire.signal] && !unknown(wire.signal) ? '' : undefined"
      :data-unknown="unknown(wire.signal) ? '' : undefined"
    />
    <circle
      v-for="dot in diagram.dots"
      :key="`${dot.x},${dot.y}`"
      class="logic-dot"
      :cx="dot.x"
      :cy="dot.y"
      r="3"
      :data-on="signals[dot.signal] ? '' : undefined"
    />
    <LogicGate
      v-for="(each, index) in diagram.gates"
      :key="each.id"
      :kind="each.kind"
      :x="each.x"
      :y="each.y"
      :name="each.name"
      :chosen="index === chosen"
      :output="unknown(each.id) ? null : (signals[each.id] ?? null)"
      :stuck="stuck[each.id] ?? null"
      :still="still"
      :data-stop="still ? undefined : index"
      :tabindex="still ? undefined : keys.stop.value === index ? 0 : -1"
      @choose="$emit('choose', index)"
    />
    <text
      v-for="terminal in diagram.terminals"
      :key="terminal.signal + terminal.side"
      class="logic-terminal"
      :x="terminal.side === 'in' ? terminal.x - 8 : terminal.x + 8"
      :y="terminal.y + 4"
      :text-anchor="terminal.side === 'in' ? 'end' : 'start'"
    >
      {{ terminal.label }}
      <tspan
        class="logic-value"
        dx="3"
        :data-tone="terminal.side === 'out' && !terminal.passedOn && written ? 'result' : undefined"
      >
        {{ unknown(terminal.signal) ? '?' : signals[terminal.signal] }}
      </tspan>
    </text>
  </svg>
</template>
