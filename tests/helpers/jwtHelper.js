const jwt = require('jsonwebtoken');

const generateTestToken = (payload = {}) => {
  const defaultPayload = {
    id: 'test-user-id-123',
    username: 'testuser',
    email: 'testuser@test.com',
    role: 'ADMIN',
    permissions: [
      'CAN_VIEW_USERS', 
      'CAN_CREATE_USERS', 
      'CAN_UPDATE_USERS', 
      'CAN_DELETE_USERS',
      'CAN_VIEW_PARKING_CELLS',
      'CAN_UPDATE_PARKING_CELLS',
      'CAN_VIEW_DASHBOARD',
      'CAN_VIEW_RECOMMENDATIONS'
    ],
    customPermissions: [],
    deniedPermissions: []
  };
  
  const finalPayload = { ...defaultPayload, ...payload };
  
  const secret = process.env.JWT_SECRET || 'dev-secret';
  
  return jwt.sign(finalPayload, secret, { expiresIn: '1h' });
};

module.exports = {
  generateTestToken
};
