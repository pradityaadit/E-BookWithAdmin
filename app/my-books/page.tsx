'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { storage, Rental, Book } from '@/lib/storage';
import { updateExpiredRentals } from '@/lib/rentalHelper';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UserNav } from '@/components/UserNav';
import { BookOpen, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function MyBooksPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [rentals, setRentals] = useState<(Rental & { book: Book })[]>([]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && typeof window !== 'undefined') {
      updateExpiredRentals();
      const allRentals = storage.getRentals();
      const userRentals = allRentals.filter((r) => r.userId === user.id);
      const books = storage.getBooks();

      const rentalsWithBooks = userRentals.map((rental) => {
        const book = books.find((b) => b.id === rental.bookId);
        return { ...rental, book: book! };
      }).filter((r) => r.book);

      setRentals(rentalsWithBooks.reverse());
    }
  }, [user]);

  const getStatusBadge = (status: string, endDate: string) => {
    const now = new Date();
    const end = new Date(endDate);

    if (status === 'approved' && now > end) {
      return <Badge variant="default" className="bg-gray-500">Selesai</Badge>;
    }

    switch (status) {
      case 'pending':
        return <Badge variant="default" className="bg-yellow-500">Menunggu Validasi</Badge>;
      case 'approved':
        return <Badge variant="default" className="bg-green-500">Disetujui</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Ditolak</Badge>;
      case 'completed':
        return <Badge variant="default" className="bg-gray-500">Selesai</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const canRead = (rental: Rental) => {
    if (rental.status !== 'approved') return false;
    const now = new Date();
    const end = new Date(rental.endDate);
    return now <= end;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-white" />
              <h1 className="text-2xl font-bold text-white">Buku Saya</h1>
            </div>
            <UserNav />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Daftar Sewa Buku</h2>
          <p className="text-gray-600">
            Kelola dan akses buku yang sudah Anda sewa
          </p>
        </div>

        {rentals.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-4">
                Anda belum menyewa buku apapun
              </p>
              <Button onClick={() => router.push('/library')} className="bg-blue-600 hover:bg-blue-700">
                Jelajahi Buku
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {rentals.map((rental) => (
              <Card key={rental.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="grid md:grid-cols-[200px,1fr,auto] gap-4 p-4">
                  <div className="aspect-[3/4] bg-gray-100 rounded overflow-hidden">
                    <img
                      src={rental.book.coverImage}
                      alt={rental.book.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h3 className="text-xl font-bold mb-1">{rental.book.title}</h3>
                      <p className="text-gray-600">{rental.book.author}</p>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span>Mulai: {format(new Date(rental.startDate), 'dd MMM yyyy')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span>Berakhir: {format(new Date(rental.endDate), 'dd MMM yyyy')}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Status:</span>
                      {getStatusBadge(rental.status, rental.endDate)}
                    </div>

                    <div className="text-sm text-gray-700">
                      <span className="font-medium">Total:</span> Rp {rental.totalPrice.toLocaleString('id-ID')}
                    </div>
                  </div>

                  <div className="flex flex-col justify-center gap-2">
                    {canRead(rental) && (
                      <Button
                        onClick={() => router.push(`/book/${rental.bookId}`)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Baca Buku
                      </Button>
                    )}
                    {rental.status === 'pending' && (
                      <p className="text-sm text-gray-600 text-center">
                        Menunggu validasi admin
                      </p>
                    )}
                    {rental.status === 'rejected' && (
                      <p className="text-sm text-red-600 text-center">
                        Sewa ditolak oleh admin
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
