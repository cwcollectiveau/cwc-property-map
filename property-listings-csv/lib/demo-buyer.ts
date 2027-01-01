/**
 * The signed-in demo collector. Deeds owned by this ID are assigned in
 * data/properties.csv (Owner (Player ID) column), so the portfolio view,
 * card owner overlays and leaderboard all read the same source of truth.
 */
export const DEMO_BUYER = {
  id: 'MCW-0042',
  name: 'Ava Nguyen',
  handle: 'chillava',
  liquid: 640,
  lifetimeCC: 2840,
} as const
