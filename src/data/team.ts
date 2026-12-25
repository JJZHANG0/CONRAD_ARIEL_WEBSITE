// Keep public/team/ paths relative for GitHub Pages subdirectory deployments.
export type TeamMember = {
  id: string
  name: string
  role: string
  bio: string
  photo: string
  photoPosition: string
}

export const teamMembers: TeamMember[] = [
  {
    id: '01',
    name: 'Sicheng Yang',
    role: 'Team captain',
    bio: 'I guide our team from the first idea to the prototype, setting priorities along the way.',
    photo: 'team/sicheng-yang.webp',
    photoPosition: '50% 35%',
  },
  {
    id: '02',
    name: 'Chenyue Xie',
    role: 'Business development lead',
    bio: 'I study what families need, seek partners and plan how to bring ARIEL to market.',
    photo: 'team/chenyue-xie.webp',
    photoPosition: '50% 35%',
  },
  {
    id: '03',
    name: 'Jingxin Ren',
    role: 'Mechanical design',
    bio: 'I design ARIEL’s structure, from the wheeled base to the storage compartment.',
    photo: 'team/jingxin-ren.webp',
    photoPosition: '50% 35%',
  },
  {
    id: '04',
    name: 'Junfeng Hou',
    role: 'Technical lead',
    bio: 'I design ARIEL’s systems and connect tracking algorithms to motor control.',
    photo: 'team/junfeng-hou.webp',
    photoPosition: '50% 35%',
  },
  {
    id: '05',
    name: 'Lirui Yang',
    role: 'Chief Product Officer',
    bio: 'I lead product development and design how ARIEL follows people and carries bags.',
    photo: 'team/lirui-yang.webp',
    photoPosition: '50% 35%',
  },
]
