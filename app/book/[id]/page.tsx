'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { storage, Book, Rental } from '@/lib/storage';
import { updateExpiredRentals, isRentalActive } from '@/lib/rentalHelper';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { UserNav } from '@/components/UserNav';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BookOpen, ArrowLeft, Calendar, DollarSign, Upload } from 'lucide-react';

export default function BookDetailPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const [book, setBook] = useState<Book | null>(null);
  const [showRentDialog, setShowRentDialog] = useState(false);
  const [rentalDays, setRentalDays] = useState(7);
  const [paymentProof, setPaymentProof] = useState('');
  const [activeRental, setActiveRental] = useState<Rental | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (params.id && typeof window !== 'undefined') {
      updateExpiredRentals();
      const allBooks = storage.getBooks();
      const foundBook = allBooks.find((b) => b.id === params.id);
      setBook(foundBook || null);

      if (user) {
        const rentals = storage.getRentals();
        const userRental = rentals.find(
          (r) => r.userId === user.id && r.bookId === params.id && r.status === 'approved'
        );
        setActiveRental(userRental || null);
      }
    }
  }, [params.id, user]);

  const handlePaymentProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentProof(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRentBook = () => {
    if (!user || !book || !paymentProof) return;

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + rentalDays);

    const rental: Rental = {
      id: `rental-${Date.now()}`,
      userId: user.id,
      bookId: book.id,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      status: 'pending',
      paymentProof,
      rentalDays,
      totalPrice: book.price,
      createdAt: new Date().toISOString(),
    };

    storage.addRental(rental);
    setShowRentDialog(false);
    router.push('/my-books');
  };

  const canReadFull = () => {
    if (!activeRental) return false;
    return isRentalActive(activeRental);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user || !book) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.back()}
                className="text-white hover:bg-blue-500"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <BookOpen className="w-8 h-8 text-white" />
              <h1 className="text-2xl font-bold text-white">Detail Buku</h1>
            </div>
            <UserNav />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <Card className="overflow-hidden sticky top-24">
              <div className="aspect-[3/4] bg-gray-100">
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-6 space-y-4">
                <div>
                  <h3 className="font-semibold text-sm text-gray-600 mb-1">Harga Sewa</h3>
                  <p className="text-2xl font-bold text-blue-600">
                    Rp {book.price.toLocaleString('id-ID')}
                  </p>
                  <p className="text-sm text-gray-500">per 7 hari</p>
                </div>
                {canReadFull() ? (
                  <Button className="w-full bg-green-600 hover:bg-green-700">
                    Buku Sudah Disewa
                  </Button>
                ) : (
                  <Button
                    onClick={() => setShowRentDialog(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    Sewa Buku
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-3xl">{book.title}</CardTitle>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <span>Penulis: {book.author}</span>
                  <span>Kategori: {book.category}</span>
                  <span>Tahun: {book.year}</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Sinopsis</h3>
                  <p className="text-gray-700 leading-relaxed">{book.synopsis}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">
                    {canReadFull() ? 'Baca Buku' : 'Preview'}
                  </h3>
                  <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                    <div className="prose max-w-none">
                      <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                        {canReadFull() ? book.content : book.preview}
                      </p>
                    </div>
                    {!canReadFull() && (
                      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded text-center">
                        <p className="text-blue-800 font-medium">
                          Sewa buku ini untuk membaca konten lengkap
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={showRentDialog} onOpenChange={setShowRentDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Sewa Buku</DialogTitle>
            <DialogDescription>
              Lengkapi informasi untuk menyewa buku ini
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Judul Buku</Label>
              <p className="font-medium">{book.title}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="days">Durasi Sewa (Hari)</Label>
              <Input
                id="days"
                type="number"
                min="1"
                value={rentalDays}
                onChange={(e) => setRentalDays(parseInt(e.target.value) || 7)}
              />
            </div>

            <div>
              <Label>Total Harga</Label>
              <p className="text-2xl font-bold text-blue-600">
                Rp {book.price.toLocaleString('id-ID')}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment">Upload Bukti Pembayaran</Label>
              <div className="space-y-2">
                {paymentProof && (
                  <img
                    src={paymentProof}
                    alt="Bukti Pembayaran"
                    className="w-full h-48 object-cover rounded border"
                  />
                )}
                <label
                  htmlFor="payment"
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer transition-colors border-2 border-dashed border-gray-300"
                >
                  <Upload className="w-5 h-5" />
                  <span>
                    {paymentProof ? 'Ganti Bukti Pembayaran' : 'Upload Bukti Pembayaran'}
                  </span>
                  <input
                    id="payment"
                    type="file"
                    accept="image/*"
                    onChange={handlePaymentProofUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <Button
              onClick={handleRentBook}
              disabled={!paymentProof}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Konfirmasi Sewa
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
