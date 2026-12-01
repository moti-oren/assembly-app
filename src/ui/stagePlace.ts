/** The palette's command that goes to a section of the stage: `Go to the main decoder`. */
export function goToLabel(place: string): string {
  // Only a word is lowered, never the first letter of a name in capitals, such as PC.
  return `Go to ${place.replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase())}`;
}
