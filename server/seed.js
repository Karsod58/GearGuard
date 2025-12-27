const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create default admin user
  const hashedPassword = await bcrypt.hash('admin123', 12);
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@gearguard.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN'
    }
  });

  // Create demo user
  const demoPassword = await bcrypt.hash('demo123', 12);
  const demoUser = await prisma.user.create({
    data: {
      email: 'demo@gearguard.com',
      password: demoPassword,
      name: 'Demo User',
      role: 'USER'
    }
  });

  // Create technicians for each team
  const techPassword = await bcrypt.hash('tech123', 12);
  const technicians = await Promise.all([
    prisma.user.create({
      data: {
        email: 'john.smith@gearguard.com',
        password: techPassword,
        name: 'John Smith',
        role: 'TECHNICIAN'
      }
    }),
    prisma.user.create({
      data: {
        email: 'mike.johnson@gearguard.com',
        password: techPassword,
        name: 'Mike Johnson',
        role: 'TECHNICIAN'
      }
    }),
    prisma.user.create({
      data: {
        email: 'sarah.wilson@gearguard.com',
        password: techPassword,
        name: 'Sarah Wilson',
        role: 'TECHNICIAN'
      }
    }),
    prisma.user.create({
      data: {
        email: 'david.brown@gearguard.com',
        password: techPassword,
        name: 'David Brown',
        role: 'TECHNICIAN'
      }
    })
  ]);

  console.log('✅ Created users and technicians');
  console.log('   Admin: admin@gearguard.com / admin123');
  console.log('   Demo:  demo@gearguard.com / demo123');
  console.log('   Technicians: john.smith@gearguard.com / tech123 (and others)');

  // Create maintenance teams and assign technicians
  const teams = await Promise.all([
    prisma.maintenanceTeam.create({
      data: { 
        name: 'Electrical Team'
      }
    }),
    prisma.maintenanceTeam.create({
      data: { 
        name: 'Mechanical Team'
      }
    }),
    prisma.maintenanceTeam.create({
      data: { 
        name: 'HVAC Team'
      }
    }),
    prisma.maintenanceTeam.create({
      data: { 
        name: 'IT Support'
      }
    })
  ]);

  // Assign technicians to teams
  await Promise.all([
    prisma.user.update({
      where: { id: technicians[0].id },
      data: { maintenanceTeamId: teams[0].id }
    }),
    prisma.user.update({
      where: { id: technicians[1].id },
      data: { maintenanceTeamId: teams[1].id }
    }),
    prisma.user.update({
      where: { id: technicians[2].id },
      data: { maintenanceTeamId: teams[2].id }
    }),
    prisma.user.update({
      where: { id: technicians[3].id },
      data: { maintenanceTeamId: teams[3].id }
    })
  ]);

  console.log('✅ Created maintenance teams');

  // Create equipment with all required fields
  const equipment = await Promise.all([
    prisma.equipment.create({
      data: {
        name: 'Generator Unit A1',
        serialNumber: 'GEN-001-A1',
        department: 'Power Systems',
        location: 'Building A - Basement',
        category: 'Generator',
        purchaseDate: new Date('2022-01-15'),
        warrantyExpiry: new Date('2025-01-15'),
        assignedEmployeeId: demoUser.id,
        maintenanceTeamId: teams[0].id,
        defaultTechnicianId: technicians[0].id
      }
    }),
    prisma.equipment.create({
      data: {
        name: 'Conveyor Belt B2',
        serialNumber: 'CONV-002-B2',
        department: 'Production',
        location: 'Factory Floor - Line 2',
        category: 'Conveyor',
        purchaseDate: new Date('2021-06-10'),
        warrantyExpiry: new Date('2024-06-10'),
        assignedEmployeeId: adminUser.id,
        maintenanceTeamId: teams[1].id,
        defaultTechnicianId: technicians[1].id
      }
    }),
    prisma.equipment.create({
      data: {
        name: 'HVAC Unit C3',
        serialNumber: 'HVAC-003-C3',
        department: 'Climate Control',
        location: 'Building C - Rooftop',
        category: 'HVAC',
        purchaseDate: new Date('2020-03-20'),
        warrantyExpiry: new Date('2025-03-20'),
        assignedEmployeeId: demoUser.id,
        maintenanceTeamId: teams[2].id,
        defaultTechnicianId: technicians[2].id
      }
    }),
    prisma.equipment.create({
      data: {
        name: 'Server Rack D4',
        serialNumber: 'SRV-004-D4',
        department: 'IT Infrastructure',
        location: 'Data Center - Rack 12',
        category: 'Server',
        purchaseDate: new Date('2023-02-28'),
        warrantyExpiry: new Date('2026-02-28'),
        assignedEmployeeId: adminUser.id,
        maintenanceTeamId: teams[3].id,
        defaultTechnicianId: technicians[3].id
      }
    }),
    prisma.equipment.create({
      data: {
        name: 'Hydraulic Press E5',
        serialNumber: 'HYD-005-E5',
        department: 'Manufacturing',
        location: 'Workshop - Station 5',
        category: 'Hydraulic Press',
        purchaseDate: new Date('2021-11-05'),
        warrantyExpiry: new Date('2024-11-05'),
        assignedEmployeeId: demoUser.id,
        maintenanceTeamId: teams[1].id,
        defaultTechnicianId: technicians[1].id
      }
    }),
    prisma.equipment.create({
      data: {
        name: 'Printer 01',
        serialNumber: 'PRT-006-01',
        department: 'Office',
        location: 'Building A - Floor 2',
        category: 'Printer',
        purchaseDate: new Date('2022-08-12'),
        warrantyExpiry: new Date('2025-08-12'),
        assignedEmployeeId: adminUser.id,
        maintenanceTeamId: teams[3].id,
        defaultTechnicianId: technicians[3].id
      }
    })
  ]);

  console.log('✅ Created equipment');

  // Create maintenance requests
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 7);

  await Promise.all([
    prisma.maintenanceRequest.create({
      data: {
        subject: 'Generator oil change required',
        type: 'PREVENTIVE',
        status: 'NEW',
        equipmentId: equipment[0].id,
        maintenanceTeamId: teams[0].id,
        scheduledDate: tomorrow,
        assignedTechnician: 'John Smith'
      }
    }),
    prisma.maintenanceRequest.create({
      data: {
        subject: 'Conveyor belt making unusual noise',
        type: 'CORRECTIVE',
        status: 'IN_PROGRESS',
        equipmentId: equipment[1].id,
        maintenanceTeamId: teams[1].id,
        assignedTechnician: 'Mike Johnson',
        duration: 2.5
      }
    }),
    prisma.maintenanceRequest.create({
      data: {
        subject: 'HVAC filter replacement',
        type: 'PREVENTIVE',
        status: 'NEW',
        equipmentId: equipment[2].id,
        maintenanceTeamId: teams[2].id,
        scheduledDate: nextWeek
      }
    }),
    prisma.maintenanceRequest.create({
      data: {
        subject: 'Server temperature monitoring',
        type: 'CORRECTIVE',
        status: 'REPAIRED',
        equipmentId: equipment[3].id,
        maintenanceTeamId: teams[3].id,
        assignedTechnician: 'Sarah Wilson',
        duration: 1.0
      }
    }),
    prisma.maintenanceRequest.create({
      data: {
        subject: 'Hydraulic system leak detected',
        type: 'CORRECTIVE',
        status: 'NEW',
        equipmentId: equipment[4].id,
        maintenanceTeamId: teams[1].id
      }
    })
  ]);

  console.log('✅ Created maintenance requests');
  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });