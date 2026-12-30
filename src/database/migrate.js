const { sequelize } = require('../models');

async function migrate() {
  try {
    console.log('Starting database migration...');
    
    // Connect to database
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    // Sync all models
    await sequelize.sync({ force: false, alter: true });
    console.log('Database schema synchronized successfully.');
    
    // Create indexes for better performance
    await createIndexes();
    console.log('Database indexes created successfully.');
    
    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

async function createIndexes() {
  const queryInterface = sequelize.getQueryInterface();
  
  // Performance indexes
  const indexes = [
    // Reservation indexes
    { table: 'reservations', name: 'idx_reservations_dates', fields: ['checkInDate', 'checkOutDate'] },
    { table: 'reservations', name: 'idx_reservations_status_guest', fields: ['status', 'guestId'] },
    { table: 'reservations', name: 'idx_reservations_room_status', fields: ['roomId', 'status'] },
    
    // Room indexes
    { table: 'rooms', name: 'idx_rooms_status_type', fields: ['status', 'roomType'] },
    { table: 'rooms', name: 'idx_rooms_floor_status', fields: ['floor', 'status'] },
    
    // Guest indexes
    { table: 'guests', name: 'idx_guests_name', fields: ['lastName', 'firstName'] },
    { table: 'guests', name: 'idx_guests_type_revenue', fields: ['guestType', 'totalRevenue'] },
    
    // Billing indexes
    { table: 'billing', name: 'idx_billing_status_date', fields: ['status', 'issueDate'] },
    { table: 'billing', name: 'idx_billing_guest_status', fields: ['guestId', 'status'] },
    
    // Housekeeping indexes
    { table: 'housekeeping', name: 'idx_housekeeping_room_status', fields: ['roomId', 'status'] },
    { table: 'housekeeping', name: 'idx_housekeeping_assignee_date', fields: ['assignedTo', 'scheduledDate'] },
    
    // Rate indexes
    { table: 'rates', name: 'idx_rates_dates_type', fields: ['effectiveDate', 'expiryDate', 'rateType'] },
    { table: 'rates', name: 'idx_rates_room_active', fields: ['roomType', 'isActive'] }
  ];
  
  for (const index of indexes) {
    try {
      await queryInterface.addIndex(index.table, index.fields, {
        name: index.name,
        unique: index.unique || false
      });
    } catch (error) {
      // Ignore duplicate index errors
      if (!error.message.includes('already exists')) {
        console.warn(`Warning: Could not create index ${index.name}:`, error.message);
      }
    }
  }
}

// Run migration if called directly
if (require.main === module) {
  migrate();
}

module.exports = { migrate, createIndexes };