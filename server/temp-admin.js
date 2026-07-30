const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

mongoose.connect('mongodb://localhost:27017/pathai').then(async () => {
  const db = mongoose.connection.db;
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await db.collection('users').updateOne(
    { email: 'admin@pathai.com' },
    { $set: { password: hashedPassword } }
  );
  console.log('Password reset to admin123');
  process.exit(0);
});
