export const accountAuthReasons={
  bookings:'Sign in to view your passes.',
  rewards:'Sign in to view your wallet.',
} as const;
export type AccountDestination=keyof typeof accountAuthReasons;
export function accountAuthDestination(reason:string):AccountDestination|undefined{
  return reason===accountAuthReasons.bookings?'bookings':reason===accountAuthReasons.rewards?'rewards':undefined;
}
