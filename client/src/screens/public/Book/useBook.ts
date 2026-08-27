import { useState } from 'react';
import type { FormEvent } from 'react';
import { api, messageOf, statusOf } from '../../../api/index.ts';
import type { BookingView, PartySize, RoomSummary } from '../../../types.ts';

type BookStep = 'dates' | 'rooms' | 'confirm' | 'done';

export function useBook() {
  const [step, setStep] = useState<BookStep>('dates');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState<PartySize>(2);
  const [availableRooms, setAvailableRooms] = useState<RoomSummary[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<RoomSummary | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [confirmation, setConfirmation] = useState<BookingView | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadAvailability(): Promise<void> {
    const { rooms } = await api.availability({ checkIn, checkOut, guests });
    setAvailableRooms(rooms);
  }

  async function searchRooms(event: FormEvent): Promise<void> {
    event.preventDefault();
    setError('');
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setError('Please choose a valid date range (check-out after check-in).');
      return;
    }
    setBusy(true);
    try {
      await loadAvailability();
      setStep('rooms');
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  function chooseRoom(room: RoomSummary): void {
    setSelectedRoom(room);
    setStep('confirm');
  }

  async function confirmBooking(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!selectedRoom) return;
    setError('');
    setBusy(true);
    try {
      const booking = await api.createBooking({
        roomId: selectedRoom.id,
        checkIn,
        checkOut,
        guests,
        guestName,
        guestEmail,
      });
      setConfirmation(booking);
      setStep('done');
    } catch (err) {
      setError(messageOf(err));
      if (statusOf(err) === 409) {
        await loadAvailability();
        setStep('rooms');
      }
    } finally {
      setBusy(false);
    }
  }

  return {
    step,
    checkIn,
    checkOut,
    guests,
    availableRooms,
    selectedRoom,
    guestName,
    guestEmail,
    confirmation,
    error,
    busy,
    setCheckIn,
    setCheckOut,
    setGuests,
    setGuestName,
    setGuestEmail,
    chooseRoom,
    searchRooms,
    confirmBooking,
  };
}
