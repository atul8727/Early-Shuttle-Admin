const numberOrNull = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export function normalizeVehicle(raw = {}) {
  return {
    id: raw.id ?? '',
    vehicleNumber: raw.vehicle_number ?? '',
    vehicleModel: raw.vehicle_model ?? '',
    seatingCapacity: numberOrNull(raw.seating_capacity),
    chassisNumber: raw.chassis_number ?? '',
    registrationDate: raw.registration_date ?? null,
    createdDate: raw.created_date ?? raw.createdAt ?? raw.created_at ?? null,
    ownerName: raw.owner_name ?? '',
    phoneNumber: raw.phone_number ?? '',
    ownerAddress: raw.owner_address ?? '',
    isActive: Boolean(raw.is_active),
    createdAt: raw.createdAt ?? raw.created_at ?? null,
    updatedAt: raw.updatedAt ?? raw.updated_at ?? null,
  };
}

export function normalizeVehicleList(response) {
  const data = response?.data ?? {};
  return {
    vehicles: Array.isArray(data.vehicles) ? data.vehicles.map(normalizeVehicle) : [],
    pagination: data.pagination ?? { current_page: 1, total_pages: 1, total_items: 0 },
  };
}

export function normalizeDriver(raw = {}) {
  return {
    id: raw.id ?? '',
    fullName: raw.full_name ?? '',
    phoneNumber: raw.phone_number ?? '',
    licenseNumber: raw.license_number ?? '',
    aadhaarNumber: raw.aadhaar_number ?? '',
    panNumber: raw.pan_number ?? '',
    pin: raw.pin ?? '',
    experience: numberOrNull(raw.experience),
    address: raw.address ?? '',
    rating: numberOrNull(raw.rating),
    totalTrips: Number(raw.total_trips) || 0,
    isActive: Boolean(raw.is_active),
    isOnline: Boolean(raw.is_online),
    lastActiveAt: raw.last_active_at ?? null,
    createdAt: raw.createdAt ?? raw.created_at ?? null,
    updatedAt: raw.updatedAt ?? raw.updated_at ?? null,
  };
}

export function normalizeDriverList(response) {
  const data = response?.data ?? {};
  return {
    drivers: Array.isArray(data.drivers) ? data.drivers.map(normalizeDriver) : [],
    pagination: data.pagination ?? { current_page: 1, total_pages: 1, total_items: 0 },
  };
}

export function normalizeVehicleDetail(response) {
  return normalizeVehicle(response?.data ?? response ?? {});
}

export function normalizeDriverDetail(response) {
  return normalizeDriver(response?.data ?? response ?? {});
}
