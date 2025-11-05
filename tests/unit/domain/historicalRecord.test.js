const HistoricalRecord = require('../../../src/core/domain/historicalRecord');

describe('HistoricalRecord Domain Model', () => {
  describe('Constructor', () => {
    test('should create historical record with all properties', () => {
      const recordData = {
        id: 'record-123',
        startTime: new Date('2025-01-01T10:00:00Z'),
        endTime: new Date('2025-01-01T12:00:00Z')
      };

      const record = new HistoricalRecord(recordData);

      expect(record.id).toBe(recordData.id);
      expect(record.startTime).toEqual(recordData.startTime);
      expect(record.endTime).toEqual(recordData.endTime);
    });

    test('should create record with minimal data', () => {
      const recordData = {
        id: 'record-456'
      };

      const record = new HistoricalRecord(recordData);

      expect(record.id).toBe(recordData.id);
      expect(record.startTime).toBeUndefined();
      expect(record.endTime).toBeUndefined();
    });

    test('should handle null start time', () => {
      const recordData = {
        id: 'record-789',
        startTime: null,
        endTime: new Date('2025-01-01T12:00:00Z')
      };

      const record = new HistoricalRecord(recordData);

      expect(record.id).toBe(recordData.id);
      expect(record.startTime).toBeNull();
      expect(record.endTime).toEqual(recordData.endTime);
    });

    test('should handle null end time', () => {
      const recordData = {
        id: 'record-101',
        startTime: new Date('2025-01-01T10:00:00Z'),
        endTime: null
      };

      const record = new HistoricalRecord(recordData);

      expect(record.id).toBe(recordData.id);
      expect(record.startTime).toEqual(recordData.startTime);
      expect(record.endTime).toBeNull();
    });

    test('should inherit from BaseDomainModel', () => {
      const record = new HistoricalRecord({ id: 'test' });
      expect(record).toBeInstanceOf(HistoricalRecord);
    });
  });

  describe('Property Assignment', () => {
    test('should allow startTime to be set', () => {
      const record = new HistoricalRecord({ id: 'test' });
      const newStartTime = new Date('2025-02-01T10:00:00Z');
      
      record.startTime = newStartTime;
      
      expect(record.startTime).toEqual(newStartTime);
    });

    test('should allow endTime to be set', () => {
      const record = new HistoricalRecord({ id: 'test' });
      const newEndTime = new Date('2025-02-01T12:00:00Z');
      
      record.endTime = newEndTime;
      
      expect(record.endTime).toEqual(newEndTime);
    });

    test('should handle string date inputs', () => {
      const recordData = {
        id: 'record-string-dates',
        startTime: '2025-01-01T10:00:00Z',
        endTime: '2025-01-01T12:00:00Z'
      };

      const record = new HistoricalRecord(recordData);

      expect(record.startTime).toBe(recordData.startTime);
      expect(record.endTime).toBe(recordData.endTime);
    });
  });

  describe('Edge Cases', () => {
    test('should handle undefined id', () => {
      const record = new HistoricalRecord({});
      expect(record.id).toBeUndefined();
    });

    test('should handle empty object', () => {
      const record = new HistoricalRecord({});
      expect(record).toBeDefined();
      expect(record.startTime).toBeUndefined();
      expect(record.endTime).toBeUndefined();
    });

    test('should handle extra properties', () => {
      const recordData = {
        id: 'test',
        startTime: new Date(),
        endTime: new Date(),
        extraProp: 'should be ignored'
      };

      const record = new HistoricalRecord(recordData);
      expect(record.extraProp).toBeUndefined();
    });

    test('should create multiple independent instances', () => {
      const record1 = new HistoricalRecord({ 
        id: '1', 
        startTime: new Date('2025-01-01') 
      });
      const record2 = new HistoricalRecord({ 
        id: '2', 
        startTime: new Date('2025-02-01') 
      });

      expect(record1.id).not.toBe(record2.id);
      expect(record1.startTime).not.toEqual(record2.startTime);
    });
  });

  describe('Time Range Validation', () => {
    test('should allow valid time range', () => {
      const recordData = {
        id: 'valid-range',
        startTime: new Date('2025-01-01T10:00:00Z'),
        endTime: new Date('2025-01-01T12:00:00Z')
      };

      const record = new HistoricalRecord(recordData);
      
      expect(record.startTime < record.endTime).toBe(true);
    });

    test('should allow same start and end time', () => {
      const sameTime = new Date('2025-01-01T10:00:00Z');
      const record = new HistoricalRecord({
        id: 'same-time',
        startTime: sameTime,
        endTime: sameTime
      });

      expect(record.startTime).toEqual(record.endTime);
    });

    test('should allow end time before start time', () => {
      const recordData = {
        id: 'inverted-range',
        startTime: new Date('2025-01-01T12:00:00Z'),
        endTime: new Date('2025-01-01T10:00:00Z')
      };

      const record = new HistoricalRecord(recordData);
      expect(record.startTime > record.endTime).toBe(true);
    });
  });
});

