export const journeyStages = [
  {
    name: 'Childhood',
    title: 'A world waiting to be discovered.',
    body: 'The first paths are full of questions, small adventures, and new confidence. Our story begins with the simple idea of having a companion nearby.',
    tag: 'A future-facing brand scenario',
  },
  {
    name: 'Adolescence',
    title: 'A little further. A little more independent.',
    body: 'Familiar streets begin to lead somewhere new. As routines change, the idea of companionship grows with them.',
    tag: 'A future-facing brand scenario',
  },
  {
    name: 'Young Adulthood',
    title: 'Your own direction. A companion alongside.',
    body: 'For women seeking additional support during independent travel, we are designing a mobile companion that can follow, carry essentials, and help connect relevant event information with trusted contacts.',
    tag: 'Proposed everyday travel support',
  },
  {
    name: 'Midlife',
    title: 'A little time. Just for you.',
    body: 'Between everyday responsibilities, there is still time for fresh air, a steady pace, and a moment of your own. A companion alongside, as the city gives way to the riverside.',
    tag: 'An everyday companionship concept',
  },
  {
    name: 'Later Life',
    title: 'Still curious. Still going.',
    body: 'Later life should leave room for familiar walks and new destinations. We are exploring how following support and event awareness can help older adults maintain everyday independence.',
    tag: 'Proposed support for older adults',
  },
]

export const features = [
  { title: 'Follow Your Lead', body: 'Designed to accompany a user along everyday routes.', icon: 'follow' },
  { title: 'Carry the Essentials', body: 'Space for the items that come with daily life.', icon: 'carry' },
  { title: 'Recognize Potential Events', body: 'Explore the detection of possible falls and unusual situations.', icon: 'detect' },
  { title: 'Connect with Trusted People', body: 'Share relevant alerts and records under authorized conditions.', icon: 'connect' },
]

export const audiences = [
  { title: 'For Women', body: 'Additional companionship and connected event support during independent everyday travel.' },
  { title: 'For Older Adults', body: 'Following and carrying support, with potential event detection designed around everyday mobility needs.' },
  { title: 'For Families and Trusted Contacts', body: 'Relevant information that can help people understand an event and decide how to respond.' },
  { title: 'For Community and Eldercare Organizations', body: 'Potential pilot deployments with onboarding, maintenance, and defined responsibilities.' },
]

export const workflow = [
  { name: 'Follow', body: 'The companion is designed to maintain a suitable following relationship as the user moves.' },
  { name: 'Detect', body: 'Sensor information is used to explore the recognition of possible falls or unusual events. Detection performance must be evaluated in real conditions.' },
  { name: 'Record', body: 'Relevant event information can be organized to support later review, with privacy and evidence integrity considered in the design.' },
  { name: 'Notify', body: 'Authorized notifications can share relevant information with selected trusted contacts.' },
]

export const evaluationPriorities = [
  'Following reliability',
  'Event-detection precision and missed events',
  'False alarms',
  'Notification latency',
  'Location accuracy',
  'Battery endurance',
  'Evidence integrity',
  'Everyday usability',
]

export const enquiryTypes = [
  { id: 'personal', title: 'Personal Interest', body: 'Learn about the concept and share your everyday needs.', value: 'Personal Use' },
  { id: 'pilot', title: 'Pilot & Institutional Use', body: 'Explore potential trials in communities, eldercare settings, or family-service organizations.', value: 'Community / Eldercare Pilot' },
  { id: 'technical', title: 'Technical & Research Collaboration', body: 'Discuss robotics, event detection, privacy, evaluation, or product development.', value: 'Technical Collaboration' },
]
