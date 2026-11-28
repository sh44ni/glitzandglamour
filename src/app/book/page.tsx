import BookingClient from './BookingClient';

export type { Service } from './BookingClient';

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; booked?: string }>;
}) {
  const { service, booked } = await searchParams;
  return <BookingClient preSelectedService={service || ''} preBooked={booked === '1'} />;
}
