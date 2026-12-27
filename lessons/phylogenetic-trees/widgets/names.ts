/** "Human", "Human and Chimp", "Human, Chimp and Gorilla" */
export const listNames = (m: string[]) => (m.length === 1 ? m[0] : `${m.slice(0, -1).join(", ")} and ${m[m.length - 1]}`);
