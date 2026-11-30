import { computed, ref, watch } from 'vue';
import { createGlobalState } from '@vueuse/core';
import { analytics } from './analyticsClient';
import { emailProblem, emptyDraft, feedbackPayload, isSendable } from './feedback';
import { modeForWidth } from './layoutMode';
import { useLazyOpen } from './useLazyOpen';
import { usePreferences } from './usePreferences';
import { useShownArchitecture } from './useShownArchitecture';
import { useTopic } from './useTopic';

/** `incomplete`: Send was pressed on a draft that cannot be sent yet. */
type FeedbackStatus = 'idle' | 'incomplete' | 'sending' | 'sent' | 'failed';

/** The form service the feedback is posted to; it forwards each one to the developer's inbox. */
const ENDPOINT: string | undefined = import.meta.env.VITE_FEEDBACK_ENDPOINT || undefined;

async function post(payload: Record<string, string>): Promise<boolean> {
  if (!ENDPOINT) {
    // Development has no endpoint: the dialog can still be tried, and nothing leaves the page.
    console.info('Feedback (not sent, no endpoint is set):', payload);
    return true;
  }
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      // A request that hangs ends as a failure the form can show, not as "Sending…" for good.
      signal: AbortSignal.timeout(15000)
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** The feedback dialog: whether it is open, what is written in it, and sending it. */
export const useFeedback = createGlobalState(() => {
  const { isDark } = usePreferences();
  const architecture = useShownArchitecture();
  const { topic } = useTopic();

  /** A production build with nowhere to send feedback offers none. */
  const available = import.meta.env.DEV || ENDPOINT !== undefined;
  const { open, wanted } = useLazyOpen();
  const draft = ref(emptyDraft());
  const status = ref<FeedbackStatus>('idle');
  const emailError = computed(() => emailProblem(draft.value));

  watch(open, (isOpen) => {
    if (!isOpen) return;
    // What was sent is done with; what was not is still there to finish.
    if (status.value === 'sent') draft.value = emptyDraft();
    if (status.value !== 'sending') status.value = 'idle';
  });

  // The reminder has done its work once the draft is being written again.
  watch(
    draft,
    () => {
      if (status.value === 'incomplete') status.value = 'idle';
    },
    { deep: true }
  );

  async function submit(): Promise<void> {
    if (status.value === 'sending') return;
    if (!isSendable(draft.value)) {
      status.value = 'incomplete';
      return;
    }
    status.value = 'sending';
    const payload = feedbackPayload(draft.value, {
      topic: topic.value,
      architecture: architecture.value,
      layout: modeForWidth(window.innerWidth),
      dark: isDark.value,
      version: __APP_VERSION__
    });
    // A filled trap is a script: it is told what a person would be, and nothing is sent.
    const trapped = draft.value.trap !== '';
    const sent = trapped || (await post(payload));
    if (sent && !trapped) analytics.track({ name: 'feedback-sent', kind: draft.value.kind });
    status.value = sent ? 'sent' : 'failed';
  }

  return { available, open, wanted, draft, status, emailError, submit };
});
