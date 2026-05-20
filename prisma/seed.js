// prisma/seed.js
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  // Create Super Admin
  const adminPassword = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where: { email: 'admin@waterbill.com' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@waterbill.com',
      password: adminPassword,
      role: 'SUPER_ADMIN',
      phone: '0912345678'
    }
  })
  
  console.log('Database seeded successfully')
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect())