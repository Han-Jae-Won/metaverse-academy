/**
 * While set, the open window can only be closed by its own button: a new study code is shown once,
 * so a stray tap, Escape or the phone's back button must not lose it. The text says what to press.
 */
export const windowLock: { current: string | null } = { current: null };
