const permissions = require('../../../src/config/permissions');
const PERMISSIONS = typeof permissions === 'object' && permissions.CAN_VIEW_USERS ? permissions : permissions.PERMISSIONS || permissions;

describe('Permissions Configuration', () => {
  describe('PERMISSIONS object', () => {
    it('should be defined', () => {
      expect(PERMISSIONS).toBeDefined();
      expect(typeof PERMISSIONS).toBe('object');
    });

    it('should contain user permissions', () => {
      expect(PERMISSIONS.CAN_VIEW_USERS).toBe('CAN_VIEW_USERS');
      expect(PERMISSIONS.CAN_CREATE_USERS).toBe('CAN_CREATE_USERS');
      expect(PERMISSIONS.CAN_UPDATE_USERS).toBe('CAN_UPDATE_USERS');
      expect(PERMISSIONS.CAN_DELETE_USERS).toBe('CAN_DELETE_USERS');
    });

    it('should contain parking cell permissions', () => {
      expect(PERMISSIONS.CAN_VIEW_PARKING_CELLS).toBe('CAN_VIEW_PARKING_CELLS');
      expect(PERMISSIONS.CAN_CREATE_PARKING_CELLS).toBe('CAN_CREATE_PARKING_CELLS');
      expect(PERMISSIONS.CAN_UPDATE_PARKING_CELLS).toBe('CAN_UPDATE_PARKING_CELLS');
    });

    it('should contain reservation permissions', () => {
      expect(PERMISSIONS.CAN_VIEW_RESERVATIONS).toBe('CAN_VIEW_RESERVATIONS');
      expect(PERMISSIONS.CAN_CREATE_RESERVATION).toBe('CAN_CREATE_RESERVATION');
      expect(PERMISSIONS.CAN_CANCEL_RESERVATION).toBe('CAN_CANCEL_RESERVATION');
    });

    it('should contain analytics permissions', () => {
      expect(PERMISSIONS.CAN_VIEW_ANALYTICS).toBe('CAN_VIEW_ANALYTICS');
      expect(PERMISSIONS.CAN_VIEW_REPORTS).toBe('CAN_VIEW_REPORTS');
      expect(PERMISSIONS.CAN_EXPORT_REPORTS).toBe('CAN_EXPORT_REPORTS');
    });

    it('should contain device permissions', () => {
      expect(PERMISSIONS.CAN_VIEW_DEVICES).toBe('CAN_VIEW_DEVICES');
      expect(PERMISSIONS.CAN_CREATE_DEVICES).toBe('CAN_CREATE_DEVICES');
      expect(PERMISSIONS.CAN_UPDATE_DEVICES).toBe('CAN_UPDATE_DEVICES');
    });

    it('should contain layout permissions', () => {
      expect(PERMISSIONS.CAN_VIEW_LAYOUT).toBe('CAN_VIEW_LAYOUT');
      expect(PERMISSIONS.CAN_CREATE_LAYOUT).toBe('CAN_CREATE_LAYOUT');
      expect(PERMISSIONS.CAN_UPDATE_LAYOUT).toBe('CAN_UPDATE_LAYOUT');
    });

    it('should contain audit permissions', () => {
      expect(PERMISSIONS.CAN_VIEW_AUDIT_LOG).toBe('CAN_VIEW_AUDIT_LOG');
      expect(PERMISSIONS.CAN_VIEW_ALL_AUDIT_LOG).toBe('CAN_VIEW_ALL_AUDIT_LOG');
      expect(PERMISSIONS.CAN_EXPORT_AUDIT_LOG).toBe('CAN_EXPORT_AUDIT_LOG');
    });

    it('should contain alert permissions', () => {
      expect(PERMISSIONS.CAN_VIEW_ALERTS).toBe('CAN_VIEW_ALERTS');
      expect(PERMISSIONS.CAN_CREATE_ALERTS).toBe('CAN_CREATE_ALERTS');
      expect(PERMISSIONS.CAN_UPDATE_ALERTS).toBe('CAN_UPDATE_ALERTS');
    });

    it('should have all permission values matching their keys', () => {
      const permissionKeys = Object.keys(PERMISSIONS);
      
      permissionKeys.forEach(key => {
        expect(PERMISSIONS[key]).toBe(key);
      });
    });

    it('should not have duplicate permission values', () => {
      const permissionValues = Object.values(PERMISSIONS);
      const uniqueValues = new Set(permissionValues);
      
      expect(uniqueValues.size).toBe(permissionValues.length);
    });

    it('should have permissions in uppercase snake_case format', () => {
      const permissionKeys = Object.keys(PERMISSIONS);
      
      permissionKeys.forEach(key => {
        expect(key).toMatch(/^[A-Z_]+$/);
      });
    });

    it('should contain a reasonable number of permissions', () => {
      const permissionCount = Object.keys(PERMISSIONS).length;
      
      expect(permissionCount).toBeGreaterThan(50);
      expect(permissionCount).toBeLessThan(200);
    });
  });
});

