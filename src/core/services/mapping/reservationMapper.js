class ReservationMapper {
  static toDomain(reservationData) {
    // Manejar cellId que puede ser string o objeto poblado
    const cell = reservationData.cellId;
    const cellIdValue = cell?._id?.toString() || cell?.toString() || cell;
    const cellData = typeof cell === 'object' && cell !== null && !cell._bsontype
      ? {
          _id: cell._id,
          idStatic: cell.idStatic,
          location: cell.location,
          status: cell.status
        }
      : null;

    return {
      id: reservationData._id?.toString(),
      _id: reservationData._id?.toString(), // Para compatibilidad
      userId: reservationData.userId,
      userName: reservationData.userName,
      userEmail: reservationData.userEmail,
      userPhone: reservationData.userPhone,
      cellId: cellIdValue,
      cell: cellData, // Datos completos de la celda
      cellLocation: reservationData.cellLocation,
      startTime: reservationData.startTime,
      endTime: reservationData.endTime,
      status: reservationData.status,
      priority: reservationData.priority,
      notes: reservationData.notes,
      createdBy: reservationData.createdBy,
      createdAt: reservationData.createdDate,
      updatedAt: reservationData.lastModifiedDate
    };
  }

  static toClient(reservationData) {
    // Manejar cellId que puede ser string o objeto poblado
    const cell = reservationData.cellId;
    const cellIdValue = cell?._id?.toString() || cell?.toString() || cell;
    const cellData = typeof cell === 'object' && cell !== null && !cell._bsontype
      ? {
          _id: cell._id,
          idStatic: cell.idStatic,
          location: cell.location,
          status: cell.status
        }
      : null;

    return {
      id: reservationData._id?.toString(),
      _id: reservationData._id?.toString(),
      userId: reservationData.userId,
      userName: reservationData.userName,
      userEmail: reservationData.userEmail,
      userPhone: reservationData.userPhone,
      cellId: cellIdValue,
      cell: cellData, // Datos completos de la celda
      cellLocation: reservationData.cellLocation,
      startTime: reservationData.startTime?.toISOString(),
      endTime: reservationData.endTime?.toISOString(),
      status: reservationData.status,
      priority: reservationData.priority,
      notes: reservationData.notes,
      createdBy: reservationData.createdBy,
      createdAt: reservationData.createdDate?.toISOString(),
      updatedAt: reservationData.lastModifiedDate?.toISOString()
    };
  }

  static toDatabase(reservationData) {
    return {
      userId: reservationData.userId,
      userName: reservationData.userName,
      userEmail: reservationData.userEmail,
      userPhone: reservationData.userPhone,
      cellId: reservationData.cellId,
      cellLocation: reservationData.cellLocation,
      startTime: new Date(reservationData.startTime),
      endTime: new Date(reservationData.endTime),
      status: reservationData.status || 'activa',
      priority: reservationData.priority || 'media',
      notes: reservationData.notes,
      createdBy: reservationData.createdBy,
      lastModifiedBy: reservationData.lastModifiedBy || reservationData.createdBy
    };
  }

  static toUpdateData(reservationData) {
    const updateData = {};
    
    if (reservationData.startTime) {
      updateData.startTime = new Date(reservationData.startTime);
    }
    if (reservationData.endTime) {
      updateData.endTime = new Date(reservationData.endTime);
    }
    if (reservationData.status) {
      updateData.status = reservationData.status;
    }
    if (reservationData.priority) {
      updateData.priority = reservationData.priority;
    }
    if (reservationData.notes !== undefined) {
      updateData.notes = reservationData.notes;
    }
    
    updateData.lastModifiedBy = reservationData.lastModifiedBy;
    updateData.lastModifiedDate = new Date();
    
    return updateData;
  }
}

module.exports = ReservationMapper;
