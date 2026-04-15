import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // 1. Blank candidate profile
  await prisma.candidateProfile.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 }
  })

  // 2. Two blank referee slots
  for (const order of [1, 2]) {
    await prisma.referee.upsert({
      where: { id: order },
      update: {},
      create: { id: order, order }
    })
  }

  // 3. Instruction blocks
  const instructions = [
    {
      key: 'loginRule',
      label: 'Login Rule for Claude',
      hint: 'Tell Claude what to do when it sees a pre-filled login form on a job portal'
    },
    {
      key: 'cvTailoringRule',
      label: 'CV Tailoring Instructions',
      hint: 'How Claude should tailor the CV JSON for each specific job before applying'
    },
    {
      key: 'workflowSteps',
      label: 'Workflow Steps',
      hint: 'Step-by-step process Claude should follow for each job application'
    },
    {
      key: 'rightToWork',
      label: 'Right to Work Statement',
      hint: 'What Claude should write when a job portal asks about right to work / visa status'
    },
    {
      key: 'jobSearchCriteria',
      label: 'Job Search Criteria',
      hint: 'Keywords, filters and job sites Claude should search. e.g. "Search jobs.ac.uk for KTP Associate, AI Engineer, Data Science"'
    },
    {
      key: 'generalNotes',
      label: 'General Notes for Claude',
      hint: 'Any portal-specific quirks, special instructions, or extra context for Claude'
    }
  ]

  for (const instr of instructions) {
    await prisma.instruction.upsert({
      where: { key: instr.key },
      update: {},
      create: instr
    })
  }

  // 4. Admin credentials
  const hash = await bcrypt.hash('changeme123', 10)
  await prisma.appSetting.upsert({
    where: { key: 'adminUsername' },
    update: {},
    create: { key: 'adminUsername', value: 'admin' }
  })
  await prisma.appSetting.upsert({
    where: { key: 'adminPasswordHash' },
    update: {},
    create: { key: 'adminPasswordHash', value: hash }
  })

  // 5. Placeholder for Claude context URL (updated after deploy)
  await prisma.appSetting.upsert({
    where: { key: 'claudeContextUrl' },
    update: {},
    create: { key: 'claudeContextUrl', value: '' }
  })

  console.log('Seed complete.')
}

main().catch(console.error).finally(() => prisma.$disconnect())
