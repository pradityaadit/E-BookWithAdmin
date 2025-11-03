'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { storage, Rental, Book, User } from '@/lib/storage';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Eye, CheckCircle, XCircle, Trash2, ZoomIn } from 'lucide-react';

type RentalWithDetails = Rental & {
  book: Book;
  user: User;
};

export default function AdminRentalsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [rentals, setRentals] = useState<RentalWithDetails[]>([]);
  const [selectedRental, setSelectedRental] = useState<RentalWithDetails | null>(null);
  const [showProofDialog, setShowProofDialog] = useState(false);
  const [selectedProof, setSelectedProof] = useState('');

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'admin')) {
      router.push('/admin/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    loadRentals();
  }, []);

  const loadRentals = () => {
    if (typeof window !== 'undefined') {
      const allRentals = storage.getRentals();
      const books = storage.getBooks();
      const users = storage.getUsers();

      const rentalsWithDetails = allRentals
        .map((rental) => {
          const book = books.find((b) => b.id === rental.bookId);
          const rentalUser = users.find((u) => u.id === rental.userId);
          if (!book || !rentalUser) return null;
          return { ...rental, book, user: rentalUser };
        })
        .filter((r) => r !== null) as RentalWithDetails[];

      setRentals(rentalsWithDetails.reverse());
    }
  };

  const handleApprove = (rentalId: string) => {
    storage.updateRental(rentalId, { status: 'approved' });
    loadRentals();
  };

  const handleReject = (rentalId: string) => {
    storage.updateRental(rentalId, { status: 'rejected' });
    loadRentals();
  };

  const handleDelete = (rentalId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data sewa ini?')) {
      storage.deleteRental(rentalId);
      loadRentals();
    }
  };

  const showPaymentProof = (proof: string) => {
    setSelectedProof(proof);
    setShowProofDialog(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-500">Menunggu Validasi</Badge>;
      case 'approved':
        return <Badge className="bg-green-500">Disetujui</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Ditolak</Badge>;
      case 'completed':
        return <Badge className="bg-gray-500">Selesai</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (isLoading || !user || user.role !== 'admin') return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />

      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Kelola Sewa</h1>
            <p className="text-gray-600">Validasi dan kelola permintaan sewa buku</p>
          </div>

          {rentals.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <p className="text-gray-500 text-lg">Belum ada data sewa</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {rentals.map((rental, index) => (
                <motion.div
                  key={rental.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="grid md:grid-cols-[200px,1fr,auto] gap-6">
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

                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium">User:</span> {rental.user.name} (
                              {rental.user.email})
                            </div>
                            <div>
                              <span className="font-medium">Tanggal Sewa:</span>{' '}
                              {format(new Date(rental.startDate), 'dd MMM yyyy')} -{' '}
                              {format(new Date(rental.endDate), 'dd MMM yyyy')}
                            </div>
                            <div>
                              <span className="font-medium">Durasi:</span> {rental.rentalDays} hari
                            </div>
                            <div>
                              <span className="font-medium">Total:</span> Rp{' '}
                              {rental.totalPrice.toLocaleString('id-ID')}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">Status:</span>
                              {getStatusBadge(rental.status)}
                            </div>
                          </div>

                          {rental.paymentProof && (
                            <Button
                              onClick={() => showPaymentProof(rental.paymentProof!)}
                              size="sm"
                              variant="outline"
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              Lihat Bukti Pembayaran
                            </Button>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          {rental.status === 'pending' && (
                            <>
                              <Button
                                onClick={() => handleApprove(rental.id)}
                                className="bg-green-600 hover:bg-green-700"
                                size="sm"
                              >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Setujui
                              </Button>
                              <Button
                                onClick={() => handleReject(rental.id)}
                                variant="destructive"
                                size="sm"
                              >
                                <XCircle className="w-4 h-4 mr-2" />
                                Tolak
                              </Button>
                            </>
                          )}
                          <Button
                            onClick={() => handleDelete(rental.id)}
                            variant="outline"
                            size="sm"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Hapus
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={showProofDialog} onOpenChange={setShowProofDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Bukti Pembayaran</DialogTitle>
          </DialogHeader>
          <div className="relative group">
            <img
              src={selectedProof}
              alt="Bukti Pembayaran"
              className="w-full h-auto rounded border cursor-pointer"
              onClick={() => window.open(selectedProof, '_blank')}
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
              <ZoomIn className="w-12 h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
          <p className="text-sm text-gray-600 text-center">
            Klik gambar untuk melihat ukuran penuh
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
