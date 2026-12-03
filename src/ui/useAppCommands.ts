import { computed, type ComputedRef } from 'vue';
import { ARCHITECTURE_CHOICES } from './architectures';
import type { PaletteCommand } from './paletteCommand';
import { TOPIC_CHOICES } from './topics';
import { useFeedback } from './useFeedback';
import { useGlossary } from './useGlossary';
import { useLanguage } from './useLanguage';
import { usePreferences } from './usePreferences';
import { useSettings } from './useSettings';
import { useShownArchitecture } from './useShownArchitecture';
import { useTabCommands } from './useTabCommands';
import { useTabs } from './useTabs';
import { useTopic } from './useTopic';

/** The palette commands every topic offers: the tabs, another topic, the preferences, the settings and feedback. */
export function useAppCommands(): ComputedRef<PaletteCommand[]> {
  const {
    theme,
    isDark,
    soundOn,
    analyticsOn,
    autoOpenDevices,
    confirmReset,
    prediction,
    predictStep,
    predictBuilder,
    predictRun,
    foldOthers,
    reduceMotion,
    systemReducesMotion,
    setTheme,
    toggleTheme
  } = usePreferences();
  const settings = useSettings();
  const glossary = useGlossary();
  const { isHebrew, setLanguage } = useLanguage();
  const tabs = useTabs();
  const architecture = useShownArchitecture();
  const tabCommands = useTabCommands();
  /** Where prediction mode asks, each with the words of its command. */
  const asksOn = [
    { on: predictStep, what: 'on a program step' },
    { on: predictBuilder, what: 'on an instruction from the builder' },
    { on: predictRun, what: 'during a run' }
  ];
  const { topic, inPage, goTo } = useTopic();
  const feedback = useFeedback();

  return computed<PaletteCommand[]>(() => [
    ...tabCommands.value,
    // On the CPU's page the one gone to may be out of sight again.
    ...TOPIC_CHOICES.filter((choice) => inPage.value || choice.id !== topic.value).map(
      (choice) => ({
        group: 'Topics',
        // The word the activity bar shows, so the same topic is called one thing; its long name is
        // still found.
        label: `Go to ${choice.label}`,
        keywords: choice.name,
        // The other topic's page takes focus; the palette must not take it back as it closes.
        moves: 'focus' as const,
        run: () => goTo(choice.id)
      })
    ),
    // Every topic follows the CPU on show, so any page can change it.
    ...ARCHITECTURE_CHOICES.filter((choice) => choice.id !== architecture.value).map((choice) => ({
      group: 'CPU',
      label: `Switch to ${choice.label}`,
      keywords: 'architecture processor',
      run: () => {
        tabs.chooseCpu(choice.id);
      }
    })),
    {
      group: 'Preferences',
      label: isDark.value ? 'Switch to light theme' : 'Switch to dark theme',
      keywords: 'dark mode light mode appearance colours',
      run: toggleTheme
    },
    {
      group: 'Preferences',
      label: 'Follow the system theme',
      keywords: 'dark mode light mode appearance auto',
      current: theme.value === 'auto',
      run: () => setTheme('auto')
    },
    {
      group: 'Preferences',
      label: soundOn.value ? 'Turn sound off' : 'Turn sound on',
      run: () => {
        soundOn.value = !soundOn.value;
      }
    },
    {
      group: 'Preferences',
      label: foldOthers.value
        ? 'One section at a time: turn off'
        : 'One section at a time: turn on',
      keywords: 'fold the other sections accordion collapse keep open cpu topics',
      run: () => {
        foldOthers.value = !foldOthers.value;
      }
    },
    // While the system asks for less motion, the app's own setting cannot bring it back.
    systemReducesMotion.value
      ? {
          group: 'Preferences',
          label: 'Animations are reduced by the system',
          disabled: true,
          run: () => {}
        }
      : {
          group: 'Preferences',
          label: reduceMotion.value ? 'Use full animations' : 'Reduce animations',
          run: () => {
            reduceMotion.value = !reduceMotion.value;
          }
        },
    {
      group: 'Preferences',
      label: prediction.value ? 'Stop guessing before it runs' : 'Guess before it runs',
      run: () => {
        prediction.value = !prediction.value;
      }
    },
    ...asksOn.map(({ on, what }) => ({
      group: 'Preferences',
      label: on.value ? `Stop asking for a guess ${what}` : `Ask for a guess ${what}`,
      disabled: !prediction.value,
      run: () => {
        on.value = !on.value;
      }
    })),
    {
      group: 'Preferences',
      label: analyticsOn.value ? 'Stop sharing anonymous usage' : 'Share anonymous usage',
      run: () => {
        analyticsOn.value = !analyticsOn.value;
      }
    },
    {
      group: 'Preferences',
      label: autoOpenDevices.value
        ? 'Stop opening the I/O panel by itself'
        : 'Open the I/O panel by itself',
      run: () => {
        autoOpenDevices.value = !autoOpenDevices.value;
      }
    },
    {
      group: 'Preferences',
      label: confirmReset.value ? 'Stop asking before a reset' : 'Ask before a reset',
      run: () => {
        confirmReset.value = !confirmReset.value;
      }
    },
    {
      group: 'Preferences',
      label: 'Open the settings…',
      keywords: 'preferences options help keyboard shortcuts keys',
      // The dialog takes focus; the palette must not take it back as it closes.
      moves: 'focus' as const,
      run: () => {
        settings.open.value = true;
      }
    },
    // A command with no control, and only in a development build: the language is hidden until the
    // whole interface is translated. A deployed build is switched with `?lang=he` in the address.
    ...(import.meta.env.DEV
      ? [
          {
            group: 'Preferences',
            label: isHebrew.value
              ? 'Switch the interface to English'
              : 'Switch the interface to Hebrew',
            keywords: 'language hebrew english translate',
            run: () => setLanguage(isHebrew.value ? 'en' : 'he')
          }
        ]
      : []),
    {
      group: 'Preferences',
      label: 'Open the glossary…',
      keywords: 'terms words meaning dictionary definitions explain what is',
      // The dialog takes focus; the palette must not take it back as it closes.
      moves: 'focus' as const,
      run: glossary.openTop
    },
    ...(feedback.available
      ? [
          {
            group: 'Feedback',
            label: 'Send feedback…',
            // The dialog takes focus; the palette must not take it back as it closes.
            moves: 'focus' as const,
            run: () => {
              feedback.open.value = true;
            }
          }
        ]
      : [])
  ]);
}
