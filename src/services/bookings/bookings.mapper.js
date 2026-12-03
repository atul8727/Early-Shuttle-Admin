import { format } from 'date-fns';

const numberOrNull = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export function formatBookingDate(value, pattern = 'dd/MMM/yyyy') {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  return format(parsed, pattern);
}

export function formatBookingDateParts(value, datePattern = 'dd/MM/yyyy', timePattern = 'HH:mm:ss') {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return {
    date: format(parsed, datePattern),
    time: format(parsed, timePattern),
  };
}

export function normalizeBooking(raw = {}) {
  const passenger = raw.passenger ?? {};
  const schedule = raw.schedule ?? {};
  const route = schedule.route ?? {};
  const vehicle = schedule.vehicle ?? {};
  const pickup = raw.pickup_stop ?? raw.pickupStop ?? {};
  const drop = raw.drop_stop ?? raw.dropStop ?? {};
  const payment = raw.payment_details ?? {};
  const passDetails = raw.pass_details ?? {};

  const amount =
    payment.amount !== undefined && payment.amount !== null && payment.amount !== ''
      ? numberOrNull(payment.amount)
      : numberOrNull(raw.fare_amount);

  return {
    id: raw.id ?? '',
    bookingId: raw.booking_id ? String(raw.booking_id) : 'N/A',
    bookingMode: raw.booking_mode ?? '',
    status: raw.status ?? 'N/A',
    userRideStatus: raw.user_ride_status ?? 'N/A',
    rideOtp: raw.ride_otp ?? '',
    bookedAt: raw.booked_at ?? null,
    rideDate: raw.ride_date ?? null,
    startedAt: raw.started_at ?? null,
    arrivedAt: raw.arrived_at ?? null,
    fareAmount: numberOrNull(raw.fare_amount),
    rescheduledCount: Number(raw.rescheduled_count) || 0,
    cancelledCount: Number(raw.cancelled_count) || 0,
    passenger: {
      id: passenger.id ?? '',
      name: passenger.name ?? '',
      email: passenger.email ?? '',
      phoneNumber: passenger.phone_number ?? '',
    },
    pickupStop: {
      id: pickup.id ?? '',
      name: pickup.name ?? '',
      estimatedArrivalTime: pickup.estimated_arrival_time ?? '',
    },
    dropStop: {
      id: drop.id ?? '',
      name: drop.name ?? '',
      estimatedArrivalTime: drop.estimated_arrival_time ?? '',
    },
    route: {
      id: route.id ?? '',
      name: route.name ?? '',
      routeCode: route.route_code ?? null,
      startLocation: route.start_location ?? '',
      lastLocation: route.last_location ?? '',
    },
    vehicle: {
      id: vehicle.id ?? '',
      vehicleNumber: vehicle.vehicle_number ?? '',
      vehicleModel: vehicle.vehicle_model ?? '',
    },
    payment: {
      amount,
      paymentMethod: payment.payment_method || raw.booking_mode || 'N/A',
      orderId: payment.order_id !== undefined && payment.order_id !== null ? String(payment.order_id) : '',
      status: payment.status ?? '',
      userPassNumber: passDetails?.user_pass_number ?? '',
    },
  };
}

export function normalizeBookingsList(response) {
  const data = response?.data ?? {};
  return {
    rides: Array.isArray(data.rides) ? data.rides.map(normalizeBooking) : [],
    pagination: data.pagination ?? { current_page: 1, total_pages: 1, total_items: 0 },
  };
}

export function normalizePaymentHistory(raw = {}) {
  const user = raw.user ?? {};
  const userPass = raw.userPass ?? null;
  const currency = raw.currency || 'INR';

  return {
    id: raw.id ?? '',
    orderId: raw.order_id !== undefined && raw.order_id !== null ? String(raw.order_id) : 'N/A',
    status: raw.status ?? 'N/A',
    currency,
    amount: numberOrNull(raw.amount),
    amountRaw: raw.amount !== undefined && raw.amount !== null ? String(raw.amount) : null,
    netAmount: numberOrNull(raw.net_amount),
    netAmountRaw:
      raw.net_amount !== undefined && raw.net_amount !== null && raw.net_amount !== ''
        ? String(raw.net_amount)
        : null,
    gatewayFee: numberOrNull(raw.gateway_fee),
    gatewayFeeRaw:
      raw.gateway_fee !== undefined && raw.gateway_fee !== null && raw.gateway_fee !== ''
        ? String(raw.gateway_fee)
        : null,
    paymentMethod: raw.payment_method ?? '',
    paymentGateway: raw.payment_gateway || raw.payment_method || 'N/A',
    paymentType: raw.payment_type ?? '',
    initiatedAt: raw.initiated_at ?? null,
    completedAt: raw.completed_at ?? null,
    user: {
      id: user.id ?? '',
      name: user.name ?? '',
      email: user.email ?? '',
      phoneNumber: user.phone_number ?? '',
    },
    passName: userPass?.pass?.name ?? '',
  };
}

export function normalizePaymentHistoryList(response) {
  const data = response?.data ?? {};
  return {
    paymentHistories: Array.isArray(data.payment_histories)
      ? data.payment_histories.map(normalizePaymentHistory)
      : [],
    pagination: data.pagination ?? { current_page: 1, total_pages: 1, total_items: 0 },
  };
}
