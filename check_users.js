const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Checking users in database...');
  try {
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { role: 'OWNER' },
          { role: 'ADMIN' },
          { email: 'hoang.dong10@gmail.com' }
        ]
      },
      select: {
        email: true,
        role: true,
        status: true,
        name: true
      }
    });
    
    if (users.length === 0) {
      console.log('No Owner or Admin users found.');
      // Let's check total count
      const total = await prisma.user.count();
      console.log('Total users in DB:', total);
    } else {
      console.log('Found users:');
      console.log(JSON.stringify(users, null, 2));
    }
  } catch (error) {
    console.error('Error connecting to DB:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
