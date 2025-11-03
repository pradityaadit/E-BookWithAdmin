'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { storage } from '@/lib/storage';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { BookOpen, Users, FileText, CheckCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    totalRentals: 0,
    activeRentals: 0,
  });

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'admin')) {
      router.push('/admin/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const books = storage.getBooks();
      const users = storage.getUsers().filter((u) => u.role === 'user');
      const rentals = storage.getRentals();
      const active = rentals.filter((r) => {
        if (r.status !== 'approved') return false;
        const now = new Date();
        const end = new Date(r.endDate);
        return now <= end;
      });

      setStats({
        totalBooks: books.length,
        totalUsers: users.length,
        totalRentals: rentals.length,
        activeRentals: active.length,
      });
    }
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') return null;

  const cards = [
    {
      title: 'Total Buku',
      value: stats.totalBooks,
      icon: BookOpen,
      color: 'from-blue-500 to-blue-600',
      delay: 0,
    },
    {
      title: 'Total User',
      value: stats.totalUsers,
      icon: Users,
      color: 'from-green-500 to-green-600',
      delay: 0.1,
    },
    {
      title: 'Total Sewa',
      value: stats.totalRentals,
      icon: FileText,
      color: 'from-purple-500 to-purple-600',
      delay: 0.2,
    },
    {
      title: 'Sewa Aktif',
      value: stats.activeRentals,
      icon: CheckCircle,
      color: 'from-orange-500 to-orange-600',
      delay: 0.3,
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />

      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">Ringkasan sistem perpustakaan digital</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: card.delay }}
                >
                  <Card className="overflow-hidden hover:shadow-xl transition-shadow">
                    <div className={`h-2 bg-gradient-to-r ${card.color}`} />
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium text-gray-600">
                          {card.title}
                        </CardTitle>
                        <div
                          className={`w-10 h-10 bg-gradient-to-r ${card.color} rounded-lg flex items-center justify-center`}
                        >
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-4xl font-bold text-gray-900">{card.value}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8"
          >
            <Card>
              <CardHeader>
                <CardTitle>Selamat Datang, {user.name}!</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Gunakan menu di sebelah kiri untuk mengelola perpustakaan digital:
                  </p>
                  <ul className="space-y-2 text-gray-700">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-600 rounded-full" />
                      <span>Kelola koleksi buku dan tambahkan buku baru</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-600 rounded-full" />
                      <span>Validasi permintaan sewa dari user</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-600 rounded-full" />
                      <span>Kelola data user yang terdaftar</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
