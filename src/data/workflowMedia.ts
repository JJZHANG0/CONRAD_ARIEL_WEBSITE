// Replace poster with a relative WebP path when the final campaign images are ready.
// Example: './posters/01-follow.webp'. Keep the App/concept assets as a fallback.
export const workflowMedia = [
  { poster: './posters/01-follow.webp', fallback: './media/robothero.webp', kind: 'product' },
  { poster: './posters/02-detect.webp', fallback: './media/robottop.webp', kind: 'product' },
  { poster: './posters/03-record.webp', fallback: './media/04-vision.webp', kind: 'screen' },
  { poster: './posters/04-notify.webp', fallback: './media/07-family.webp', kind: 'screen' },
]
