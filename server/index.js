const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, requireAdmin } = require('./middleware/auth');
require('dotenv').config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

// Debug: Check if JWT_SECRET is loaded
console.log('🔑 JWT_SECRET loaded:', process.env.JWT_SECRET ? 'YES' : 'NO');
if (!process.env.JWT_SECRET) {
  console.error('❌ FATAL: JWT_SECRET environment variable is not set!');
  process.exit(1);
}

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: { error: 'Too many authentication attempts, please try again later.' }
});

// Middleware
app.use(cors());
app.use(express.json());

// Auth Routes
app.post('/api/auth/register', authLimiter, async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'USER'
      },
      select: { id: true, email: true, name: true, role: true }
    });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({ user, token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  res.json({ user: req.user });
});

// Protected Routes - Apply authentication middleware
app.use('/api/equipment', authenticateToken);
app.use('/api/maintenance', authenticateToken);
app.use('/api/kanban', authenticateToken);
app.use('/api/calendar', authenticateToken);
app.use('/api/teams', authenticateToken);
app.use('/api/dashboard', authenticateToken);

// Equipment Routes
app.get('/api/equipment', authenticateToken, async (req, res) => {
  try {
    const { department, employee } = req.query;
    
    const whereClause = {};
    if (department) whereClause.department = department;
    if (employee) whereClause.assignedEmployeeId = employee;

    const equipment = await prisma.equipment.findMany({
      where: whereClause,
      include: {
        maintenanceTeam: {
          include: {
            members: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        assignedEmployee: {
          select: { id: true, name: true, email: true }
        },
        defaultTechnician: {
          select: { id: true, name: true, email: true }
        },
        _count: {
          select: {
            maintenanceRequests: {
              where: {
                status: {
                  in: ['NEW', 'IN_PROGRESS']
                }
              }
            }
          }
        }
      }
    });
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get equipment grouped by department
app.get('/api/equipment/by-department', authenticateToken, async (req, res) => {
  try {
    const equipment = await prisma.equipment.groupBy({
      by: ['department'],
      _count: {
        id: true
      }
    });
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get equipment by employee
app.get('/api/equipment/by-employee', authenticateToken, async (req, res) => {
  try {
    const equipment = await prisma.equipment.findMany({
      include: {
        assignedEmployee: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: {
        assignedEmployee: {
          name: 'asc'
        }
      }
    });
    
    // Group by employee
    const grouped = equipment.reduce((acc, item) => {
      const employeeName = item.assignedEmployee?.name || 'Unassigned';
      if (!acc[employeeName]) acc[employeeName] = [];
      acc[employeeName].push(item);
      return acc;
    }, {});
    
    res.json(grouped);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/equipment', async (req, res) => {
  try {
    const { name, serialNumber, department, location, category, maintenanceTeamId } = req.body;
    const equipment = await prisma.equipment.create({
      data: {
        name,
        serialNumber,
        department,
        location,
        category,
        maintenanceTeamId
      },
      include: {
        maintenanceTeam: true
      }
    });
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/equipment/:id/maintenance', async (req, res) => {
  try {
    const { id } = req.params;
    const requests = await prisma.maintenanceRequest.findMany({
      where: { equipmentId: id },
      include: {
        equipment: true,
        maintenanceTeam: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Maintenance Request Routes
app.post('/api/maintenance', async (req, res) => {
  try {
    const { subject, type, equipmentId, assignedTechnician, scheduledDate } = req.body;
    
    // Auto-fill maintenance team from equipment
    const equipment = await prisma.equipment.findUnique({
      where: { id: equipmentId }
    });
    
    if (!equipment) {
      return res.status(404).json({ error: 'Equipment not found' });
    }

    const request = await prisma.maintenanceRequest.create({
      data: {
        subject,
        type,
        equipmentId,
        maintenanceTeamId: equipment.maintenanceTeamId,
        assignedTechnician,
        scheduledDate: scheduledDate ? new Date(scheduledDate) : null
      },
      include: {
        equipment: true,
        maintenanceTeam: true
      }
    });
    res.json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/maintenance/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const request = await prisma.maintenanceRequest.update({
      where: { id },
      data: { status },
      include: {
        equipment: true,
        maintenanceTeam: true
      }
    });

    // Enhanced Scrap Logic: If moved to SCRAP, mark equipment as scrapped and log the action
    if (status === 'SCRAP') {
      // Mark equipment as scrapped
      await prisma.equipment.update({
        where: { id: request.equipmentId },
        data: { 
          scrapped: true,
          updatedAt: new Date()
        }
      });

      // Create a scrap log entry
      await prisma.maintenanceRequest.create({
        data: {
          subject: `Equipment scrapped due to maintenance request: ${request.subject}`,
          type: 'CORRECTIVE',
          status: 'SCRAP',
          equipmentId: request.equipmentId,
          maintenanceTeamId: request.maintenanceTeamId,
          assignedTechnician: `System (via request ${id.slice(-8)})`,
          completedAt: new Date()
        }
      });

      console.log(`🗑️ Equipment ${request.equipment.name} (${request.equipment.serialNumber}) marked as SCRAPPED`);
    }

    res.json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/maintenance/:id/assign', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTechnician, hoursSpent } = req.body;
    
    const request = await prisma.maintenanceRequest.update({
      where: { id },
      data: { 
        assignedTechnician,
        assignedUserId: req.user.id, // Auto-assign current user
        status: 'IN_PROGRESS', // Auto-move to IN_PROGRESS when assigned
        ...(hoursSpent !== undefined && { hoursSpent })
      },
      include: {
        equipment: true,
        maintenanceTeam: true,
        assignedUser: {
          select: { id: true, name: true, email: true }
        }
      }
    });
    res.json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// New endpoint: Assign current user to a request
app.patch('/api/maintenance/:id/assign-self', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const request = await prisma.maintenanceRequest.update({
      where: { id },
      data: { 
        assignedTechnician: req.user.name,
        assignedUserId: req.user.id,
        status: 'IN_PROGRESS'
      },
      include: {
        equipment: true,
        maintenanceTeam: true,
        assignedUser: {
          select: { id: true, name: true, email: true }
        }
      }
    });
    res.json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// New endpoint: Complete a request with hours
app.patch('/api/maintenance/:id/complete', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { duration } = req.body;
    
    const request = await prisma.maintenanceRequest.update({
      where: { id },
      data: { 
        status: 'REPAIRED',
        duration: duration || 0,
        completedAt: new Date()
      },
      include: {
        equipment: true,
        maintenanceTeam: true,
        assignedUser: {
          select: { id: true, name: true, email: true }
        }
      }
    });
    res.json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/maintenance/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const request = await prisma.maintenanceRequest.findUnique({
      where: { id },
      include: {
        equipment: true,
        maintenanceTeam: true
      }
    });
    res.json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Kanban Route
app.get('/api/kanban', async (req, res) => {
  try {
    const requests = await prisma.maintenanceRequest.findMany({
      include: {
        equipment: true,
        maintenanceTeam: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const kanban = {
      NEW: requests.filter(r => r.status === 'NEW'),
      IN_PROGRESS: requests.filter(r => r.status === 'IN_PROGRESS'),
      REPAIRED: requests.filter(r => r.status === 'REPAIRED'),
      SCRAP: requests.filter(r => r.status === 'SCRAP')
    };

    res.json(kanban);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Calendar Route
app.get('/api/calendar', async (req, res) => {
  try {
    const requests = await prisma.maintenanceRequest.findMany({
      where: {
        type: 'PREVENTIVE',
        scheduledDate: {
          not: null
        }
      },
      include: {
        equipment: true,
        maintenanceTeam: true
      },
      orderBy: { scheduledDate: 'asc' }
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Maintenance Teams Route
app.get('/api/teams', authenticateToken, async (req, res) => {
  try {
    const teams = await prisma.maintenanceTeam.findMany({
      include: {
        members: {
          select: { id: true, name: true, email: true, role: true }
        }
      }
    });
    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get requests that current user can work on (team-based access)
app.get('/api/maintenance/my-team', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { maintenanceTeam: true }
    });

    if (!user.maintenanceTeam) {
      return res.json([]); // No team assigned
    }

    const requests = await prisma.maintenanceRequest.findMany({
      where: {
        maintenanceTeamId: user.maintenanceTeam.id,
        status: 'NEW' // Only new requests can be picked up
      },
      include: {
        equipment: true,
        maintenanceTeam: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Dashboard Stats
app.get('/api/dashboard', async (req, res) => {
  try {
    const [equipmentCount, openRequests, totalRequests] = await Promise.all([
      prisma.equipment.count(),
      prisma.maintenanceRequest.count({
        where: {
          status: {
            in: ['NEW', 'IN_PROGRESS']
          }
        }
      }),
      prisma.maintenanceRequest.count()
    ]);

    res.json({
      equipmentCount,
      openRequests,
      totalRequests
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reports endpoint
app.get('/api/reports', authenticateToken, async (req, res) => {
  try {
    // Requests by team
    const requestsByTeam = await prisma.maintenanceRequest.groupBy({
      by: ['maintenanceTeamId'],
      _count: {
        id: true
      }
    });

    // Get team names
    const teamsWithCounts = await Promise.all(
      requestsByTeam.map(async (item) => {
        const team = await prisma.maintenanceTeam.findUnique({
          where: { id: item.maintenanceTeamId },
          select: { name: true }
        });
        return {
          name: team?.name || 'Unknown',
          count: item._count.id
        };
      })
    );

    // Requests by equipment category
    const requestsByCategory = await prisma.maintenanceRequest.findMany({
      include: {
        equipment: {
          select: { category: true }
        }
      }
    });

    const categoryGroups = requestsByCategory.reduce((acc, request) => {
      const category = request.equipment.category;
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    const requestsByCategoryArray = Object.entries(categoryGroups).map(([name, count]) => ({
      name,
      count
    }));

    // Requests by status
    const requestsByStatus = await prisma.maintenanceRequest.groupBy({
      by: ['status'],
      _count: {
        id: true
      }
    });

    const requestsByStatusArray = requestsByStatus.map(item => ({
      name: item.status.replace('_', ' '),
      count: item._count.id
    }));

    // Requests by date (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const requestsByDate = await prisma.maintenanceRequest.findMany({
      where: {
        createdAt: {
          gte: thirtyDaysAgo
        }
      },
      select: {
        createdAt: true
      }
    });

    const dateGroups = requestsByDate.reduce((acc, request) => {
      const date = request.createdAt.toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    const requestsByDateArray = Object.entries(dateGroups)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    // Summary stats
    const [totalRequests, completedRequests, pendingRequests] = await Promise.all([
      prisma.maintenanceRequest.count(),
      prisma.maintenanceRequest.count({ where: { status: 'REPAIRED' } }),
      prisma.maintenanceRequest.count({ where: { status: { in: ['NEW', 'IN_PROGRESS'] } } })
    ]);

    const overdueRequests = await prisma.maintenanceRequest.count({
      where: {
        scheduledDate: {
          lt: new Date()
        },
        status: {
          not: 'REPAIRED'
        }
      }
    });

    res.json({
      requestsByTeam: teamsWithCounts,
      requestsByCategory: requestsByCategoryArray,
      requestsByStatus: requestsByStatusArray,
      requestsByDate: requestsByDateArray,
      totalRequests,
      completedRequests,
      pendingRequests,
      overdueRequests
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 GearGuard server running on port ${PORT}`);
});