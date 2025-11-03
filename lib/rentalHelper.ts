import { storage, Rental } from './storage';

export function updateExpiredRentals() {
  if (typeof window === 'undefined') return;

  const rentals = storage.getRentals();
  const now = new Date();

  rentals.forEach((rental) => {
    if (rental.status === 'approved') {
      const endDate = new Date(rental.endDate);
      if (now > endDate) {
        storage.updateRental(rental.id, { status: 'completed' });
      }
    }
  });
}

export function isRentalActive(rental: Rental): boolean {
  if (rental.status !== 'approved') return false;
  const now = new Date();
  const endDate = new Date(rental.endDate);
  return now <= endDate;
}
