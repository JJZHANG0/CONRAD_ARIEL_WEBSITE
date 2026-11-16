// Replace each member's photo, name, role and bio here when profiles are ready.
// Photos live in public/team/; photoPosition sets the crop without changing the layout.
export type TeamMember = {
  id: string
  name: string
  role: string
  bio: string
  photo: string
  photoPosition: string
}
const pendingProfile = {
  name: 'Team member {number}',
  role: 'Profile coming soon',
  bio: 'A personal introduction will be shared here soon. Get to know the interests, ideas, and experience behind each member of our team.',
}
// Each record can override name, role and bio after ...pendingProfile.
// Example photo path: 'team/member-01.webp'. Keep an empty path for the placeholder.
export const teamMembers: TeamMember[] = [
  { ...pendingProfile, id: '01', photo: '', photoPosition: '50% 35%' },
  { ...pendingProfile, id: '02', photo: '', photoPosition: '50% 35%' },
  { ...pendingProfile, id: '03', photo: '', photoPosition: '50% 35%' },
  { ...pendingProfile, id: '04', photo: '', photoPosition: '50% 35%' },
  { ...pendingProfile, id: '05', photo: '', photoPosition: '50% 35%' },
]
